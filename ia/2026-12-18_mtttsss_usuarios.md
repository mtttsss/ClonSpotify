# <Usuarios.js>
- **Fecha:** 2026-11-09
- **Integrante:** <Matias Pinto> (@mtttsss)
- **Herramienta y modelo:** <ChatGPT (GPT-6)>
- **Archivos afectados:** <usuarios.js>

## Objetivo

<Implementar a los usuarios>

## Conversación

## Prompt 1

ayudame a crear los controladores y rutas de los usuarios para el proyecto, paso a paso explicandome todo

## Respuesta 1

Para conectar la sección de amigos y permitir cambiar el avatar, necesitamos dos rutas:

- `GET /api/usuarios`: devuelve la lista de usuarios.
- `PUT /api/usuarios/:id`: actualiza el avatar del usuario indicado.

Ambas rutas exigirán una sesión válida. El usuario solo podrá editar su propio perfil, salvo que sea administrador.

### 1. Controlador

Crea `backend/src/controladores/usuarios.js`:

```js
import { Usuario } from '../modelos/index.js';

// [IA] inicio · ia/2026-12-18_mtttsss_usuarios.md

export async function obtenerUsuarios(req, res) {
    const usuarios = await Usuario.findAll({
        attributes: ['id', 'nombre', 'avatar'],
        order: [['id', 'ASC']]
    });

    return res.status(200).json({
        data: usuarios
    });
}

export async function actualizarUsuario(req, res) {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).json({
            error: 'El ID debe ser un número entero positivo.'
        });
    }

    if (req.usuario.id !== id && req.usuario.rol !== 'admin') {
        return res.status(403).json({
            error: 'No tienes permisos para editar este perfil.'
        });
    }

    const usuario = await Usuario.findByPk(id);

    if (!usuario) {
        return res.status(404).json({
            error: 'Usuario no encontrado.'
        });
    }

    const datos = req.body;

    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
        return res.status(422).json({
            error: 'Revisa los datos.',
            errores: { cuerpo: 'Debes enviar un objeto válido.' }
        });
    }

    const avatar = datos.avatar;

    if (typeof avatar !== 'string' || !avatar.trim()) {
        return res.status(422).json({
            error: 'Revisa los datos.',
            errores: { avatar: 'Ingresa una URL de imagen válida.' }
        });
    }

    let url;

    try {
        url = new URL(avatar.trim());
    } catch {
        return res.status(422).json({
            error: 'Revisa los datos.',
            errores: { avatar: 'Ingresa una URL de imagen válida.' }
        });
    }

    if (!['http:', 'https:'].includes(url.protocol)) {
        return res.status(422).json({
            error: 'Revisa los datos.',
            errores: { avatar: 'La URL debe comenzar con http o https.' }
        });
    }

    await usuario.update({ avatar: avatar.trim() });

    return res.status(200).json({
        data: {
            id: usuario.id,
            nombre: usuario.nombre,
            correo: usuario.correo,
            avatar: usuario.avatar,
            rol: usuario.rol
        }
    });
}

// [IA] fin
```

`obtenerUsuarios()` selecciona solo ID, nombre y avatar. `actualizarUsuario()` valida el ID y la URL, comprueba los permisos y guarda el avatar en la base de datos. Ninguna de las respuestas incluye `passwordHash`.

### 2. Rutas

Crea `backend/src/rutas/usuarios.js`:

```js
import { Router } from 'express';
import { autenticar } from '../middlewares/autenticar.js';
import {
    obtenerUsuarios,
    actualizarUsuario
} from '../controladores/usuarios.js';

// [IA] inicio · ia/2026-12-18_mtttsss_usuarios.md

const router = Router();

router.get('/', autenticar, obtenerUsuarios);
router.put('/:id', autenticar, actualizarUsuario);

export default router;

// [IA] fin
```

El middleware `autenticar` comprueba el token antes de ejecutar cada controlador.

### 3. Conectar las rutas en `app.js`

Junto a los demás imports, agrega:

```js
import rutasUsuarios from './rutas/usuarios.js';
```

Luego, junto a las demás rutas y **antes de `app.use(manejarErrores)`**, agrega:

```js
app.use('/api/usuarios', rutasUsuarios);
```

Para que una ruta inexistente también devuelva un 404 en JSON, coloca esto después de todas las rutas y antes del middleware de errores:

```js
app.use((req, res) => {
    return res.status(404).json({
        error: 'Ruta no encontrada.'
    });
});
```

### 4. Comprobar

Desde la raíz del proyecto:

```powershell
node --check backend/src/controladores/usuarios.js
node --check backend/src/rutas/usuarios.js
node --check backend/src/app.js
```
