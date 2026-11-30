import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { getInitData, verifyTelegramInitData } from './telegram.js';

const app = express();
const prisma = new PrismaClient();
const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' }, contentSecurityPolicy: false }));
app.use(cors({ origin: isProd ? (process.env.WEBAPP_URL || false) : true, credentials: false }));
app.use(express.json({ limit: '32kb' }));

app.get('/health', (_req, res) => res.json({ ok: true, service: 'moonpaws-api', time: new Date().toISOString() }));

async function requirePlayer(req: express.Request, res: express.Response, next: express.NextFunction) {
  const token = process.env.BOT_TOKEN || '';
  const user = verifyTelegramInitData(getInitData(req), token);
  if (!user) {
    if (!isProd && process.env.ALLOW_DEV_AUTH === 'true') {
      const dev = await prisma.player.upsert({ where: { telegramId: 'local-preview' }, update: {}, create: { telegramId: 'local-preview', name: 'Путник', pet: { create: {} } }, include: { pet: true } });
      res.locals.player = dev; next(); return;
    }
    res.status(401).json({ error: 'invalid_telegram_auth', message: 'Открой игру через Telegram Mini App.' }); return;
  }
  const player = await prisma.player.upsert({
    where: { telegramId: String(user.id) },
    update: { name: user.first_name || user.username || 'Путник' },
    create: { telegramId: String(user.id), name: user.first_name || user.username || 'Путник', pet: { create: {} } },
    include: { pet: true }
  });
  res.locals.player = player; next();
}

const playerSchema = z.object({ id: z.string(), name: z.string(), level: z.number(), experience: z.number(), moonTokens: z.number(), sparks: z.number(), pet: z.object({ name: z.string(), level: z.number(), hp: z.number(), maxHp: z.number(), type: z.string() }).nullable() });
function publicPlayer(p: any) {
  return playerSchema.parse({ id: p.id, name: p.name, level: p.level, experience: p.experience, moonTokens: p.moonTokens, sparks: p.sparks, pet: p.pet ? { name: p.pet.name, level: p.pet.level, hp: p.pet.hp, maxHp: p.pet.maxHp, type: p.pet.type } : null });
}
app.post('/api/auth', requirePlayer, (_req, res) => res.json({ player: publicPlayer(res.locals.player) }));
app.get('/api/player', requirePlayer, (_req, res) => res.json({ player: publicPlayer(res.locals.player) }));
app.post('/api/pet/feed', requirePlayer, async (_req, res, next) => {
  try {
    const player = res.locals.player;
    if (!player.pet) { res.status(404).json({ error: 'pet_not_found' }); return; }
    if (player.moonTokens < 5) { res.status(400).json({ error: 'not_enough_tokens' }); return; }
    const updated = await prisma.$transaction(async tx => {
      await tx.player.update({ where: { id: player.id }, data: { moonTokens: { decrement: 5 } } });
      await tx.pet.update({ where: { id: player.pet.id }, data: { hp: Math.min(player.pet.maxHp, player.pet.hp + 5) } });
      await tx.gameEvent.create({ data: { playerId: player.id, kind: 'pet_fed', payload: { petId: player.pet.id, cost: 5 } } });
      return tx.player.findUniqueOrThrow({ where: { id: player.id }, include: { pet: true } });
    });
    res.json({ player: publicPlayer(updated), message: 'Люми довольно мурлычет! Здоровье восстановлено.' });
  } catch (error) { next(error); }
});

app.use('/api', (_req, res) => res.status(404).json({ error: 'not_found' }));
app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('API_ERROR', error instanceof Error ? error.message : 'unknown');
  res.status(500).json({ error: 'internal_error' });
});

const webDist = new URL('../../client/dist/', import.meta.url);
app.use(express.static(webDist.pathname));
app.get('*', (_req, res) => res.sendFile(new URL('../../client/dist/index.html', import.meta.url).pathname, error => { if (error) res.status(404).send('MOONPAWS client is not built yet. Run npm run build.'); }));

const server = app.listen(PORT, '0.0.0.0', () => console.log(`MOONPAWS API listening on ${PORT}`));
async function shutdown() { server.close(); await prisma.$disconnect(); process.exit(0); }
process.on('SIGTERM', shutdown); process.on('SIGINT', shutdown);
