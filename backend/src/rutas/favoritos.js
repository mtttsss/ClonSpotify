import { Router } from 'express';
import { autenticar } from '../middlewares/autenticar.js';
import {
    obtenerFavoritos,
    agregarFavorito,
    quitarFavorito
} from '../controladores/favoritos.js';


const router = Router();

router.get('/', autenticar, obtenerFavoritos);
router.post('/:cancionId', autenticar, agregarFavorito);
router.delete('/:cancionId', autenticar, quitarFavorito);

export default router;
