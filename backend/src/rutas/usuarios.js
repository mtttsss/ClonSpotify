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