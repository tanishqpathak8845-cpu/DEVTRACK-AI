import { Router } from 'express';
import mongoose from 'mongoose';
import { requireAuth, AuthRequest } from '../middleware/auth.js';
import { Achievement } from '../models/Achievement.js';
import { User } from '../models/User.js';
import { BADGE_CATALOG, levelFromXp } from '../services/gamificationService.js';

const router = Router();

router.get('/', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const oid = new mongoose.Types.ObjectId(req.userId!);
    const [user, unlocked] = await Promise.all([
      User.findById(oid).select('xp streak longestStreak').lean(),
      Achievement.find({ userId: oid }).sort({ unlockedAt: -1 }).lean(),
    ]);

    const unlockedMap = new Map(unlocked.map((u) => [u.code, u]));
    const badges = BADGE_CATALOG.map((def) => {
      const hit = unlockedMap.get(def.code);
      return {
        ...def,
        unlocked: Boolean(hit),
        unlockedAt: hit?.unlockedAt || null,
      };
    });

    res.json({
      xp: user?.xp || 0,
      streak: user?.streak || 0,
      longestStreak: user?.longestStreak || 0,
      ...levelFromXp(user?.xp || 0),
      unlockedCount: unlocked.length,
      totalCount: BADGE_CATALOG.length,
      badges,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
