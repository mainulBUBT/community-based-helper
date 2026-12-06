// বিক্রেতার ফর্মে দেওয়া কোড থাকলে দোকানের লিংকে যোগ হয়; না থাকলে লিংক হুবহু অপরিবর্তিত।
// `ref=abc123` লিখলে ওই নামের প্যারামিটার বসে, শুধু `abc123` লিখলে `ref` ধরে নেওয়া হয়।
const DEFAULT_PARAM = "ref";

export function withAffiliate(url: string | null, code: string | null | undefined): string | null {
  const raw = code?.trim();
  if (!url || !raw) return url;
  const at = raw.indexOf("=");
  const param = at > 0 ? raw.slice(0, at).trim().toLowerCase() : DEFAULT_PARAM;
  const value = at > 0 ? raw.slice(at + 1).trim() : raw;
  if (!value || !/^[a-z][a-z0-9_]{0,15}$/.test(param)) return url;
  try {
    const target = new URL(url);
    target.searchParams.set(param, value);
    return target.toString();
  } catch {
    return url;
  }
}
