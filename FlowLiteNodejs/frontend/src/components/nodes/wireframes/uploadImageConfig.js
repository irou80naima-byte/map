export const DEFAULT_UPLOAD_IMAGE_URL = 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=900&q=80';

export function getUploadImageUrl(data = {}) {
  const candidates = [data.url, data.label];
  for (const value of candidates) {
    if (typeof value !== 'string' || !value.trim()) continue;
    try {
      const parsed = new URL(value.trim());
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
    } catch {
      // Ignore non-URL labels and let the editor show its empty/error state.
    }
  }
  return '';
}

export function getUploadImageFitHeight(width, naturalWidth, naturalHeight) {
  const safeWidth = Number(width) || 0;
  const safeNaturalWidth = Number(naturalWidth) || 0;
  const safeNaturalHeight = Number(naturalHeight) || 0;
  if (!safeWidth || !safeNaturalWidth || !safeNaturalHeight) return 0;
  return Math.round(safeWidth / (safeNaturalWidth / safeNaturalHeight));
}

export const UPLOAD_IMAGE_CARD_OPTIONS = [
  { key: 'title', label: 'Title', type: 'text', placeholder: 'Sienna Brooks' },
  { key: 'status', label: 'Status', type: 'text', placeholder: 'Connecting' },
  { key: 'handle', label: 'User handle', type: 'text', placeholder: '@sienna32' },
  { key: 'timeLabel', label: 'Time label', type: 'text', placeholder: '12m ago' },
  { key: 'buttonLabel', label: 'Button label', type: 'text', placeholder: 'Add member' },
];
