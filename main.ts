// Entry program for the Boost X daily round that opened 2026-12-14
// (boost-x-daily-20261213-2000).
//
// Scoring looks at the public quote posts named in POSTS.json, so
// this script simply delivers that declaration to the grader. Before
// copying it over, the list is sanity-checked: between one and four
// entries, every entry a well-formed x.com status link, and no link
// repeated. Anything else throws immediately rather than earning a
// refusal later. The copy is byte-for-byte and nothing here touches
// the network, the clock, or randomness, so repeated runs produce
// exactly the same output.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const ENTRY_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const GRADED_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const DECLARATION = 'POSTS.json';
const MIN_POSTS = 1;
const MAX_POSTS = 4;
const STATUS_LINK = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;

function loadDeclaredPosts(): string[] {
  const text = readFileSync(join(ENTRY_DIR, DECLARATION), 'utf8');
  const parsed: unknown = JSON.parse(text);
  if (typeof parsed !== 'object' || parsed === null || !('posts' in parsed)) {
    throw new Error(`${DECLARATION} should hold an object with a posts list`);
  }
  const { posts } = parsed as { posts: unknown };
  if (!Array.isArray(posts) || posts.some((item) => typeof item !== 'string')) {
    throw new Error('posts should be a list of URL strings');
  }
  return posts as string[];
}

function assertSubmittable(posts: string[]): void {
  if (posts.length < MIN_POSTS || posts.length > MAX_POSTS) {
    throw new Error(`need ${MIN_POSTS}-${MAX_POSTS} posts, found ${posts.length}`);
  }
  for (const link of posts) {
    if (!STATUS_LINK.test(link)) {
      throw new Error(`not an X status link: ${link}`);
    }
  }
  if (new Set(posts).size !== posts.length) {
    throw new Error('the same post link appears twice');
  }
}

function gradedDestination(): string {
  // Where the grader expects the declaration to land.
  return join(GRADED_DIR, DECLARATION);
}

function publishDeclaration(): void {
  const posts = loadDeclaredPosts();
  assertSubmittable(posts);
  mkdirSync(GRADED_DIR, { recursive: true });
  copyFileSync(join(ENTRY_DIR, DECLARATION), gradedDestination());
  console.log(`published ${posts.length} post(s) to ${gradedDestination()}`);
}

publishDeclaration();
