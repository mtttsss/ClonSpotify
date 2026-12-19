
import { DataTypes } from 'sequelize';
import db from '../db.js';

const Playlist = db.define('Playlist', {
    nombre: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },

    descripcion: {
        type: DataTypes.TEXT,
        allowNull: true
    },

    usuarioId: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
}, {
    tableName: 'playlists'
});

export default Playlist;
