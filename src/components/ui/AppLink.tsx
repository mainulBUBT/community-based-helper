import NextLink from "next/link";
import type { ComponentProps } from "react";

// static export-এ prefetch করলে Next পেজের পাশে থাকা segment .txt ফাইল খোঁজে; সেগুলো build শেষে মোছা হয়
// (Cloudflare-এর ২০,০০০ ফাইল সীমা বাঁচাতে), তাই সব লিংকে prefetch বন্ধ — ক্লিক করলে index.txt দিয়ে পেজ বদলায়
export default function AppLink({ prefetch, ...props }: ComponentProps<typeof NextLink>) {
  return <NextLink prefetch={prefetch ?? false} {...props} />;
}
