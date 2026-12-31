import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { User } from '../models/User.js';
import { requireAuth, signToken, AuthRequest } from '../middleware/auth.js';
import { levelFromXp } from '../services/gamificationService.js';
import { env } from '../config/env.js';

const router = Router();

const signupSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(6).max(128),
  targetRole: z.string().optional(),
  dailyGoalHours: z.number().min(0.5).max(16).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

function setAuthCookie(res: Response, token: string) {
  res.cookie('devtrack_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function serializeUser(u: {
  _id: unknown;
  name: string;
  email: string;
  targetRole: string;
  dailyGoalHours: number;
  streak: number;
  longestStreak: number;
  xp: number;
  level: number;
  theme: string;
  notificationsEnabled: boolean;
}) {
  return {
    id: String(u._id),
    name: u.name,
    email: u.email,
    targetRole: u.targetRole,
    dailyGoalHours: u.dailyGoalHours,
    streak: u.streak,
    longestStreak: u.longestStreak,
    xp: u.xp,
    theme: u.theme,
    notificationsEnabled: u.notificationsEnabled,
    ...levelFromXp(u.xp || 0),
  };
}

router.post('/signup', async (req, res, next) => {
  try {
    const body = signupSchema.parse(req.body);
    const existing = await User.findOne({ email: body.email.toLowerCase() });
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists' });
      return;
    }

    const passwordHash = await bcrypt.hash(body.password, 12);
    const user = await User.create({
      name: body.name.trim(),
      email: body.email.toLowerCase().trim(),
      passwordHash,
      targetRole: body.targetRole || 'AI Full-Stack Developer & Software Engineer',
      dailyGoalHours: body.dailyGoalHours || 3,
    });

    const token = signToken(String(user._id));
    setAuthCookie(res, token);
    res.status(201).json({ token, user: serializeUser(user) });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const body = loginSchema.parse(req.body);
    const user = await User.findOne({ email: body.email.toLowerCase().trim() });
    if (!user) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }
    const ok = await bcrypt.compare(body.password, user.passwordHash);
    if (!ok) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const token = signToken(String(user._id));
    setAuthCookie(res, token);
    res.json({ token, user: serializeUser(user) });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (_req, res) => {
  res.clearCookie('devtrack_token');
  res.json({ ok: true });
});

router.get('/me', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const user = await User.findById(req.userId).lean();
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    res.json({ user: serializeUser(user) });
  } catch (err) {
    next(err);
  }
});

export default router;
