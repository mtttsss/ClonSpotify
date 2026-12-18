import { Router } from 'express';
import { obtenerAlbumes } from '../controladores/albumes.js';

const router = Router();

router.get('/', obtenerAlbumes);

export default router;