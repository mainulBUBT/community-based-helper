// দোকানের বাইরের ছবি সরাসরি দোকানের CDN থেকে এলে অনেক সময় পুরো মাপের PNG/JPG নামে।
// static export-এ Next-এর image optimizer নেই, তাই ছোট মাপের WebP-তে আনতে weserv ব্যবহার করি;
// কোনো কারণে সেটা না খুললে কম্পোনেন্টগুলো আসল URL-এ ফিরে যায়।
const RESIZER = "https://images.weserv.nl/";

export function isRemoteImage(src: string | null | undefined): src is string {
  return Boolean(src && /^https?:\/\//i.test(src) && !/\.svg(?:[?#]|$)/i.test(src));
}

export function optimizedImage(src: string, width: number): string {
  if (!isRemoteImage(src)) return src;
  return `${RESIZER}?url=${encodeURIComponent(src)}&w=${width}&output=webp&q=72`;
}

export function optimizedSrcSet(src: string, widths: readonly number[]): string | undefined {
  if (!isRemoteImage(src)) return undefined;
  return widths.map((width) => `${optimizedImage(src, width)} ${width}w`).join(", ");
}

export interface ResponsiveImage {
  src: string;
  srcset?: string;
  sizes?: string;
  fallback?: string;
}

// প্রথম ছবি weserv দিয়ে ছোট করে; ভাঙলে আসল URL (স্ক্রিপ্ট weserv লিংক থেকেই বের করে), তারপর পরের ছবি — সব ভাঙলে নিচের আইকন।
// পেলোড হালকা রাখতে ফলব্যাক ধাপে শুধু আসল URL রাখি, আলাদা করে srcset নয়
export function responsiveImage(
  images: string[] | undefined,
  width: number,
  widths: readonly number[],
  sizes: string,
): ResponsiveImage | null {
  const [first, ...rest] = images ?? [];
  if (!first) return null;
  const primary = isRemoteImage(first)
    ? { src: optimizedImage(first, width), srcset: optimizedSrcSet(first, widths), sizes }
    : { src: first, srcset: undefined, sizes: undefined };
  return { ...primary, fallback: rest.length ? JSON.stringify(rest) : undefined };
}

export const imageFallbackScript = `(function(){document.addEventListener("error",function(event){var img=event.target;if(!img||img.tagName!=="IMG")return;if(!img.hasAttribute("data-fb-direct")){var src=img.getAttribute("src")||"";var m=src.match(/[?&]url=([^&]+)/);if(src.indexOf("images.weserv.nl")!==-1&&m){try{img.setAttribute("data-fb-direct","1");img.removeAttribute("srcset");img.removeAttribute("sizes");img.setAttribute("src",decodeURIComponent(m[1]));return}catch(e){}}}var raw=img.getAttribute("data-fb");if(raw){var steps;try{steps=JSON.parse(raw)}catch(e){steps=null}var index=Number(img.getAttribute("data-fb-i")||"0");if(steps&&index<steps.length){img.setAttribute("data-fb-i",String(index+1));img.removeAttribute("srcset");img.removeAttribute("sizes");img.setAttribute("src",steps[index]);return}}var fallback=img.nextElementSibling;if(fallback&&fallback.hasAttribute("data-fb-fallback")){img.style.display="none";fallback.style.display=""}},true)})();`;
