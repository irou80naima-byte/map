import app from './app.js';
import sequelize from './config/database.js';
import { DataTypes } from 'sequelize';
import './models/groups.js';
import './models/flows.js';
import './models/users.js';
import './models/sessions.js';

const PORT = process.env.PORT || 5000;

const ensureColumn = async (tableName, columnName) => {
  const queryInterface = sequelize.getQueryInterface();
  const columns = await queryInterface.describeTable(tableName);
  if (!columns[columnName]) {
    await queryInterface.addColumn(tableName, columnName, { type: DataTypes.STRING, allowNull: true });
    console.log(`Added ${columnName} to ${tableName}.`);
  }
};

const startServer = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    await ensureColumn('Flows', 'ownerId');
    await ensureColumn('Groups', 'ownerId');
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  } catch (error) {
    console.error('Database initialization failed:', error);
    process.exit(1);
  }
};

startServer();
