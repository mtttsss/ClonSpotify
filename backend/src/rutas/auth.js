
import { Router } from 'express';

import {
    registrarUsuario,
    iniciarSesion,
    obtenerUsuarioActual,
    cerrarSesion
} from '../controladores/auth.js';

import { autenticar } from '../middlewares/autenticar.js';

// [IA] inicio · ia/2026-12-16_mtttsss_autenticacion.md

const router = Router();

router.post('/registro', registrarUsuario);
router.post('/login', iniciarSesion);
router.get('/yo', autenticar, obtenerUsuarioActual);
router.post('/logout', autenticar, cerrarSesion);

export default router;

// [IA] fin
