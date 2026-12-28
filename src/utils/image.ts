// দোকানের বাইরের ছবি সরাসরি দোকানের CDN থেকে এলে অনেক সময় পুরো মাপের PNG/JPG নামে।
// static export-এ Next-এর image optimizer নেই, তাই ছোট মাপের WebP-তে আনতে weserv ব্যবহার করি;
// কোনো কারণে সেটা না খুললে কম্পোনেন্টগুলো আসল URL-এ ফিরে যায়।
const RESIZER = "https://images.weserv.nl/";
const BROKEN_HOSTS = /(?:^|\.)(?:eggyolk\.chaldal\.com|i\.chaldn\.com)$/i;
const DIRECT_ONLY_HOSTS = /(?:^|\.)images\.othoba\.com$/i;

function hostnameOf(src: string): string {
  try {
    return new URL(src).hostname;
  } catch {
    return "";
  }
}

function isBrokenHost(src: string): boolean {
  return BROKEN_HOSTS.test(hostnameOf(src));
}

export function isDirectOnlyHost(src: string): boolean {
  return DIRECT_ONLY_HOSTS.test(hostnameOf(src));
}

// ডুপ্লিকেট ছবি বাদ দেয়; আর কাজ করছে না এমন হোস্টের ছবি (যেমন chaldal/chaldn) অন্য ছবি থাকলে বাদ রাখে
export function cleanProductImages(images: string[] | undefined): string[] {
  const unique = [...new Set((images ?? []).filter(Boolean))];
  const healthy = unique.filter((src) => !isBrokenHost(src));
  return healthy.length ? healthy : unique;
}

export function isRemoteImage(src: string | null | undefined): src is string {
  return Boolean(src && /^https?:\/\//i.test(src) && !/\.svg(?:[?#]|$)/i.test(src));
}

export function optimizedImage(src: string, width: number): string {
  if (!isRemoteImage(src) || isDirectOnlyHost(src)) return src;
  return `${RESIZER}?url=${encodeURIComponent(src)}&w=${width}&output=webp&q=72`;
}

export function optimizedSrcSet(src: string, widths: readonly number[]): string | undefined {
  if (!isRemoteImage(src) || isDirectOnlyHost(src)) return undefined;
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
  const [first, ...rest] = cleanProductImages(images);
  if (!first) return null;
  const primary = isRemoteImage(first) && !isDirectOnlyHost(first)
    ? { src: optimizedImage(first, width), srcset: optimizedSrcSet(first, widths), sizes }
    : { src: first, srcset: undefined, sizes: undefined };
  return { ...primary, fallback: rest.length ? JSON.stringify(rest) : undefined };
}

export const imageFallbackScript = `(function(){function advance(img){if(!img||img.hasAttribute("data-fb-done"))return;if(!img.hasAttribute("data-fb-direct")){var src=img.getAttribute("src")||"";var m=src.match(/[?&]url=([^&]+)/);if(src.indexOf("images.weserv.nl")!==-1&&m){try{img.setAttribute("data-fb-direct","1");img.removeAttribute("srcset");img.removeAttribute("sizes");img.setAttribute("src",decodeURIComponent(m[1]));return}catch(e){}}}var raw=img.getAttribute("data-fb");if(raw){var steps;try{steps=JSON.parse(raw)}catch(e){steps=null}var index=Number(img.getAttribute("data-fb-i")||"0");if(steps&&index<steps.length){img.setAttribute("data-fb-i",String(index+1));img.removeAttribute("srcset");img.removeAttribute("sizes");img.setAttribute("src",steps[index]);return}}img.setAttribute("data-fb-done","1");var fallback=img.nextElementSibling;if(fallback&&fallback.hasAttribute("data-fb-fallback")){img.style.display="none";fallback.style.display=""}}document.addEventListener("error",function(event){var img=event.target;if(!img||img.tagName!=="IMG"||img.hasAttribute("data-react-fb"))return;advance(img)},true);var checks=0;var timer=setInterval(function(){checks+=1;var imgs=document.querySelectorAll('img[src*="images.weserv.nl"]:not([data-fb-direct]):not([data-fb-done]):not([data-react-fb])');for(var i=0;i<imgs.length;i++){var el=imgs[i];if(!el.complete&&el.loading!=="lazy")advance(el)}if(checks>=2)clearInterval(timer)},6000)})();`;
