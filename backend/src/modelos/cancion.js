
import { DataTypes } from 'sequelize';
import db from '../db.js';

const Cancion = db.define('Cancion', {
    titulo: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },

    artista: {
        type: DataTypes.STRING,
        allowNull: false
    },

    album: {
        type: DataTypes.STRING,
        allowNull: false
    },

    duracion: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 1
        }
    },

    genero: {
        type: DataTypes.STRING,
        allowNull: false
    },

    imagen: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'canciones'
});

export default Cancion;
