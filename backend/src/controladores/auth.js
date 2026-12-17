import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { Usuario } from '../modelos/index.js';

// [IA] inicio · ia/2026-12-16_mtttsss_autenticacion.md

export async function registrarUsuario(req, res) {
    const datos = req.body;

    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
        return res.status(422).json({
            error: 'Revisa los datos.',
            errores: { cuerpo: 'Debes enviar datos válidos.' }
        });
    }

    const nombre = typeof datos.nombre === 'string'
        ? datos.nombre.trim()
        : '';

    const correo = typeof datos.correo === 'string'
        ? datos.correo.trim().toLowerCase()
        : '';

    const password = datos.password;
    const errores = {};

    if (!nombre) {
        errores.nombre = 'El nombre es obligatorio.';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
        errores.correo = 'Ingresa un correo válido.';
    }

    if (typeof password !== 'string' || password.length < 8) {
        errores.password = 'La contraseña debe tener al menos 8 caracteres.';
    }

    if (Object.keys(errores).length > 0) {
        return res.status(422).json({
            error: 'Revisa los datos.',
            errores
        });
    }

    const existente = await Usuario.findOne({
        where: { correo }
    });

    if (existente) {
        return res.status(409).json({
            error: 'El correo ya está registrado.'
        });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const usuario = await Usuario.create({
        nombre,
        correo,
        passwordHash,
        rol: 'usuario'
    });

    return res.status(201).json({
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


 // [IA] inicio · ia/2026-12-16_mtttsss_autenticacion.md

export async function iniciarSesion(req, res) {
    const datos = req.body;

    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
        return res.status(422).json({
            error: 'Revisa los datos.',
            errores: {
                cuerpo: 'Debes enviar datos válidos.'
            }
        });
    }

    const correo = typeof datos.correo === 'string'
        ? datos.correo.trim().toLowerCase()
        : '';

    const password = datos.password;
    const errores = {};

    if (!correo) {
        errores.correo = 'El correo es obligatorio.';
    }

    if (typeof password !== 'string' || !password) {
        errores.password = 'La contraseña es obligatoria.';
    }

    if (Object.keys(errores).length > 0) {
        return res.status(422).json({
            error: 'Revisa los datos.',
            errores
        });
    }

    const usuario = await Usuario.findOne({
        where: { correo }
    });

    if (!usuario) {
        return res.status(401).json({
            error: 'Correo o contraseña incorrectos.'
        });
    }

    const passwordCorrecta = await bcrypt.compare(
        password,
        usuario.passwordHash
    );

    if (!passwordCorrecta) {
        return res.status(401).json({
            error: 'Correo o contraseña incorrectos.'
        });
    }

    if (!process.env.JWT_SECRETO) {
        throw new Error('Falta configurar JWT_SECRETO.');
    }

    const token = jwt.sign(
        {
            id: usuario.id,
            rol: usuario.rol
        },
        process.env.JWT_SECRETO,
        {
            expiresIn: process.env.JWT_EXPIRA || '2h'
        }
    );

    return res.status(200).json({
        data: {
            token,
            usuario: {
                id: usuario.id,
                nombre: usuario.nombre,
                correo: usuario.correo,
                avatar: usuario.avatar,
                rol: usuario.rol
            }
        }
    });
}

// [IA] fin


 // [IA] inicio · ia/2026-12-16_mtttsss_autenticacion.md

export async function obtenerUsuarioActual(req, res) {
    const usuario = await Usuario.findByPk(req.usuario.id, {
        attributes: [
            'id',
            'nombre',
            'correo',
            'avatar',
            'rol'
        ]
    });

    if (!usuario) {
        return res.status(401).json({
            error: 'Tu sesión ya no es válida. Inicia sesión nuevamente.'
        });
    }

    return res.status(200).json({
        data: usuario
    });
}

// [IA] fin

// [IA] inicio · ia/2026-12-16_mtttsss_autenticacion.md

export function soloAdmin(req, res, next) {
    if (!req.usuario) {
        return res.status(401).json({
            error: 'Debes iniciar sesión.'
        });
    }

    if (req.usuario.rol !== 'admin') {
        return res.status(403).json({
            error: 'No tienes permisos para realizar esta acción.'
        });
    }

    return next();
}

// [IA] fin