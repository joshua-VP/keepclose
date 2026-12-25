import cookieParser from 'cookie-parser';
import express from 'express';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import peopleRoutes from './routes/peopleRoutes.js';

const app = express();

app.disable('x-powered-by');
app.use(express.json());
app.use(cookieParser());

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/people', peopleRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
