
import { Router } from 'express';

import {
    crearPlaylist,
    obtenerPlaylists,
    obtenerPlaylist,
    actualizarPlaylist,
    eliminarPlaylist,
    obtenerCancionesPlaylist,
    agregarCancionPlaylist,
    quitarCancionPlaylist
} from '../controladores/playlists.js';
import { autenticar } from '../middlewares/autenticar.js';


const router = Router();

router.get('/', autenticar, obtenerPlaylists);

router.get('/:id', autenticar, obtenerPlaylist);

router.post('/', autenticar, crearPlaylist);

router.put('/:id', autenticar, actualizarPlaylist);

router.delete('/:id', autenticar, eliminarPlaylist);

router.get('/:id/canciones', autenticar, obtenerCancionesPlaylist);

router.post('/:id/canciones', autenticar, agregarCancionPlaylist);

router.delete(
    '/:id/canciones/:cancionId',
    autenticar,
    quitarCancionPlaylist
);



export default router;
