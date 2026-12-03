import mongoose from 'mongoose';

const channelCacheSchema = new mongoose.Schema(
  {
    handle: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    creator: { type: String, default: 'Xtreme Doz' },
    url: { type: String, required: true },
    tagline: { type: String, default: '' },
    description: { type: String, default: '' },
    subscribersText: { type: String, default: '4.38K+ subscribers' },
    avatarUrl: { type: String, default: '' },
    games: { type: [String], default: [] },
    socials: {
      youtube: { type: String, default: '' },
      instagram: { type: String, default: '' },
    },
    recentVideos: {
      type: [
        {
          id: String,
          title: String,
          thumbnail: String,
          url: String,
          publishedText: String,
        },
      ],
      default: [],
    },
    source: { type: String, enum: ['live', 'fallback'], default: 'fallback' },
    lastFetchedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const ChannelCache = mongoose.model('ChannelCache', channelCacheSchema);
