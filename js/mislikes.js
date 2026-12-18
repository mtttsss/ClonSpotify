
import { obtenerFavoritos } from "./api.js";
import { leerToken } from "./sesion.js";


function mostrarCarga(destino, mensaje) {
    destino.textContent = mensaje;
}

function mostrarError(destino, mensaje, reintentar) {
    destino.replaceChildren();

    const texto = document.createElement('p');
    texto.textContent = mensaje;

    const boton = document.createElement('button');
    boton.textContent = 'Reintentar';
    boton.addEventListener('click', reintentar);

    destino.append(texto, boton);
}


document.addEventListener('DOMContentLoaded', cargarLikes);

async function cargarLikes() {

    const contenedorLikes = document.getElementById('contenedor-mis-likes');
    const estadoLikes = document.getElementById('estado-mis-likes');

    if (!contenedorLikes || !estadoLikes) return;

    // [IA] inicio · ia/2026-12-18_daviidcjcj_favoritos-http.md
    if (!leerToken()) {
        estadoLikes.textContent = 'Debes iniciar sesión para ver tus favoritos.';
        return;
    }

    mostrarCarga(estadoLikes, 'Cargando tus canciones favoritas...');

    try {
        const respuesta = await obtenerFavoritos();

        if (!respuesta.ok) {
            mostrarError(estadoLikes, 'No se pudieron cargar tus canciones favoritas.', cargarLikes);
            return;
        }

        const cancionesFavoritas = respuesta.data;

        contenedorLikes.replaceChildren();

        if (cancionesFavoritas.length === 0) {
            estadoLikes.textContent = 'Todavía no tienes canciones favoritas.';
            return;
        }
// [IA] fin

        cancionesFavoritas.forEach(cancion => {

            const tarjeta = document.createElement('article');
            tarjeta.className = 'portadas';
            tarjeta.dataset.cancionId = cancion.id;
            tarjeta.dataset.duracion = cancion.duracion;

            const imagen = document.createElement('img');
            imagen.src = cancion.imagen;
            imagen.alt = `Portada de ${cancion.titulo}`;

            const titulo = document.createElement('h4');
            titulo.className = 'albumTitulo';
            titulo.textContent = cancion.titulo;

            const artista = document.createElement('p');
            artista.className = 'albumArtista';
            artista.textContent = cancion.artista;

            tarjeta.appendChild(imagen);
            tarjeta.appendChild(titulo);
            tarjeta.appendChild(artista);

            contenedorLikes.appendChild(tarjeta);
        });

                estadoLikes.textContent = `Tienes ${cancionesFavoritas.length} canciones favoritas.`;

    } catch (error) {
        console.error('Error al cargar los Likes:', error);
        mostrarError(estadoLikes, 'Ocurrió un error al cargar tus favoritos.', cargarLikes);
    }
}
