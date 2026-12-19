// [IA] inicio · ia/2026-12-18_daviidcjcj_favoritos-http.md
import { obtenerFavoritos, agregarFavorito, quitarFavorito } from "./api.js";
import { leerToken } from "./sesion.js";
import { mostrarToast } from "./notificaciones.js";
// [IA] fin


const botonLike = document.querySelector('.like');

let cancionSeleccionadaId = null;

// [IA] inicio · ia/2026-12-18_daviidcjcj_favoritos-http.md
// Favoritos del usuario, cargados desde la API
let favoritos = new Set();

async function cargarFavoritos() {
    if (!leerToken()) return;

    const respuesta = await obtenerFavoritos();

    if (respuesta.ok) {
        favoritos = new Set(respuesta.data.map((cancion) => cancion.id));
        actualizarBotonLike();
    }
}
// [IA] fin

function actualizarBotonLike() {
    if (!botonLike) return;

    if (cancionSeleccionadaId === null) {
        botonLike.textContent = '♡';
        botonLike.style.color = '#fff';
        botonLike.disabled = true;
        return;
    }

    botonLike.disabled = false;

    // [IA] inicio · ia/2026-12-18_daviidcjcj_favoritos-http.md
    const tieneLike = favoritos.has(cancionSeleccionadaId);
// [IA] fin

    botonLike.textContent = tieneLike ? '♥' : '♡';
    botonLike.style.color = tieneLike ? '#5e17eb' : '#fff';
}

if (botonLike) {

    actualizarBotonLike();
        cargarFavoritos();

    // [IA] inicio · ia/2026-12-18_daviidcjcj_favoritos-http.md
    botonLike.addEventListener('click', async () => {

        if (cancionSeleccionadaId === null) return;

        if (!leerToken()) {
            mostrarToast('Inicia sesión para guardar favoritos.', 'error');
            return;
        }

        botonLike.disabled = true;

        const id = cancionSeleccionadaId;
        const yaEsFavorito = favoritos.has(id);

        const respuesta = yaEsFavorito
            ? await quitarFavorito(id)
            : await agregarFavorito(id);

        if (respuesta.ok) {
            if (yaEsFavorito) favoritos.delete(id);
            else favoritos.add(id);
        } else {
            mostrarToast(respuesta.error, 'error');
        }

        actualizarBotonLike();
    });
// [IA] fin
}

document.addEventListener('click', (event) => {

    const tarjeta = event.target.closest(
        '#contenedor-canciones .portadas[data-cancion-id], #contenedor-mis-likes .portadas[data-cancion-id]'
    );

    if (tarjeta) {
        cancionSeleccionadaId = Number(tarjeta.dataset.cancionId);
        actualizarBotonLike();
        return;
    }

    const tarjetaAlbum = event.target.closest(
        '#contenedor-albumes-populares .portadas, #contenedor-albumes-recomendados .portadas'
    );

    if (tarjetaAlbum) {
        cancionSeleccionadaId = null;
        actualizarBotonLike();
    }
});

const botonPlay = document.querySelector('.play');

if (botonPlay) {
    botonPlay.addEventListener('click', () => {
        botonPlay.textContent =
            botonPlay.textContent === '▶' ? '⏸' : '▶';
    });
}

const selectorImagen = document.querySelector('.info-cancion img');

const selectorNombre = document.querySelector('.reproductorTitulo')
    || document.querySelector('.info-cancion .detalles-cancion h4');

const selectorArtista = document.querySelector('.reproductorArtista')
    || document.querySelector('.info-cancion .detalles-cancion p');

document.addEventListener('click', (event) => {

    const tarjeta = event.target.closest(
        '#contenedor-canciones .portadas, #contenedor-mis-likes .portadas'
    );

    if (!tarjeta) return;

    const imagen = tarjeta.querySelector('img');
    const nombre = tarjeta.querySelector('.albumTitulo');
    const artista = tarjeta.querySelector('.albumArtista');

    if (imagen && selectorImagen) {
        selectorImagen.src = imagen.src;
    }

    if (nombre && selectorNombre) {
        selectorNombre.textContent = nombre.textContent;
    }

    if (artista && selectorArtista) {
        selectorArtista.textContent = artista.textContent;
    }

    const duracion = Number(tarjeta.dataset.duracion);
    const tiempoTotal = document.querySelector('.tiempo-total');
    const tiempoActual = document.querySelector('.tiempo-actual');
    const barraProgreso = document.querySelector('.barra-progreso');

    if (tiempoTotal && Number.isFinite(duracion) && duracion > 0) {
        tiempoTotal.textContent = formatearDuracion(duracion);
    }

    if (tiempoActual) {
        tiempoActual.textContent = '0:00';
    }

    if (barraProgreso) {
        barraProgreso.value = 0;
    }
});

function formatearDuracion(segundos) {
    const minutos = Math.floor(segundos / 60);
    const segundosRestantes = segundos % 60;

    return `${minutos}:${String(segundosRestantes).padStart(2, '0')}`;
}
