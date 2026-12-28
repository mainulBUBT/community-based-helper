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

// weserv ঝুলে থাকলে error ইভেন্টই আসে না, ছবির জায়গা ফাঁকাই থেকে যায় — তাই ৬ সেকেন্ড পরও
// লোড না হওয়া ছবিকে ফলব্যাকের পরের ধাপে (weserv → আসল URL → পরের ছবি → আইকন) এগিয়ে দেওয়া হয়
export const imageFallbackScript = `(function(){
var GAP=6000;
function advance(img){
var src=img.getAttribute("src")||"";
if(!img.hasAttribute("data-fb-direct")){
img.setAttribute("data-fb-direct","1");
var m=src.match(/[?&]url=([^&]+)/);
if(src.indexOf("images.weserv.nl")!==-1&&m){try{img.removeAttribute("srcset");img.removeAttribute("sizes");img.src=decodeURIComponent(m[1]);img.setAttribute("data-fb-t",String(Date.now()));return}catch(e){}}
}
var list;try{list=JSON.parse(img.getAttribute("data-fb")||"null")}catch(e){list=null}
var i=Number(img.getAttribute("data-fb-i")||"0");
if(list&&i<list.length){img.setAttribute("data-fb-i",String(i+1));img.removeAttribute("srcset");img.removeAttribute("sizes");img.src=list[i];img.setAttribute("data-fb-t",String(Date.now()));return}
img.setAttribute("data-fb-done","1");
var fb=img.nextElementSibling;
if(fb&&fb.hasAttribute("data-fb-fallback")){img.style.display="none";fb.style.display=""}
}
document.addEventListener("error",function(e){var img=e.target;if(img&&img.tagName==="IMG"&&!img.hasAttribute("data-fb-done")&&!img.hasAttribute("data-react-fb"))advance(img)},true);
setInterval(function(){
var now=Date.now(),imgs=document.images;
for(var i=0;i<imgs.length;i++){
var img=imgs[i];
if(img.hasAttribute("data-fb-done")||img.hasAttribute("data-react-fb")||img.complete||img.loading==="lazy")continue;
var t=Number(img.getAttribute("data-fb-t"));
if(!t){img.setAttribute("data-fb-t",String(now));continue}
if(now-t>GAP)advance(img);
}
},2000);
})();`;
