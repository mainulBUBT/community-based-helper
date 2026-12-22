import { readdir, rm } from "node:fs/promises";
import path from "node:path";

// Next static export প্রতিটা পেজের পাশে ৪টা segment-prefetch .txt বানায়; AppLink prefetch বন্ধ রাখে,
// তাই ওগুলো মোছে ফেলা হয় — শুধু route-এর নিজের index.txt থাকে (Cloudflare-এর ২০,০০০ ফাইল সীমা বাঁচে)
async function prune(dir) {
  let removed = 0;
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) removed += await prune(full);
    else if (entry.name.startsWith("__next.") && entry.name.endsWith(".txt")) {
      await rm(full);
      removed++;
    }
  }
  return removed;
}

const removed = await prune("out");
console.log(`RSC segment files removed: ${removed}`);
