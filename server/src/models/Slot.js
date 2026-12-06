import mongoose from 'mongoose';

const entrySchema = new mongoose.Schema(
  {
    serialNumber: {
      type: Number,
      required: true,
      min: 1,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    email: {
      type: String,
      required: false,
      default: '',
      trim: true,
      lowercase: true,
      maxlength: 120,
    },
    contact: {
      type: String,
      required: false,
      default: '',
      trim: true,
      maxlength: 10,
    },
    discordId: {
      type: String,
      trim: true,
      default: '',
      maxlength: 40,
    },
    registeredAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
  },
  { _id: true }
);

const slotSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    reward: {
      type: String,
      trim: true,
      default: 'Exclusive Viewer Drop',
      maxlength: 160,
    },
    secretCode: {
      type: String,
      required: true,
      trim: true,
      maxlength: 64,
    },
    maxSlots: {
      type: Number,
      required: true,
      min: 1,
      max: 500,
      default: 5,
    },
    status: {
      type: String,
      enum: ['open', 'full', 'closed'],
      default: 'open',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    winnersAnnounced: {
      type: Boolean,
      default: false,
    },
    announcedAt: {
      type: Date,
      default: null,
    },
    startsAt: {
      type: Date,
      default: null,
    },
    isLocked: {
      type: Boolean,
      default: false,
    },
    entries: {
      type: [entrySchema],
      default: [],
    },
  },
  { timestamps: true }
);

slotSchema.index({ isActive: 1, createdAt: -1 });

export const Slot = mongoose.model('Slot', slotSchema);
