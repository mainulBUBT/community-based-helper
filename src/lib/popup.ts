export const POPUP_SEEN_KEY = "popup-seen";

export const normalizePath = (path: string) => path.replace(/\/+$/, "") || "/";

// পপআপের ছবি HTML-এ থাকলেও যারা আগে দেখেছেন বা পপআপের গন্তব্য পাতায় আছেন, তাদের প্রথম পেইন্টের আগেই লুকিয়ে ফেলি
export function popupInitScript(image: string, link: string | null | undefined) {
  const path = `(location.pathname.replace(/\\/+$/,"")||"/")`;
  const checks = [`sessionStorage.getItem(${JSON.stringify(POPUP_SEEN_KEY)})===${JSON.stringify(image)}`];
  if (link?.startsWith("/")) {
    const href = normalizePath(link);
    checks.push(`${path}===${JSON.stringify(href)}`);
    checks.push(`${path}===${JSON.stringify(href === "/" ? "/en" : `/en${href}`)}`);
  }
  return `try{if(${checks.join("||")})document.documentElement.dataset.popupSkip="1"}catch(e){}`;
}
