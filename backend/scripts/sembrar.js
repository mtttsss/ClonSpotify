
import { readFile } from 'node:fs/promises';
import bcrypt from 'bcryptjs';
import db from '../src/db.js';
import { Usuario, Album, Cancion, Playlist } from '../src/modelos/index.js';

// [IA] inicio · ia/2026-12-13_mtttsss_siembra.md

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
