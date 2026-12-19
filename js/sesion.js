// [IA] inicio · ia/2026-12-16_daviidcjcj_integracion-frontend.md

const CLAVE_TOKEN = "token_tenji";
const CLAVE_SESION = "sesion_tenji";
const CLAVE_AVISO = "aviso_tenji";

export function leerToken() {
    try {
        return localStorage.getItem(CLAVE_TOKEN);
    } catch {
        return null;
    }
}

export function guardarSesion(token, usuario) {
    localStorage.setItem(CLAVE_TOKEN, token);
    localStorage.setItem(CLAVE_SESION, JSON.stringify({
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        avatar: usuario.avatar,
        rol: usuario.rol
    }));
}

export function borrarSesion() {
    localStorage.removeItem(CLAVE_TOKEN);
    localStorage.removeItem(CLAVE_SESION);
}

export function guardarAviso(mensaje) {
    sessionStorage.setItem(CLAVE_AVISO, mensaje);
}
// [IA] fin

export function leerUsuario() {
    try {
        return JSON.parse(localStorage.getItem(CLAVE_SESION));
    } catch {
        return null;
    }
}

export function leerAviso() {
    const aviso = sessionStorage.getItem(CLAVE_AVISO);
    sessionStorage.removeItem(CLAVE_AVISO);
    return aviso;
}
