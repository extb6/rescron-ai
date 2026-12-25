import QRCode from "qrcode";

const cache = new Map<string, string>();
const MAX_CACHE = 200;

/**
 * Generates a PNG data URL QR code for a wallet address (or any text).
 * Results are memoised per value so the image is regenerated whenever the
 * address changes and reused while it stays the same.
 */
export async function qrDataUrl(value: string): Promise<string> {
  const text = value.trim();
  if (!text) return "";
  const cached = cache.get(text);
  if (cached) return cached;
  try {
    const url = await QRCode.toDataURL(text, {
      errorCorrectionLevel: "M",
      margin: 1,
      width: 320,
      color: { dark: "#000000", light: "#ffffff" },
    });
    if (cache.size >= MAX_CACHE) cache.clear();
    cache.set(text, url);
    return url;
  } catch {
    return "";
  }
}
