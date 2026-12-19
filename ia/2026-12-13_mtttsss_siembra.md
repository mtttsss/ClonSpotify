# <Siembra de datos>
- **Fecha:** 2026-12-13
- **Integrante:** <Matias Pinto> (@mtttsss)
- **Herramienta y modelo:** <ChatGPT (GPT-6)>
- **Archivos afectados:** <sembrar.js>

## Objetivo

<Implementar las claves con hash>

## Conversación

## Prompt 1

Necesito implemtar las claves con hash en mi proyecto de Tenji. Ayudame y explicame paso a paso.

## Respuesta 1

¡Vamos, bro! 🔥 Te voy a explicar cómo implementar **contraseñas con hash usando bcryptjs en TENJI**, paso a paso, aprovechando Node.js, Sequelize y SQLite.

Esto es importante para la Entrega 3 porque la pauta exige que los usuarios tengan contraseñas protegidas y que la autenticación se realice mediante un backend real.

## **1. ¿Qué es un hash y por qué lo necesitamos?**

Actualmente, en `mocks/usuarios.json`, tenemos usuarios con una estructura similar a esta:

```
{
  "id": 1,
  "nombre": "Martin12",
  "correo": "martingod@gmail.com",
  "password": "nashe123"
}
```

El problema es que la contraseña está almacenada en **texto plano**. Si alguien accede a ese archivo, puede leerla directamente.

Con bcryptjs convertiremos la contraseña en un hash antes de guardarla en SQLite.

Por ejemplo:

Contraseña original

## **nashe123**

bcrypt.hash()

Hash almacenado en SQLite

Una cadena bcrypt como `$2b$10$...`

Un hash de contraseña **no se descifra para recuperar la clave original**. Cuando un usuario inicia sesión, bcrypt compara la contraseña ingresada con el hash almacenado.

## **2. Instalar bcryptjs**

Abre la terminal de VS Code y entra a la carpeta `backend` de TENJI.

Ejecuta:

```
npm.cmd install bcryptjs
```

Después comprueba que se haya instalado:

```
npm.cmd list bcryptjs
```

La biblioteca ofrece dos funciones fundamentales:

```
const hash = await bcrypt.hash(password, 10);
```

Genera el hash de una contraseña. El número `10` representa el factor de costo de bcrypt.

```
const coincide = await bcrypt.compare(password, hash);
```

Comprueba si una contraseña corresponde al hash guardado. Devuelve `true` o `false`.

## **3. Preparar el modelo&#x20;**`Usuario`

Dentro de `backend/src/modelos/Usuario.js`, necesitamos almacenar un hash en lugar de una contraseña original.

El campo importante es:

```
passwordHash: {
    type: DataTypes.STRING,
    allowNull: false
}
```

Esto significa que la tabla `usuarios` tendrá una columna llamada `passwordHash`, que almacena texto y no puede tener un valor `NULL`.

No necesitamos una columna `password` adicional, porque **nunca guardaremos directamente la contraseña original en SQLite**.

## **4. Configurar el administrador de prueba**

La Entrega 3 también exige tener credenciales de un administrador después de cargar los datos iniciales.

En `backend/.env`, podemos definir:

```
ADMIN_CORREO=admin@tenji.test
ADMIN_PASSWORD=TenjiAdmin123!
```

Estas son credenciales exclusivamente de prueba. El archivo `.env` debe estar excluido de Git.

En `.env.example` debemos incluir las variables, pero con valores de ejemplo y sin secretos utilizados en un entorno real.

## **5. Crear&#x20;**`sembrar.js`

El objetivo del script será:

1. Leer los JSON de la Entrega 2.
2. Recrear las tablas de SQLite.
3. Convertir las contraseñas de los usuarios a hashes.
4. Insertar los usuarios y el administrador.
5. Insertar álbumes, canciones y playlists.
6. Asociar las canciones con sus playlists.

Dentro de `backend/scripts/sembrar.js`, podemos utilizar este código:

```

import { readFile } from 'node:fs/promises';
import bcrypt from 'bcryptjs';
import db from '../src/db.js';
import { Usuario, Album, Cancion, Playlist } from '../src/modelos/index.js';

// [IA] inicio · ia/2026-12-13_mtttsss_siembra-datos.md

async function leerJSON(nombre) {
    const ruta = new URL(`../../mocks/${nombre}`, import.meta.url);
    const contenido = await readFile(ruta, 'utf8');
    return JSON.parse(contenido);
}

async function sembrar() {
    const usuarios = await leerJSON('usuarios.json');
    const albumes = await leerJSON('albumes.json');
    const canciones = await leerJSON('canciones.json');
    const playlists = await leerJSON('playlists.json');

    if (!process.env.ADMIN_CORREO || !process.env.ADMIN_PASSWORD) {
        throw new Error('Faltan ADMIN_CORREO o ADMIN_PASSWORD en .env');
    }

    await db.sync({ force: true });

    const usuariosPreparados = await Promise.all(
        usuarios.map(async (usuario) => ({
            id: usuario.id,
            nombre: usuario.nombre,
            correo: usuario.correo,
            passwordHash: await bcrypt.hash(usuario.password, 10),
            avatar: usuario.avatar,
            rol: 'usuario'
        }))
    );

    await Usuario.bulkCreate(usuariosPreparados);

    await Usuario.create({
        nombre: 'Administrador TENJI',
        correo: process.env.ADMIN_CORREO,
        passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 10),
        rol: 'admin'
    });

    await Album.bulkCreate(albumes);

    const cancionesCreadas = await Cancion.bulkCreate(canciones);

    const cancionesPorId = new Map(
        cancionesCreadas.map(cancion => [cancion.id, cancion])
    );

    for (const datos of playlists) {
        const playlist = await Playlist.create({
            id: datos.id,
            nombre: datos.nombre,
            descripcion: datos.descripcion,
            usuarioId: datos.usuarioId
        });

        const cancionesPlaylist = datos.cancionIds.map(id => {
            const cancion = cancionesPorId.get(id);

            if (!cancion) {
                throw new Error(`La canción ${id} no existe`);
            }

            return cancion;
        });

        await playlist.addCanciones(cancionesPlaylist);
    }

    console.log('Base de datos sembrada correctamente');
    console.log(`${await Usuario.count()} usuarios`);
    console.log(`${await Album.count()} álbumes`);
    console.log(`${await Cancion.count()} canciones`);
    console.log(`${await Playlist.count()} playlists`);
}

// [IA] fin

try {
    await sembrar();
} catch (error) {
    console.error('Error al sembrar:', error);
    process.exitCode = 1;
} finally {
    await db.close();
}

```

## **6. Entender las partes más importantes de&#x20;**`sembrar.js`

### **A. Leer los archivos JSON**

```
async function leerJSON(nombre) {
    const ruta = new URL(`../../mocks/${nombre}`, import.meta.url);
    const contenido = await readFile(ruta, 'utf8');
    return JSON.parse(contenido);
}
```

Esta función recibe el nombre de un JSON, lo lee y lo transforma en datos utilizables por JavaScript.

Por ejemplo:

```
const usuarios = await leerJSON('usuarios.json');
```

Ahora `usuarios` contiene un arreglo con los registros de prueba.

### **B. Recrear las tablas**

```
await db.sync({ force: true });
```

Esta instrucción elimina y vuelve a crear las tablas definidas con Sequelize.

Se utiliza porque la pauta exige que podamos reconstruir la base de datos a partir de los datos de prueba.

**Advertencia:** cada vez que ejecutemos la siembra, se borrarán los datos anteriores. Por eso este comando es para desarrollo y evaluación, no para una base de datos de producción.

### **C. Convertir las contraseñas en hashes**

Esta es la parte central:

```
const usuariosPreparados = await Promise.all(
    usuarios.map(async (usuario) => ({
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        passwordHash: await bcrypt.hash(usuario.password, 10),
        avatar: usuario.avatar,
        rol: 'usuario'
    }))
);
```

Aquí estamos combinando varios conceptos:

- `.map()` recorre los usuarios y prepara un nuevo objeto para cada uno.
- `async` permite utilizar `await` dentro de la transformación.
- `bcrypt.hash()` genera el hash de cada contraseña.
- `Promise.all()` espera a que terminen todas las operaciones asíncronas.

Observa que utilizamos `usuario.password` como entrada, pero guardamos el resultado en `passwordHash`.

La contraseña original **no se inserta en la base de datos**.

### **D. Insertar los usuarios**

```
await Usuario.bulkCreate(usuariosPreparados);
```

`bulkCreate()` permite insertar varios registros utilizando Sequelize.

Es parecido a ejecutar un `INSERT INTO` con múltiples filas en PostgreSQL.

### **E. Crear un administrador**

```
await Usuario.create({
    nombre: 'Administrador TENJI',
    correo: process.env.ADMIN_CORREO,
    passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 10),
    rol: 'admin'
});
```

Aquí utilizamos `create()` porque insertamos solamente un registro.

La contraseña del administrador también se transforma en hash antes de guardarse.

### **F. Insertar canciones y playlists**

```
await Album.bulkCreate(albumes);

const cancionesCreadas = await Cancion.bulkCreate(canciones);
```

Estas instrucciones insertan los álbumes y las canciones.

Después, utilizando `Map`, buscamos las canciones por su identificador y las asociamos a las playlists:

```
await playlist.addCanciones(cancionesPlaylist);
```

Esa función de Sequelize inserta las relaciones correspondientes en la tabla intermedia `playlist_canciones`.

## **7. Configurar el comando de siembra**

En `backend/package.json`, agregamos el script:

```
{
  "scripts": {
    "dev": "node --env-file=.env --watch src/servidor.js",
    "sembrar": "node --env-file=.env scripts/sembrar.js"
  }
}
```

Es solo un fragmento del `package.json`: conserva las demás propiedades y dependencias existentes.

Después ejecutamos:

```
npm.cmd run sembrar
```

Con los datos actuales de TENJI, el resultado esperado es:

```
Base de datos sembrada correctamente
12 usuarios
8 álbumes
26 canciones
10 playlists
```

Los 12 usuarios corresponden a los 11 usuarios del JSON y al administrador creado durante la siembra.

## **8. Comprobar que las contraseñas realmente están protegidas**

No basta con que aparezca el mensaje de siembra exitosa. Debemos comprobar que el hash se guardó correctamente y que bcrypt reconoce la contraseña.

Desde la carpeta `backend`, puedes ejecutar:

```
node --env-file=.env --input-type=module -e "import bcrypt from 'bcryptjs'; import db from './src/db.js'; import { Usuario } from './src/modelos/index.js'; const usuario = await Usuario.findOne({ where: { correo: process.env.ADMIN_CORREO } }); const valido = usuario && await bcrypt.compare(process.env.ADMIN_PASSWORD, usuario.passwordHash); console.log('Hash bcrypt:', usuario?.passwordHash?.startsWith('$2')); console.log('Contraseña correcta:', valido); await db.close();"
```

Si funciona, debería mostrar:

```
Hash bcrypt: true
Contraseña correcta: true
```

Con esto verificamos dos cosas: que el campo contiene un hash de bcrypt y que la contraseña original coincide con el hash almacenado.

## **9. ¿Qué falta para implementar la autenticación completa?**

Con lo anterior ya tenemos **contraseñas almacenadas de manera segura**, pero todavía no contamos con un login real.

Cuando implementemos el endpoint `POST /api/auth/login`, el backend tendrá que buscar al usuario por correo, utilizar `bcrypt.compare()` y, si las credenciales son correctas, generar un token JWT.

También debemos asegurarnos de que las respuestas de nuestra API nunca incluyan `passwordHash`.

Un último detalle de seguridad: los JSON originales de la Entrega 2 siguen conteniendo contraseñas de prueba en texto plano. La siembra evita almacenarlas así en SQLite, pero no protege esos archivos fuente. Deben utilizarse únicamente como datos ficticios de desarrollo, nunca con contraseñas reales.

**Con estos pasos tenemos implementado el hash de las contraseñas durante la siembra y preparada la base de datos para el futuro sistema de login de TENJI.**