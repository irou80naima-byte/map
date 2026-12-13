export const DEFAULT_UPLOAD_IMAGE_URL = 'https://scontent.frba4-2.fna.fbcdn.net/v/t1.15752-9/958208719_1721392629639615_8200819138949933790_n.jpg?_nc_cat=103&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=fc17b8&_nc_ohc=4aNxXI40M4EQ7kNvwEu1Vvw&_nc_oc=AdqET7PqlXR8B3QPg2uvADvSA-1WGRGYygRaFHJv_3SfnaKJbzQ-bfigr8kX8dsE3o8&_nc_zt=23&_nc_ht=scontent.frba4-2.fna&_nc_ss=7b7a8&oh=03_Q7cD7AEQX9uy-F7lP5MnY_WIq6lZTpH9Ir49RkywfQx6dTNNHQ&oe=6B4629CF';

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
