import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env, getAiStatus } from './config/env.js';
import { connectDB, getDbStatus } from './config/db.js';
import { seedSyllabus } from './data/seed.js';
import { errorHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/auth.js';
import dashboardRoutes from './routes/dashboard.js';
import subjectRoutes from './routes/subjects.js';
import topicRoutes from './routes/topics.js';
import progressRoutes from './routes/progress.js';
import plannerRoutes from './routes/planner.js';
import quizRoutes from './routes/quizzes.js';
import revisionRoutes from './routes/revisions.js';
import mentorRoutes from './routes/mentor.js';
import analyticsRoutes from './routes/analytics.js';
import achievementRoutes from './routes/achievements.js';
import historyRoutes from './routes/history.js';
import settingsRoutes from './routes/settings.js';

const app = express();

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  cors({
    origin: [env.clientUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(cookieParser());

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'DEVTRACK AI API',
    db: getDbStatus(),
    ai: getAiStatus(),
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/topics', topicRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/planner', plannerRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/revisions', revisionRoutes);
app.use('/api/mentor', mentorRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/achievements', achievementRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/settings', settingsRoutes);

app.use(errorHandler);

async function bootstrap() {
  await connectDB();
  const counts = await seedSyllabus();
  console.log(`[Seed] Verified ${counts.subjects} subjects & ${counts.topics} topics in MongoDB.`);
  app.listen(env.port, () => {
    console.log(`[Server] DEVTRACK AI API listening on http://localhost:${env.port}`);
    console.log(`[AI] Mode: ${getAiStatus().provider} (${getAiStatus().model})`);
  });
}

bootstrap().catch((err) => {
  console.error('[Bootstrap] Fatal startup error:', err);
  process.exit(1);
});
