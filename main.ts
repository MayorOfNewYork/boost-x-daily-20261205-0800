// Boost X entry (Node 22, standard library only): validate POSTS.json, then copy it
// from the repository root to the output directory and exit 0. The entry is the posts
// themselves: 4 posts on X from @Crawvo, each quoting a different post by @makefunai,
// with make.fun or @makefunai and the entry's play code in each post's own words.
// The house reads POSTS.json from the repository and the posts' reposts, quotes and
// likes from X; nothing this program writes is scored.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in
// for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const POST_URL = /^https:\/\/x\.com\/Crawvo\/status\/\d+$/;

const postsPath = join(BOT_DIR, 'POSTS.json');
let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(postsPath, 'utf8'));
} catch (err) {
  console.error(`POSTS.json could not be read or parsed at ${postsPath}: ${(err as Error).message}`);
  process.exit(1);
}

if (typeof parsed !== 'object' || parsed === null || !('posts' in parsed)) {
  console.error('POSTS.json must be an object with a "posts" array.');
  process.exit(1);
}

const posts = (parsed as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length !== 4) {
  console.error(
    `POSTS.json "posts" must be an array of exactly 4 post addresses (got ${Array.isArray(posts) ? posts.length : 'not an array'}).`,
  );
  process.exit(1);
}

const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== 'string' || !POST_URL.test(post)) {
    console.error(
      `Invalid post address in POSTS.json: ${JSON.stringify(post)} (expected https://x.com/Crawvo/status/<digits>).`,
    );
    process.exit(1);
  }
  if (seen.has(post)) {
    console.error(`Duplicate post address in POSTS.json: ${post}`);
    process.exit(1);
  }
  seen.add(post);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(postsPath, join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  console.error(`POSTS.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

console.log(`POSTS.json validated (${posts.length} posts) and copied to ${join(OUTPUT_DIR, 'POSTS.json')}.`);
