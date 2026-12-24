import { Router } from 'express';
import { Slot } from '../models/Slot.js';
import { formatPublicEntry, formatPublicSlot } from '../utils/mask.js';
import { redeemLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Per-slot mutex queue to guarantee strict first-N ordering under concurrent bursts
const slotLocks = new Map();

function withSlotLock(slotId, fn) {
  const key = String(slotId);
  const prev = slotLocks.get(key) || Promise.resolve();
  const next = prev.then(fn, fn);
  slotLocks.set(key, next.catch(() => {}));
  return next;
}

// GET /api/slots/active - Public active slots + recent completed drops
router.get('/active', async (_req, res) => {
  try {
    const activeSlots = await Slot.find({ isActive: true }).sort({ createdAt: -1 }).lean();
    const recentSlots = await Slot.find({ isActive: false })
      .sort({ createdAt: -1 })
      .limit(8)
      .lean();

    res.json({
      activeSlots: activeSlots.map(formatPublicSlot),
      recentSlots: recentSlots.map(formatPublicSlot),
    });
  } catch (err) {
    console.error('[SlotActive]', err);
    res.status(500).json({ error: 'Failed to load active slots' });
  }
});

// POST /api/slots/redeem - Viewer submits code + pre-filled profile
router.post('/redeem', redeemLimiter, async (req, res) => {
  try {
    const { slotId, name, email, contact, discordId, code } = req.body || {};

    if (!name?.trim() || !code?.trim()) {
      return res.status(400).json({
        error: 'Name and code are required.',
      });
    }

    const emailNormalized = email ? String(email).trim().toLowerCase() : '';
    if (emailNormalized && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalized)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const contactNormalized = contact ? String(contact).trim() : '';
    if (contactNormalized && !/^\d{10}$/.test(contactNormalized)) {
      return res.status(400).json({
        error: 'Contact number must be exactly 10 digits.',
      });
    }

    const discordNormalized = discordId ? String(discordId).trim() : '';
    if (discordNormalized && !/^[a-zA-Z0-9]+$/.test(discordNormalized)) {
      return res.status(400).json({
        error: 'Discord ID must contain only alphanumeric characters.',
      });
    }

    if (!emailNormalized && !contactNormalized && !discordNormalized) {
      return res.status(400).json({
        error: 'Please provide at least one contact method (Email, Contact Number, or Discord ID).',
      });
    }

    const codeNormalized = String(code).trim();

    // Find target active slot (or specified slotId)
    const targetSlot = slotId
      ? await Slot.findById(slotId).select('_id isActive')
      : await Slot.findOne({ isActive: true }).sort({ createdAt: -1 }).select('_id isActive');

    if (!targetSlot) {
      return res.status(404).json({ error: 'No active code drop is currently running.' });
    }

    const result = await withSlotLock(targetSlot._id, async () => {
      const slot = await Slot.findById(targetSlot._id);
      if (!slot || !slot.isActive) {
        return { status: 404, body: { error: 'This code drop is no longer active.' } };
      }

      if (slot.status === 'closed') {
        return { status: 409, body: { error: 'This slot has been closed by the channel owner.' } };
      }

      if (slot.startsAt && new Date(slot.startsAt).getTime() > Date.now()) {
        return {
          status: 409,
          body: { error: 'This drop has not started yet. Please wait for the countdown.' },
        };
      }

      if (slot.isLocked) {
        return {
          status: 409,
          body: { error: 'Entries are currently locked by the channel owner.' },
        };
      }

      if (slot.status === 'full' || slot.entries.length >= slot.maxSlots) {
        if (slot.status !== 'full') {
          slot.status = 'full';
          await slot.save();
        }
        return {
          status: 409,
          body: {
            error: `Slot Full! All ${slot.maxSlots} winner slots have already been claimed.`,
            code: 'SLOT_FULL',
          },
        };
      }

      // Verify secret code (case-insensitive trimmed match)
      if (slot.secretCode.trim().toLowerCase() !== codeNormalized.toLowerCase()) {
        return {
          status: 400,
          body: { error: 'Incorrect code. Double-check the code from the Doz Playz video/stream.' },
        };
      }

      // Prevent duplicate entry by same non-empty email, contact, or discordId for this slot
      const alreadyEntered = slot.entries.some((entry) => {
        if (emailNormalized && entry.email && entry.email.toLowerCase() === emailNormalized) {
          return true;
        }
        if (contactNormalized && entry.contact && entry.contact === contactNormalized) {
          return true;
        }
        if (
          discordNormalized &&
          entry.discordId &&
          entry.discordId.toLowerCase() === discordNormalized.toLowerCase()
        ) {
          return true;
        }
        return false;
      });
      if (alreadyEntered) {
        return {
          status: 409,
          body: { error: 'You have already registered a winning entry for this slot.' },
        };
      }

      const serialNumber = slot.entries.length + 1;
      const registeredAt = new Date();
      const willBeFull = serialNumber >= slot.maxSlots;

      const duplicateGuards = {};
      if (emailNormalized) duplicateGuards['entries.email'] = { $ne: emailNormalized };
      if (contactNormalized) duplicateGuards['entries.contact'] = { $ne: contactNormalized };
      if (discordNormalized) duplicateGuards['entries.discordId'] = { $ne: discordNormalized };

      // Atomic DB-level guard: only push if entries.length < maxSlots and no duplicate
      const updatedSlot = await Slot.findOneAndUpdate(
        {
          _id: slot._id,
          isActive: true,
          status: 'open',
          isLocked: { $ne: true },
          $expr: { $lt: [{ $size: '$entries' }, '$maxSlots'] },
          ...duplicateGuards,
        },
        {
          $push: {
            entries: {
              serialNumber,
              name: String(name).trim(),
              email: emailNormalized,
              contact: contactNormalized,
              discordId: discordNormalized,
              registeredAt,
            },
          },
          ...(willBeFull ? { $set: { status: 'full' } } : {}),
        },
        { new: true }
      );

      if (!updatedSlot) {
        return {
          status: 409,
          body: {
            error: `Slot Full! All ${slot.maxSlots} winner slots have already been claimed.`,
            code: 'SLOT_FULL',
          },
        };
      }

      const createdEntry = updatedSlot.entries[updatedSlot.entries.length - 1];
      const publicEntry = formatPublicEntry(createdEntry);
      const publicSlot = formatPublicSlot(updatedSlot.toObject());

      // Broadcast real-time updates via Socket.IO
      const io = req.app.get('io');
      if (io) {
        io.emit('slot:entry', {
          slotId: String(updatedSlot._id),
          entry: publicEntry,
          filledCount: publicSlot.filledCount,
          remainingSlots: publicSlot.remainingSlots,
          maxSlots: publicSlot.maxSlots,
          status: publicSlot.status,
        });

        if (updatedSlot.status === 'full') {
          io.emit('slot:full', {
            slotId: String(updatedSlot._id),
            maxSlots: updatedSlot.maxSlots,
            filledCount: updatedSlot.entries.length,
          });
        }

        io.to('admin').emit('admin:slot_update', updatedSlot.toObject());
      }

      return {
        status: 201,
        body: {
          message: `Registered! You claimed slot #${serialNumber} of ${updatedSlot.maxSlots}.`,
          entry: publicEntry,
          slot: publicSlot,
        },
      };
    });

    return res.status(result.status).json(result.body);
  } catch (err) {
    console.error('[SlotRedeem]', err);
    res.status(500).json({ error: 'Failed to process code redemption' });
  }
});

export default router;
