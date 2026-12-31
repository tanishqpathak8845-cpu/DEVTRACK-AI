import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { requireAuth, AuthRequest } from '../middleware/auth.js';
import { ChatMessage } from '../models/ChatMessage.js';
import { askAiMentor } from '../services/aiService.js';
import { getAiStatus } from '../config/env.js';

const router = Router();

router.get('/status', requireAuth, (_req, res) => {
  res.json(getAiStatus());
});

router.get('/messages', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const oid = new mongoose.Types.ObjectId(req.userId!);
    const messages = await ChatMessage.find({ userId: oid }).sort({ createdAt: 1 }).limit(100).lean();
    res.json({ messages, aiStatus: getAiStatus() });
  } catch (err) {
    next(err);
  }
});

router.post('/chat', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const body = z.object({ message: z.string().min(1).max(4000) }).parse(req.body);
    const oid = new mongoose.Types.ObjectId(req.userId!);

    const prevMessages = await ChatMessage.find({ userId: oid })
      .sort({ createdAt: -1 })
      .limit(12)
      .lean();
    const history = prevMessages
      .reverse()
      .map((m) => ({ role: m.role, content: m.content }));

    const userMsg = await ChatMessage.create({
      userId: oid,
      role: 'user',
      content: body.message.trim(),
      provider: getAiStatus().provider,
    });

    const reply = await askAiMentor(req.userId!, body.message.trim(), history);

    const assistantMsg = await ChatMessage.create({
      userId: oid,
      role: 'assistant',
      content: reply.content,
      provider: reply.provider,
    });

    res.json({
      userMessage: userMsg,
      assistantMessage: assistantMsg,
      aiConnected: reply.aiConnected,
      provider: reply.provider,
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/messages', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const oid = new mongoose.Types.ObjectId(req.userId!);
    await ChatMessage.deleteMany({ userId: oid });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
