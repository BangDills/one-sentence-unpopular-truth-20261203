// Picks the sharpest of a few hand-written one-liners and writes it to entry.txt.
// Run: MAKEFUN_OUTPUT_DIR=out node main.ts (Node 22+ strips the types itself).

import { mkdir, writeFile } from "node:fs/promises";
import process from "node:process";

type Candidate = { line: string; note: string };

const candidates: Candidate[] = [
  {
    line: "Most people don't want the truth; they want a second opinion that agrees with the one they already have.",
    note: "truth as comfort, direct",
  },
  {
    line: "Nobody is too busy to reply; they just ranked your message below whatever they were already doing.",
    note: "busy as an excuse",
  },
  {
    line: "Being reliable mostly earns you more work, and the reward for never complaining is being taken for granted.",
    note: "workplace resentment",
  },
  {
    line: "You will forget almost everyone you have met, and almost everyone will forget you, so quit performing for strangers.",
    note: "online audience",
  },
  {
    line: "Most online outrage is theatre; the loudest defenders of kindness tend to be the cruelest people offline.",
    note: "internet hypocrisy",
  },
  {
    line: "People ask for advice only after they have already chosen, and they resent you for the answer they did not want.",
    note: "advice theatre",
  },
];

const cliches = [
  "hard work",
  "too busy",
  "at the end of the day",
  "follow your passion",
  "be yourself",
  "live laugh love",
  "everything happens for a reason",
];

function score({ line }: Candidate): number {
  const words = line.split(/\s+/);
  const len = line.length;
  const clean = (w: string) => w.replace(/[^a-z']/gi, "").toLowerCase();
  let s = 0;

  // A one-liner reads best just past a hundred characters.
  s -= Math.abs(len - 108) / 5;
  if (len < 90 || len > 150) s -= 8;

  // Generic openers waste the only hook a single sentence gets.
  if (/^(most|many|people|everyone|nobody)\b/i.test(line)) s -= 3;

  // Familiar phrasing is the fastest way to sound like everyone else.
  for (const c of cliches) if (line.toLowerCase().includes(c)) s -= 18;

  // Long words slow the punchline down.
  s -= words.filter((w) => clean(w).length >= 9).length * 2.5;

  const last = clean(words[words.length - 1]);
  if (last.length <= 6) s += 4; // short landing
  if (["want", "need", "life", "world", "everything", "something"].includes(last)) s -= 3; // soft fade-out
  if (/\b(you|your|nobody|everyone)\b/i.test(line)) s += 5; // speaks to the reader
  if (/\b(but|just|only|never|actually)\b/i.test(line)) s += 3; // turn or sting
  if (/\b(most|often|usually)\b/i.test(line)) s -= 2; // hedged claims feel cheap
  if ((line.match(/,/g) || []).length > 1) s -= 2; // too many clauses

  return s;
}

const ranked = candidates
  .map((c) => ({ ...c, score: score(c) }))
  .sort((a, b) => b.score - a.score || a.line.length - b.line.length);

const winner = ranked[0];

const dir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
await mkdir(dir, { recursive: true });
await writeFile(`${dir}/entry.txt`, `${winner.line}\n`, "utf8");

console.log(winner.line);
console.log(`chars: ${winner.line.length}`);
console.log(`score: ${winner.score.toFixed(2)} (${winner.note})`);
