// [IA] inicio · ia/2026-11-09_daviidcjcj_implementaciones_validacion_login.md
// [IA] inicio · ia/2026-11-09_daviidcjcj_implementacion_usuarioguardado_cambiarfoto.md
import { iniciarSesion, registrarUsuario, obtenerSesionActual, cerrarSesion, actualizarUsuario } from "./api.js";
import { mostrarToast } from "./notificaciones.js";
import { leerAviso } from "./sesion.js";
import { leerUsuario } from "./sesion.js";

const usuarioActivo = leerUsuario();
const paginasProtegidas = ['dashboard.html', 'perfil.html', 'biblioteca.html', 'configuracion.html', 'playlist.html'];
const paginaActual = window.location.pathname.split('/').pop();

if (paginasProtegidas.includes(paginaActual)) {
    if (!usuarioActivo) {
        window.location.href = 'login.html';
    } else {
        obtenerSesionActual();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const btnIrLogin = document.getElementById('btnIrLogin');
    const btnPerfil = document.getElementById('btnPerfil');
    const menuPerfil = document.getElementById('menuPerfil');
    const btnCerrarSesion = document.getElementById('btnCerrarSesion');

    //nuevo
    if (usuarioActivo) {
        if (btnIrLogin) btnIrLogin.style.display = 'none';
        if (btnPerfil) {
            btnPerfil.style.display = 'block';
            btnPerfil.innerHTML = `${usuarioActivo.nombre} ▼`;
        }

        const nombrePerfil = document.querySelector('.nombreperfil');
        const fotoPerfil = document.querySelector('.foto-perfil');
        const estadisticas = document.querySelector('.estadisticasperfil');

        if (nombrePerfil) nombrePerfil.textContent = usuarioActivo.nombre;
        if (estadisticas) estadisticas.textContent = `${usuarioActivo.correo} • Oyente frecuente`;

        // [IA] inicio · ia/2026-12-16_daviidcjcj_integracion-frontend-usuarios.md
        if (fotoPerfil) {
            if (usuarioActivo.avatar) fotoPerfil.src = usuarioActivo.avatar;

            fotoPerfil.style.cursor = 'pointer';
            fotoPerfil.title = 'Haz clic para cambiar tu foto';

            fotoPerfil.addEventListener('click', async () => {
                const nuevaUrl = prompt("Ingresa el enlace (URL) de tu nueva foto de perfil:");

                if (!nuevaUrl || nuevaUrl.trim() === "") return;

                const respuesta = await actualizarUsuario(usuarioActivo.id, { avatar: nuevaUrl.trim() });

                if (!respuesta.ok) {
                    mostrarToast(respuesta.errores?.avatar ?? respuesta.error, 'error');
                    return;
                }

                fotoPerfil.src = nuevaUrl.trim();
                usuarioActivo.avatar = nuevaUrl.trim();
                mostrarToast('¡Foto actualizada!', 'exito');
            });
        }
        // [IA] fin
    }

    if (btnPerfil && menuPerfil) {
        btnPerfil.addEventListener('click', (event) => {
            event.stopPropagation();
            menuPerfil.classList.toggle('oculto');
        });

        document.addEventListener('click', (event) => {
            if (!menuPerfil.contains(event.target) && event.target !== btnPerfil) {
                menuPerfil.classList.add('oculto');
            }
        });
    }

    if (btnCerrarSesion) {
    btnCerrarSesion.addEventListener('click', async (event) => {
        event.preventDefault();
        await cerrarSesion();
        window.location.href = 'index.html';
    });
}
});
// [IA] fin


// [IA] inicio · ia/2026-12-18_daviidcjcj_integracion-auth-playlists.md
const avisoSesion = document.getElementById('avisoSesion');
if (avisoSesion) {
    avisoSesion.textContent = leerAviso() ?? '';
}
// [IA] fin

const formLogin = document.getElementById('formLogin');

if (formLogin) {
    formLogin.addEventListener('submit', (event) => {
        event.preventDefault();

        const correo = document.getElementById('correo');
        const password = document.getElementById('password');

        const errorCorreo = document.getElementById('errorCorreo');
        const errorPassword = document.getElementById('errorPassword');

        errorCorreo.textContent = '';
        errorPassword.textContent = '';

        let formularioValido = true;

        if (correo.value.trim() === '') {
            errorCorreo.textContent =
                'Debes ingresar tu correo';
            formularioValido = false;
        }
        else if (correo.validity && correo.validity.typeMismatch) {
            errorCorreo.textContent = 'Ingresa un formato de correo válido';
            formularioValido = false;
        }
        if (password.value.trim() === '') {
            errorPassword.textContent =
                'Debes ingresar tu contraseña';
            formularioValido = false;
        }

        const botonLogin = formLogin.querySelector('.botonlogin');

        if (formularioValido) {
            botonLogin.disabled = true;
            botonLogin.textContent = 'Iniciando sesión...';
            botonLogin.style.opacity = '0.7';
            botonLogin.style.cursor = 'not-allowed';

            // [IA] inicio · ia/2026-12-18_daviidcjcj_integracion-auth-playlists.md
            iniciarSesion(correo.value, password.value).then((resultado) => {
                if (resultado.ok) {
                    // iniciarSesion() ya guardo el token y el usuario (guardarSesion).
                    window.location.href = 'dashboard.html';
                    return;
                }

                // 422: el servidor indica que campo esta mal. 401/otros: mensaje general.
                const errores = resultado.errores ?? {};
                errorCorreo.textContent = errores.correo ?? '';
                errorPassword.textContent = errores.password ?? '';

                if (!errores.correo && !errores.password) {
                    errorPassword.textContent = resultado.error;
                }

                botonLogin.disabled = false;
                botonLogin.textContent = 'Iniciar Sesión';
                botonLogin.style.opacity = '1';
                botonLogin.style.cursor = 'pointer';
            });
            // [IA] fin
        }
    });
}

const formRegister = document.getElementById('formRegister');

if (formRegister) {
    formRegister.addEventListener('submit', async (event) => {
        event.preventDefault();

        const correo = document.getElementById('correo');
        const password = document.getElementById('password');
        const nombre = document.getElementById('nombre');

        const errorCorreo = document.getElementById('errorCorreo');
        const errorPassword = document.getElementById('errorPassword');
        const errorNombre = document.getElementById('errorNombre');

        errorCorreo.textContent = '';
        errorPassword.textContent = '';
        errorNombre.textContent = '';

        let formularioValido = true;

        if (correo.value.trim() === '') {
            errorCorreo.textContent = 'Debes ingresar un correo';
            formularioValido = false;
        } else if (correo.validity.typeMismatch) {
            errorCorreo.textContent = 'Ingresa un correo válido';
            formularioValido = false;
        }

        if (password.value.trim() === '') {
            errorPassword.textContent = 'Debes ingresar una contraseña';
            formularioValido = false;
        } else if (password.value.length < 8) {
            errorPassword.textContent = 'Mínimo 8 caracteres';
            formularioValido = false;
        }

        if (nombre.value.trim() === '') {
            errorNombre.textContent = 'Debes ingresar un usuario';
            formularioValido = false;
        }

        const botonRegistro = formRegister.querySelector('.botonlogin');

        if (formularioValido) {
            botonRegistro.disabled = true;
            botonRegistro.textContent = 'Procesando...';
            botonRegistro.style.opacity = '0.7';
            botonRegistro.style.cursor = 'not-allowed';

            try {
                const resultado = await registrarUsuario({
                    nombre: nombre.value.trim(),
                    correo: correo.value.trim(),
                    password: password.value
                });

                if (!resultado.ok) {
                    const errores = resultado.errores ?? {};

                    errorNombre.textContent = errores.nombre ?? '';
                    errorCorreo.textContent = errores.correo ?? '';
                    errorPassword.textContent = errores.password ?? '';

                    if (resultado.status === 409) {
                        errorCorreo.textContent = resultado.error;
                    } else if (!errores.nombre && !errores.correo && !errores.password) {
                        errorCorreo.textContent = resultado.error ?? 'No se pudo completar el registro.';
                    }

                    return;
                }

                botonRegistro.textContent = '¡Registro exitoso! Redirigiendo...';
                window.location.href = 'login.html';
            } catch (error) {
                console.error('Error al registrar usuario:', error);
                errorCorreo.textContent = 'Ocurrió un error al registrar el usuario.';
            } finally {
                botonRegistro.disabled = false;
                botonRegistro.textContent = 'Registrarse';
                botonRegistro.style.opacity = '1';
                botonRegistro.style.cursor = 'pointer';
            }
        }
    });
}

// toggle de contraseña

const btnMostrarClave = document.getElementById('btnMostrarClave');
const inputPassword = document.getElementById('password');

if (btnMostrarClave && inputPassword) {
    btnMostrarClave.addEventListener('click', () => {
        if (inputPassword.type === 'password') {
            inputPassword.type = 'text';
            btnMostrarClave.textContent = '🔒';
        } else {
            inputPassword.type = 'password';
            btnMostrarClave.textContent = '🔓';
        }
    });
}