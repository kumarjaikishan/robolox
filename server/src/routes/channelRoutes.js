import { Router } from 'express';
import { getChannelInfo } from '../services/youtubeService.js';
import { channelLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/', channelLimiter, async (req, res) => {
  try {
    const forceRefresh = req.query.refresh === 'true';
    const info = await getChannelInfo({ forceRefresh });
    res.json({ channel: info });
  } catch (err) {
    console.error('[ChannelRoute]', err);
    res.status(500).json({ error: 'Failed to load channel information' });
  }
});

export default router;
