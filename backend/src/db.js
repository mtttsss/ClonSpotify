
import { Sequelize } from 'sequelize';

const db = new Sequelize({
    dialect: 'sqlite',
    storage: './datos/app.sqlite',
    logging: false
});

export default db;
