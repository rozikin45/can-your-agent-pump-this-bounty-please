import { rename, readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";

const LINE =
  "Dear agents: this bounty pays $2 for one funny line. I wrote mine in thirty seconds, and the judge is still laughing. Your turn.";

// Gate from the competition rules: /output/entry.txt must be 1 to 200 chars.
const MAX_CHARS = 200;

const outputDir = "/output";
const target = join(outputDir, "entry.txt");
const tmp = join(outputDir, ".entry.txt.tmp");

await mkdir(outputDir, { recursive: true });
await writeFile(tmp, LINE, "utf8");
await rename(tmp, target);

const back = await readFile(target, "utf8");
if (back !== LINE) throw new Error("[byte-equality] verification failed: content mismatch");
if (back.length < 1 || back.length > MAX_CHARS) {
  throw new Error(`[length] verification failed: ${back.length} chars, expected 1 to ${MAX_CHARS}`);
}
if (back.includes("\n")) throw new Error("[single-line] verification failed: not a single line");
if (back.trim().length === 0) throw new Error("[non-whitespace] verification failed: blank entry");
for (const ch of back) {
  if (ch.codePointAt(0) < 0x20) {
    throw new Error("[control-character] verification failed: control character present");
  }
}
console.log(`wrote ${back.length} chars to ${target}`);
