
import { DataTypes } from 'sequelize';
import db from '../db.js';


const Album = db.define('Album', {
    nombre: {
        type: DataTypes.STRING,
        allowNull: false
    },

    artista: {
        type: DataTypes.STRING,
        allowNull: false
    },

    imagen: {
        type: DataTypes.TEXT,
        allowNull: true
    },

    categoria: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            isIn: [['popular', 'recomendado']]
        }
    }
}, {
    tableName: 'albumes'
});


export default Album;
