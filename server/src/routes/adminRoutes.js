import { Router } from 'express';
import { Slot } from '../models/Slot.js';
import { requireAdmin } from '../middleware/adminAuth.js';
import { adminLimiter } from '../middleware/rateLimiter.js';
import { formatPublicSlot } from '../utils/mask.js';

const router = Router();
router.use(adminLimiter);

// POST /api/admin/verify - Verify admin secret before entering admin dashboard
router.post('/verify', requireAdmin, (_req, res) => {
  res.json({ ok: true });
});

router.use(requireAdmin);

// GET /api/admin/slots - List all slots with unmasked entries & codes
router.get('/slots', async (_req, res) => {
  try {
    const slots = await Slot.find().sort({ createdAt: -1 }).lean();
    res.json({ slots });
  } catch (err) {
    console.error('[AdminSlots]', err);
    res.status(500).json({ error: 'Failed to fetch slots' });
  }
});

// POST /api/admin/slots - Create a new active code slot
router.post('/slots', async (req, res) => {
  try {
    const { title, reward, secretCode, maxSlots, startsAt, isLocked } = req.body || {};

    if (!title?.trim() || !secretCode?.trim()) {
      return res.status(400).json({ error: 'Title and secret code are required.' });
    }

    const parsedMax = Number(maxSlots);
    if (!Number.isInteger(parsedMax) || parsedMax < 1 || parsedMax > 500) {
      return res.status(400).json({ error: 'Slot limit must be an integer between 1 and 500.' });
    }

    let parsedStartsAt = null;
    if (startsAt) {
      const d = new Date(startsAt);
      if (Number.isNaN(d.getTime())) {
        return res.status(400).json({ error: 'Invalid schedule date/time.' });
      }
      parsedStartsAt = d;
    }

    const isFutureScheduled = parsedStartsAt && parsedStartsAt.getTime() > Date.now();
    const resolvedLocked = isFutureScheduled ? true : Boolean(isLocked);

    const slot = await Slot.create({
      title: String(title).trim(),
      reward: reward?.trim() || 'Exclusive Viewer Drop',
      secretCode: String(secretCode).trim(),
      maxSlots: parsedMax,
      startsAt: parsedStartsAt,
      isLocked: resolvedLocked,
      status: 'open',
      isActive: true,
      winnersAnnounced: false,
      entries: [],
    });

    const io = req.app.get('io');
    if (io) {
      io.emit('slot:created', formatPublicSlot(slot.toObject()));
      io.to('admin').emit('admin:slot_update', slot.toObject());
    }

    res.status(201).json({ slot });
  } catch (err) {
    console.error('[AdminCreateSlot]', err);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: 'Failed to create slot' });
  }
});

// PUT /api/admin/slots/:id - Edit an existing slot's title, reward, secretCode, maxSlots
router.put('/slots/:id', async (req, res) => {
  try {
    const { title, reward, secretCode, maxSlots, startsAt, isLocked } = req.body || {};
    const slot = await Slot.findById(req.params.id);
    if (!slot) {
      return res.status(404).json({ error: 'Slot not found' });
    }

    if (!title?.trim() || !secretCode?.trim()) {
      return res.status(400).json({ error: 'Title and secret code are required.' });
    }

    const parsedMax = Number(maxSlots);
    if (!Number.isInteger(parsedMax) || parsedMax < 1 || parsedMax > 500) {
      return res.status(400).json({ error: 'Slot limit must be an integer between 1 and 500.' });
    }

    if (parsedMax < slot.entries.length) {
      return res.status(400).json({
        error: `Cannot set slot limit below current claimed entries (${slot.entries.length}).`,
      });
    }

    let parsedStartsAt = null;
    if (startsAt) {
      const d = new Date(startsAt);
      if (Number.isNaN(d.getTime())) {
        return res.status(400).json({ error: 'Invalid schedule date/time.' });
      }
      parsedStartsAt = d;
    }

    const isFutureScheduled = parsedStartsAt && parsedStartsAt.getTime() > Date.now();
    const resolvedLocked = isFutureScheduled
      ? true
      : typeof isLocked === 'boolean'
      ? isLocked
      : slot.isLocked;

    slot.title = String(title).trim();
    slot.reward = reward?.trim() || 'Exclusive Viewer Drop';
    slot.secretCode = String(secretCode).trim();
    slot.maxSlots = parsedMax;
    slot.startsAt = parsedStartsAt;
    slot.isLocked = resolvedLocked;

    if (slot.status !== 'closed') {
      slot.status = slot.entries.length >= slot.maxSlots ? 'full' : 'open';
    }

    await slot.save();

    const io = req.app.get('io');
    if (io) {
      if (slot.isActive) {
        io.emit('slot:updated', formatPublicSlot(slot.toObject()));
      }
      io.to('admin').emit('admin:slot_update', slot.toObject());
    }

    res.json({ slot });
  } catch (err) {
    console.error('[AdminUpdateSlot]', err);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: 'Failed to update slot' });
  }
});

// POST /api/admin/slots/:id/announce - Announce winners publicly via Socket.IO
router.post('/slots/:id/announce', async (req, res) => {
  try {
    const slot = await Slot.findById(req.params.id);
    if (!slot) {
      return res.status(404).json({ error: 'Slot not found' });
    }

    if (slot.entries.length === 0) {
      return res.status(400).json({ error: 'Cannot announce winners before any entries are registered.' });
    }

    slot.winnersAnnounced = true;
    slot.announcedAt = new Date();
    slot.status = 'closed';
    await slot.save();

    const publicSlot = formatPublicSlot(slot.toObject());

    const io = req.app.get('io');
    if (io) {
      io.emit('winners:announced', {
        slotId: String(slot._id),
        title: slot.title,
        reward: slot.reward,
        maxSlots: slot.maxSlots,
        status: slot.status,
        announcedAt: slot.announcedAt,
        winners: publicSlot.entries,
      });
      io.to('admin').emit('admin:slot_update', slot.toObject());
    }

    res.json({ slot });
  } catch (err) {
    console.error('[AdminAnnounce]', err);
    res.status(500).json({ error: 'Failed to announce winners' });
  }
});

// PATCH /api/admin/slots/:id/status - Close or reopen a slot (even after winners announced)
router.patch('/slots/:id/status', async (req, res) => {
  try {
    const { status } = req.body || {};
    const slot = await Slot.findById(req.params.id);
    if (!slot) {
      return res.status(404).json({ error: 'Slot not found' });
    }

    if (status === 'closed') {
      slot.status = 'closed';
    } else if (status === 'open') {
      slot.status = slot.entries.length >= slot.maxSlots ? 'full' : 'open';
      slot.winnersAnnounced = false;
      slot.announcedAt = null;
      slot.isLocked = false;
      if (slot.startsAt && new Date(slot.startsAt).getTime() > Date.now()) {
        slot.startsAt = null;
      }
      slot.isActive = true;
    }

    await slot.save();

    const io = req.app.get('io');
    if (io) {
      if (slot.isActive) {
        io.emit('slot:created', formatPublicSlot(slot.toObject()));
      }
      io.to('admin').emit('admin:slot_update', slot.toObject());
    }

    res.json({ slot });
  } catch (err) {
    console.error('[AdminStatus]', err);
    res.status(500).json({ error: 'Failed to update slot status' });
  }
});

// PATCH /api/admin/slots/:id/lock - Lock or unlock entries manually
router.patch('/slots/:id/lock', async (req, res) => {
  try {
    const { isLocked } = req.body || {};
    const slot = await Slot.findById(req.params.id);
    if (!slot) {
      return res.status(404).json({ error: 'Slot not found' });
    }

    slot.isLocked = Boolean(isLocked);
    if (!slot.isLocked && slot.startsAt && new Date(slot.startsAt).getTime() > Date.now()) {
      slot.startsAt = null;
    }
    await slot.save();

    const io = req.app.get('io');
    if (io) {
      if (slot.isActive) {
        io.emit('slot:updated', formatPublicSlot(slot.toObject()));
      }
      io.to('admin').emit('admin:slot_update', slot.toObject());
    }

    res.json({ slot });
  } catch (err) {
    console.error('[AdminLock]', err);
    res.status(500).json({ error: 'Failed to update lock status' });
  }
});

// DELETE /api/admin/slots/:id/entries/:entryId - Remove a specific user entry from a slot
router.delete('/slots/:id/entries/:entryId', async (req, res) => {
  try {
    const slot = await Slot.findById(req.params.id);
    if (!slot) {
      return res.status(404).json({ error: 'Slot not found' });
    }

    const beforeCount = slot.entries.length;
    slot.entries = slot.entries.filter(
      (entry) => String(entry._id) !== String(req.params.entryId)
    );

    if (slot.entries.length === beforeCount) {
      return res.status(404).json({ error: 'Entry not found' });
    }

    // Re-index serial numbers sequentially after removal
    slot.entries.forEach((entry, idx) => {
      entry.serialNumber = idx + 1;
    });

    if (slot.status === 'full' && slot.entries.length < slot.maxSlots) {
      slot.status = 'open';
    }

    await slot.save();

    const io = req.app.get('io');
    if (io) {
      if (slot.isActive) {
        io.emit('slot:updated', formatPublicSlot(slot.toObject()));
      }
      io.to('admin').emit('admin:slot_update', slot.toObject());
    }

    res.json({ slot });
  } catch (err) {
    console.error('[AdminDeleteEntry]', err);
    res.status(500).json({ error: 'Failed to remove entry' });
  }
});

// PATCH /api/admin/slots/:id/active - Toggle whether a drop is shown on the main page or archived
router.patch('/slots/:id/active', async (req, res) => {
  try {
    const { isActive } = req.body || {};
    const slot = await Slot.findById(req.params.id);
    if (!slot) {
      return res.status(404).json({ error: 'Slot not found' });
    }

    slot.isActive = Boolean(isActive);
    await slot.save();

    const io = req.app.get('io');
    if (io) {
      io.emit('slot:active', {
        slotId: String(slot._id),
        isActive: slot.isActive,
        slot: slot.isActive ? formatPublicSlot(slot.toObject()) : null,
      });
      io.to('admin').emit('admin:slot_update', slot.toObject());
    }

    res.json({ slot });
  } catch (err) {
    console.error('[AdminActive]', err);
    res.status(500).json({ error: 'Failed to update active visibility' });
  }
});

// DELETE /api/admin/slots/:id - Remove a slot
router.delete('/slots/:id', async (req, res) => {
  try {
    const deleted = await Slot.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Slot not found' });
    }

    const io = req.app.get('io');
    if (io && deleted.isActive) {
      io.emit('slot:deleted', { slotId: String(deleted._id) });
    }

    res.json({ deletedId: req.params.id });
  } catch (err) {
    console.error('[AdminDeleteSlot]', err);
    res.status(500).json({ error: 'Failed to delete slot' });
  }
});

export default router;
