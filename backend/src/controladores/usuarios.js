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