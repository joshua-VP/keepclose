import cookieParser from 'cookie-parser';
import express from 'express';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import followUpRoutes from './routes/followUpRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import interactionRoutes from './routes/interactionRoutes.js';
import peopleRoutes from './routes/peopleRoutes.js';
import replyRoutes from './routes/replyRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import todayRoutes from './routes/todayRoutes.js';

const app = express();

app.disable('x-powered-by');
app.use(express.json());
app.use(cookieParser());

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/today', todayRoutes);
app.use('/api/people', peopleRoutes);
app.use('/api/interactions', interactionRoutes);
app.use('/api/replies', replyRoutes);
app.use('/api/follow-ups', followUpRoutes);
app.use('/api/settings', settingsRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
