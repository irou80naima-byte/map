import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Sessions = sequelize.define('Sessions', {
  id: { type: DataTypes.STRING, primaryKey: true, allowNull: false },
  userId: { type: DataTypes.STRING, allowNull: false },
  expiresAt: { type: DataTypes.DATE, allowNull: false },
}, { timestamps: true });

export default Sessions;
