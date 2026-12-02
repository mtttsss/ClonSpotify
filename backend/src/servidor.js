
import app from './app.js';

const puerto = Number(process.env.PUERTO || 3000);

app.listen(puerto, () => {
    console.log(`servidor funcionando en http://localhost:${puerto}`);
});
