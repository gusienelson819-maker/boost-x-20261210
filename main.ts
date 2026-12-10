import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const raw = readFileSync(join(root, "POSTS.json"), "utf8");
const data = JSON.parse(raw) as { posts?: unknown };

if (!Array.isArray(data.posts)) {
  throw new Error("POSTS.json must hold a posts array");
}

const posts = data.posts.filter(
  (p): p is string =>
    typeof p === "string" && /^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(p),
);

if (posts.length !== data.posts.length || posts.length === 0 || posts.length > 4) {
  throw new Error("POSTS.json must name 1 to 4 X post addresses");
}

const handles = new Set(posts.map((p) => new URL(p).pathname.split("/")[1]));
if (handles.size !== 1 || new Set(posts).size !== posts.length) {
  throw new Error("All posts must be distinct and from one X account");
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), JSON.stringify({ posts }, null, 2) + "\n");
console.log(`Wrote ${posts.length} post addresses`);
