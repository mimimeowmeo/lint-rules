import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { test } from "node:test";
import { ESLint } from "eslint";

// test/typescript 是一個小專案。每一行後面用 ✗ 寫好應該報哪幾條，跟真的跑出來的比對，
// 少報一條、多報一條都算錯。
const cwd = join(import.meta.dirname, "typescript");
const results = await new ESLint({ cwd }).lintFiles(["src"]);

const expected = (file) =>
  readFileSync(file, "utf8")
    .split("\n")
    .flatMap((line, i) => {
      const rules = [...line.matchAll(/✗ ([\w@/-]+)/g)].map((m) => m[1]);
      return rules.map((rule) => `${i + 1} ${rule}`);
    });
const actual = (messages) =>
  messages.map((m) => {
    const rule =
      m.ruleId ?? (/noInlineConfig/.test(m.message) ? "noInlineConfig" : null);
    return `${m.line} ${rule ?? m.message}`;
  });

for (const { filePath, messages } of results)
  test(relative(cwd, filePath), () => {
    assert.deepEqual(actual(messages).sort(), expected(filePath).sort());
  });

test("只檢查程式，不檢查 .json", () => {
  for (const { filePath } of results) assert.match(filePath, /\.(js|tsx?)$/);
});

test("每一條自己寫的規則都有試過", async () => {
  const { default: plugin } = await import("../typescript/rules.js");
  const tried = results.flatMap((r) => expected(r.filePath)).join("\n");
  for (const name of Object.keys(plugin.rules))
    assert.match(tried, new RegExp(` lint-rules/${name}\\b`));
});
