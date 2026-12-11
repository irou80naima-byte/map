import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Users = sequelize.define('Users', {
  id: { type: DataTypes.STRING, primaryKey: true, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  name: { type: DataTypes.STRING, allowNull: false },
  passwordHash: { type: DataTypes.STRING, allowNull: false },
}, { timestamps: true });

export default Users;
