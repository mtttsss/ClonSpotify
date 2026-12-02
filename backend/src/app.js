
import express from 'express';
import cors from 'cors';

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

export default app;
