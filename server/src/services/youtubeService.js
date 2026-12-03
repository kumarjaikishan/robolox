import { ChannelCache } from '../models/ChannelCache.js';

const CHANNEL_HANDLE = '@dozplayz';
const CHANNEL_URL = process.env.YOUTUBE_CHANNEL_URL || 'https://www.youtube.com/@dozplayz';
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

const FALLBACK_CHANNEL = {
  handle: CHANNEL_HANDLE,
  name: 'Doz Playz',
  creator: 'Xtreme Doz',
  url: CHANNEL_URL,
  tagline: 'Welcome to Doz Playz – Where Every Game Has a Story!',
  description:
    'Gaming channel by Xtreme Doz featuring Minecraft Bedrock tutorials & automated farms, GTA V, Valorant, BGMI, Palworld, live streams, and creator journey Shorts.',
  subscribersText: '4.38K+ subscribers',
  avatarUrl: '',
  games: ['Minecraft Bedrock', 'GTA V', 'Valorant', 'BGMI', 'Palworld'],
  socials: {
    youtube: 'https://www.youtube.com/@dozplayz',
    instagram: 'https://www.instagram.com/doz_playz',
  },
  recentVideos: [],
  source: 'fallback',
};

function extractMetaTag(html, property) {
  const regex = new RegExp(
    `<meta[^>]+(?:property|name)=["']${property}["'][^>]+content=["']([^"']+)["']`,
    'i'
  );
  const match = html.match(regex);
  return match ? decodeHtmlEntities(match[1]) : '';
}

function decodeHtmlEntities(str = '') {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function parseYtInitialData(html) {
  const marker = 'var ytInitialData = ';
  const start = html.indexOf(marker);
  if (start === -1) return null;

  const jsonStart = start + marker.length;
  const end = html.indexOf(';</script>', jsonStart);
  if (end === -1) return null;

  try {
    return JSON.parse(html.slice(jsonStart, end));
  } catch {
    return null;
  }
}

function extractSubscribersFromYtData(ytData) {
  try {
    const header = ytData?.header?.pageHeaderRenderer?.content?.pageHeaderViewModel;
    const rows = header?.metadata?.contentMetadataViewModel?.metadataRows || [];
    for (const row of rows) {
      for (const part of row.metadataParts || []) {
        const text = part?.text?.content || '';
        if (/subscriber/i.test(text)) {
          return text;
        }
      }
    }
    const legacySub = ytData?.header?.c4TabbedHeaderRenderer?.subscriberCountText?.simpleText;
    if (legacySub) return legacySub;
  } catch {
    // ignore parse misses
  }
  return '';
}

function extractRecentVideos(ytData) {
  const videos = [];
  try {
    const str = JSON.stringify(ytData);
    const videoRegex = /"videoRenderer":\{"videoId":"([a-zA-Z0-9_-]{11})".*?"title":\{"runs":\[\{"text":"([^"]+)"\}\]/g;
    let match;
    const seen = new Set();
    while ((match = videoRegex.exec(str)) !== null && videos.length < 4) {
      const [, id, title] = match;
      if (!seen.has(id)) {
        seen.add(id);
        videos.push({
          id,
          title,
          thumbnail: `https://i.ytimg.com/vi/${id}/mqdefault.jpg`,
          url: `https://www.youtube.com/watch?v=${id}`,
          publishedText: 'Latest upload',
        });
      }
    }
  } catch {
    // ignore
  }
  return videos;
}

export async function getChannelInfo({ forceRefresh = false } = {}) {
  const cached = await ChannelCache.findOne({ handle: CHANNEL_HANDLE }).lean();

  if (
    !forceRefresh &&
    cached &&
    cached.lastFetchedAt &&
    Date.now() - new Date(cached.lastFetchedAt).getTime() < CACHE_TTL_MS
  ) {
    return cached;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const response = await fetch(CHANNEL_URL, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });
    clearTimeout(timeout);

    if (!response.ok) {
      throw new Error(`YouTube HTTP ${response.status}`);
    }

    const html = await response.text();
    const ogTitle = extractMetaTag(html, 'og:title');
    const ogDesc = extractMetaTag(html, 'og:description');
    const ogImage = extractMetaTag(html, 'og:image');
    const ytData = parseYtInitialData(html);
    const liveSubs = ytData ? extractSubscribersFromYtData(ytData) : '';
    const recentVideos = ytData ? extractRecentVideos(ytData) : [];

    const updated = {
      ...FALLBACK_CHANNEL,
      name: ogTitle || FALLBACK_CHANNEL.name,
      description: ogDesc || FALLBACK_CHANNEL.description,
      avatarUrl: ogImage || FALLBACK_CHANNEL.avatarUrl,
      subscribersText: liveSubs || cached?.subscribersText || FALLBACK_CHANNEL.subscribersText,
      recentVideos: recentVideos.length > 0 ? recentVideos : cached?.recentVideos || [],
      source: 'live',
      lastFetchedAt: new Date(),
    };

    const saved = await ChannelCache.findOneAndUpdate(
      { handle: CHANNEL_HANDLE },
      { $set: updated },
      { upsert: true, new: true }
    ).lean();

    return saved;
  } catch (err) {
    if (cached) {
      return cached;
    }
    const savedFallback = await ChannelCache.findOneAndUpdate(
      { handle: CHANNEL_HANDLE },
      { $set: { ...FALLBACK_CHANNEL, lastFetchedAt: new Date() } },
      { upsert: true, new: true }
    ).lean();
    return savedFallback;
  }
}
