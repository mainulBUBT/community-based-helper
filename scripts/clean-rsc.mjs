import { readdir, rm, unlink } from "node:fs/promises";
import path from "node:path";

const OUT = path.join(process.cwd(), "out");
const UNUSED_DIRS = ["remotion"];

function isRscFile(name) {
  return name === "index.txt" || (name.startsWith("__next.") && name.endsWith(".txt"));
}

async function main() {
  for (const dir of UNUSED_DIRS) {
    await rm(path.join(OUT, dir), { recursive: true, force: true });
  }

  const entries = await readdir(OUT, { recursive: true, withFileTypes: true }).catch(() => null);
  if (!entries) {
    console.log("RSC cleanup: out/ not found, skipping");
    return;
  }

  let removed = 0;
  let remaining = 0;
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    if (isRscFile(entry.name)) {
      await unlink(path.join(entry.parentPath, entry.name));
      removed++;
    } else {
      remaining++;
    }
  }

  console.log(`RSC cleanup: removed ${removed} files (${remaining} files remaining in out/)`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
