
import express from 'express';
import cors from 'cors';
import rutasCanciones from './rutas/canciones.js';
import { manejarErrores } from './middlewares/errores.js';
import rutasAuth from './rutas/auth.js';
import rutasPlaylists from './rutas/playlists.js';
import rutasAlbumes from './rutas/albumes.js';
import rutasUsuarios from './rutas/usuarios.js';
import rutasFavoritos from './rutas/favoritos.js';

const app = express();

app.use(cors({
    origin: process.env.ORIGEN_FRONTEND
}));

app.use(express.json());

app.get('/api/salud', (req, res) => {
    res.status(200).json({
        data: {
            mensaje: 'API funcionando'
        }
    });
});

app.use('/api/canciones', rutasCanciones);
app.use('/api/auth', rutasAuth);
app.use('/api/playlists', rutasPlaylists);
app.use('/api/albumes', rutasAlbumes);
app.use('/api/favoritos', rutasFavoritos);
app.use('/api/usuarios', rutasUsuarios);

app.use((req, res) => {
    return res.status(404).json({
        error: 'Ruta no encontrada.'
    });
});

app.use(manejarErrores);
export default app;
