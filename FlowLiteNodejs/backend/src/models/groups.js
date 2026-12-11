import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Groups = sequelize.define('Groups', {
  id: { type: DataTypes.STRING, allowNull: false, primaryKey: true },
  name: { type: DataTypes.TEXT, defaultValue: '' },
  color: { type: DataTypes.TEXT, defaultValue: '' },
  ownerId: { type: DataTypes.STRING, allowNull: true },
}, { timestamps: true });

export default Groups;
