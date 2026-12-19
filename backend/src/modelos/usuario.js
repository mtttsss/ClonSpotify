
import { DataTypes } from 'sequelize';
import db from '../db.js';

const Usuario = db.define('Usuario', {
    nombre: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },

    correo: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true
        }
    },

    passwordHash: {
        type: DataTypes.STRING,
        allowNull: false
    },

    avatar: {
        type: DataTypes.STRING,
        allowNull: true
    },

    rol: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'usuario',
        validate: {
            isIn: [['usuario', 'admin']]
        }
    }
}, {
    tableName: 'usuarios'
});


export default Usuario;
