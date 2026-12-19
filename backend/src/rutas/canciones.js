
import { Router } from 'express';

import {
    obtenerCanciones,
    obtenerCancion,
    crearCancion,
    actualizarCancion,
    eliminarCancion
} from '../controladores/canciones.js';

import { autenticar } from '../middlewares/autenticar.js';
import { soloAdmin } from '../middlewares/soloAdmin.js';

const router = Router();

router.get('/', obtenerCanciones);
router.get('/:id', obtenerCancion);

router.post('/', autenticar, soloAdmin, crearCancion);
router.put('/:id', autenticar, soloAdmin, actualizarCancion);
router.delete('/:id', autenticar, soloAdmin, eliminarCancion);

export default router;


