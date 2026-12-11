import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import routes from './routes/router.js';
import errorHandler from './middleware/errorHandler.js';
import 'dotenv/config';

const app = express();
app.set('trust proxy', 1);
app.use(cors({ origin: process.env.FRONTEND_URL || false, credentials: true }));
app.use(morgan('dev'));
app.use(express.json({ limit: '2mb' }));
app.use(errorHandler);
app.get('/', (_, res) => res.send('FlowLite server'));
app.use('/api', routes);

export default app;
