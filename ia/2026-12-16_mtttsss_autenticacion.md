# Seguridad del CRUD: contraseñas, autenticación y permisos — TENJI
- **Fecha:** 2026-12-16 y 2026-12-17
- **Integrante:** Matías Pinto (@mtttsss)
- **Herramienta y modelo:** ChatGPT (GPT-6)
- **Archivos afectados:** `backend/src/controladores/auth.js`, `backend/src/rutas/auth.js`, `backend/src/middlewares/autenticar.js`, `backend/src/middlewares/soloAdmin.js`, `backend/src/rutas/canciones.js`, `backend/src/controladores/playlists.js`, `backend/package.json` y `backend/.env`.

## Objetivo

Revisar la seguridad del CRUD de canciones y playlists de TENJI: proteger contraseñas con bcrypt, autenticar usuarios mediante JWT y limitar las operaciones según el rol y la propiedad de las playlists.

## Conversación

### Prompt 1

ya tengo el crud de canciones y playlists funcionando, pero me quedó la duda con las contraseñas de los usuarios. como hago para que no se guarden tal cual en la base de datos? ayudame a usar bcrypt en el registro y el login, con el codigo y explicandome cada parte

### Respuesta 1

Sí. Podemos usar **`bcryptjs`**, que permite guardar un *hash* de la contraseña en vez de su texto original. En tu modelo `Usuario` ya existe el campo `passwordHash`, así que no necesitamos cambiar la tabla.

**1. En `backend/src/controladores/auth.js`, importamos bcrypt y el modelo:**

```js
import bcrypt from 'bcryptjs';
import { Usuario } from '../modelos/index.js';
```

**2. Al registrar, validamos los datos, comprobamos que el correo no esté ocupado y generamos el hash:**

```js
export async function registrarUsuario(req, res) {
    const { nombre, correo, password } = req.body ?? {};

    if (
        typeof nombre !== 'string' || !nombre.trim() ||
        typeof correo !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) ||
        typeof password !== 'string' || password.length < 8
    ) {
        return res.status(422).json({ error: 'Revisa los datos.' });
    }

    const correoNormalizado = correo.trim().toLowerCase();
    const existente = await Usuario.findOne({ where: { correo: correoNormalizado } });

    if (existente) {
        return res.status(409).json({ error: 'El correo ya está registrado.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const usuario = await Usuario.create({
        nombre: nombre.trim(),
        correo: correoNormalizado,
        passwordHash,
        rol: 'usuario'
    });

    return res.status(201).json({
        data: { id: usuario.id, nombre: usuario.nombre, correo: usuario.correo, rol: usuario.rol }
    });
}
```

**3. En el login, comprobamos la clave sin desencriptar el hash:**

```js
const usuario = await Usuario.findOne({ where: { correo } });
const passwordCorrecta = usuario
    ? await bcrypt.compare(password, usuario.passwordHash)
    : false;

if (!passwordCorrecta) {
    return res.status(401).json({ error: 'Correo o contraseña incorrectos.' });
}
```

**¿Qué hace cada parte?** `bcrypt.hash(password, 10)` transforma la contraseña en un hash con un costo de trabajo de 10; `Usuario.create()` guarda solamente ese hash; `bcrypt.compare()` verifica una contraseña ingresada contra el hash almacenado. Nunca debemos devolver `passwordHash` en el JSON. Con esto aseguramos el registro y dejamos lista la verificación del login.

### Prompt 2

ya, con lo del hash me quedó mas claro. pero ahora como hago para que el usuario pueda seguir usando el crud despues de iniciar sesion sin tener que mandar la contraseña siempre? estuve viendo lo de jwt pero no lo entiendo mucho. me muestras el codigo, donde guardar la clave y como comprobar que el token sea valido?

### Respuesta 2

Usaremos **`jsonwebtoken`** para entregar un token firmado después de comprobar la contraseña. El cliente enviará ese token en las peticiones privadas.

**1. Instalamos la dependencia y configuramos `backend/.env`:**

```powershell
cd backend
npm.cmd install jsonwebtoken
```

```dotenv
JWT_SECRETO=COLOCAR_AQUI_UN_SECRETO_ALEATORIO_LARGO
JWT_EXPIRA=2h
```

El secreto real debe generarse aleatoriamente, mantenerse privado y **no subirse a GitHub**. El archivo `.env` debe estar incluido en `.gitignore`.

**2. En `auth.js`, después de validar la contraseña, firmamos el JWT:**

```js
import jwt from 'jsonwebtoken';

const token = jwt.sign(
    { id: usuario.id, rol: usuario.rol },
    process.env.JWT_SECRETO,
    { expiresIn: process.env.JWT_EXPIRA || '2h' }
);

return res.status(200).json({
    data: {
        token,
        usuario: {
            id: usuario.id,
            nombre: usuario.nombre,
            correo: usuario.correo,
            rol: usuario.rol
        }
    }
});
```

**3. Creamos `backend/src/middlewares/autenticar.js` para comprobar el token:**

```js
import jwt from 'jsonwebtoken';

export function autenticar(req, res, next) {
    const [tipo, token, extra] = (req.headers.authorization ?? '').split(' ');

    if (tipo !== 'Bearer' || !token || extra) {
        return res.status(401).json({ error: 'Debes iniciar sesión.' });
    }

    try {
        const datos = jwt.verify(token, process.env.JWT_SECRETO, {
            algorithms: ['HS256']
        });

        if (
            !Number.isSafeInteger(datos.id) ||
            !['usuario', 'admin'].includes(datos.rol)
        ) {
            return res.status(401).json({ error: 'Token inválido.' });
        }

        req.usuario = { id: datos.id, rol: datos.rol };
        return next();
    } catch {
        return res.status(401).json({ error: 'Sesión expirada o inválida.' });
    }
}
```

**Paso a paso:** `jwt.sign()` firma los datos del usuario; el frontend envía `Authorization: Bearer <token>`; `jwt.verify()` comprueba la firma y el vencimiento; `req.usuario` deja disponible el ID y rol para el CRUD. Si falta o falla el token, respondemos **401**. Podemos proteger `GET /api/auth/yo` con este middleware para probar la sesión.

### Prompt 3

perfecto, ahora quiero ponerle permisos al crud que ya tenemos hecho. la idea es que solo el admin pueda crear, editar o borrar canciones, y que cada usuario pueda modificar sus propias playlists.

### Respuesta 3

La autenticación responde **quién es el usuario**; la autorización decide **qué puede hacer**. Vamos a aplicar ambas sin cambiar los modelos.

**1. Creamos `backend/src/middlewares/soloAdmin.js`:**

```js
export function soloAdmin(req, res, next) {
    if (!req.usuario) {
        return res.status(401).json({ error: 'Debes iniciar sesión.' });
    }

    if (req.usuario.rol !== 'admin') {
        return res.status(403).json({
            error: 'No tienes permisos para realizar esta acción.'
        });
    }

    return next();
}
```

**2. Protegemos las operaciones de escritura de canciones en `rutas/canciones.js`:**

```js
router.get('/', obtenerCanciones);
router.get('/:id', obtenerCancion);
router.post('/', autenticar, soloAdmin, crearCancion);
router.put('/:id', autenticar, soloAdmin, actualizarCancion);
router.delete('/:id', autenticar, soloAdmin, eliminarCancion);
```

Primero `autenticar` verifica el JWT y después `soloAdmin` exige el rol `admin`. Las consultas GET quedan públicas.

**3. En los controladores de playlists verificamos al propietario antes de editar o eliminar:**

```js
const playlist = await Playlist.findByPk(id);

if (!playlist) {
    return res.status(404).json({ error: 'Playlist no encontrada.' });
}

if (playlist.usuarioId !== req.usuario.id && req.usuario.rol !== 'admin') {
    return res.status(403).json({
        error: 'No tienes permisos para modificar esta playlist.'
    });
}
```

Al crear una playlist, asignamos `usuarioId: req.usuario.id`: **nunca confiamos en el `usuarioId` enviado en el cuerpo de la petición**.

**4. Para cerrar sesión agregamos en `auth.js` y `rutas/auth.js`:**

```js
export function cerrarSesion(req, res) {
    return res.status(204).end();
}

// En el archivo de rutas:
router.post('/logout', autenticar, cerrarSesion);
```

**Comprobaciones:** sin token debe responder **401**; con usuario normal intentando modificar canciones o playlists ajenas, **403**; con permisos correctos, la operación continúa. El logout devuelve **204**, y el frontend elimina el token. Como utilizamos JWT sin lista de revocación, ese token seguirá siendo válido hasta vencer aunque el usuario haya cerrado sesión.
