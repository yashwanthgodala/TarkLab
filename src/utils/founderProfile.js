export const FOUNDER_STORAGE_KEY = 'tarklab_founder';

export const BUSINESS_OPTIONS = [
  {
    id: 'clothing',
    label: 'D2C Clothing',
    shortLabel: 'Clothing',
    tagline: 'Launch drops & scale orders',
    nouns: {
      brand: 'clothing brand',
      product: 'drop',
      customer: 'shopper',
      workspace: 'studio',
      metric: 'orders',
    },
  },
  {
    id: 'kitchen',
    label: 'Cloud Kitchen',
    shortLabel: 'Kitchen',
    tagline: 'Speed up tickets & recipes',
    nouns: {
      brand: 'cloud kitchen',
      product: 'menu',
      customer: 'diner',
      workspace: 'kitchen',
      metric: 'tickets',
    },
  },
  {
    id: 'saas',
    label: 'Tech SaaS',
    shortLabel: 'SaaS',
    tagline: 'Ship features & cut latency',
    nouns: {
      brand: 'SaaS app',
      product: 'feature',
      customer: 'user',
      workspace: 'desk',
      metric: 'requests',
    },
  },
];

export const SKIN_TONES = [
  '#f5cfa0',
  '#e0ac69',
  '#c68642',
  '#8d5524',
  '#5c3820',
];

export const HAIR_STYLES = [
  { id: 'short', label: 'Short' },
  { id: 'fade', label: 'Fade' },
  { id: 'curly', label: 'Curly' },
  { id: 'bun', label: 'Bun' },
];

export const OUTFIT_COLORS = [
  { id: '#38bdf8', label: 'Sky' },
  { id: '#34d399', label: 'Emerald' },
  { id: '#f59e0b', label: 'Amber' },
  { id: '#94a3b8', label: 'Slate' },
  { id: '#fb7185', label: 'Coral' },
];

export const ACCESSORIES = [
  { id: 'none', label: 'None' },
  { id: 'glasses', label: 'Glasses' },
  { id: 'headset', label: 'Headset' },
  { id: 'cap', label: 'Cap' },
];

export const DEFAULT_FOUNDER = {
  theme: 'founder',
  name: 'Founder',
  business: 'saas',
  avatar: {
    skinTone: '#e0ac69',
    hair: 'short',
    outfitColor: '#38bdf8',
    accessory: 'glasses',
  },
};

export function getBusinessMeta(businessId) {
  return (
    BUSINESS_OPTIONS.find((item) => item.id === businessId) ||
    BUSINESS_OPTIONS[2]
  );
}

export function loadFounderProfile() {
  try {
    const raw = localStorage.getItem(FOUNDER_STORAGE_KEY);
    if (!raw) return DEFAULT_FOUNDER;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return DEFAULT_FOUNDER;

    const validBusiness = BUSINESS_OPTIONS.some(
      (item) => item.id === parsed.business
    )
      ? parsed.business
      : DEFAULT_FOUNDER.business;

    const avatar =
      parsed.avatar && typeof parsed.avatar === 'object' ? parsed.avatar : {};

    return {
      theme: 'founder',
      name:
        typeof parsed.name === 'string' && parsed.name.trim()
          ? parsed.name.trim().slice(0, 24)
          : DEFAULT_FOUNDER.name,
      business: validBusiness,
      avatar: {
        skinTone: SKIN_TONES.includes(avatar.skinTone)
          ? avatar.skinTone
          : DEFAULT_FOUNDER.avatar.skinTone,
        hair: HAIR_STYLES.some((h) => h.id === avatar.hair)
          ? avatar.hair
          : DEFAULT_FOUNDER.avatar.hair,
        outfitColor: OUTFIT_COLORS.some((o) => o.id === avatar.outfitColor)
          ? avatar.outfitColor
          : DEFAULT_FOUNDER.avatar.outfitColor,
        accessory: ACCESSORIES.some((a) => a.id === avatar.accessory)
          ? avatar.accessory
          : DEFAULT_FOUNDER.avatar.accessory,
      },
    };
  } catch {
    return DEFAULT_FOUNDER;
  }
}

export function saveFounderProfile(profile) {
  try {
    localStorage.setItem(FOUNDER_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

export function randomizeFounderAvatar() {
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  return {
    skinTone: pick(SKIN_TONES),
    hair: pick(HAIR_STYLES).id,
    outfitColor: pick(OUTFIT_COLORS).id,
    accessory: pick(ACCESSORIES).id,
  };
}

export function formatStory(text, founder) {
  if (!text) return '';
  const profile = founder || DEFAULT_FOUNDER;
  const meta = getBusinessMeta(profile.business);
  const name = profile.name?.trim() || 'Founder';

  return String(text)
    .replaceAll('{{name}}', name)
    .replaceAll('{{brand}}', meta.nouns.brand)
    .replaceAll('{{product}}', meta.nouns.product)
    .replaceAll('{{customer}}', meta.nouns.customer)
    .replaceAll('{{workspace}}', meta.nouns.workspace)
    .replaceAll('{{metric}}', meta.nouns.metric);
}
