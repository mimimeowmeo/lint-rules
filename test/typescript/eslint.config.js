// 跟 README 教的寫法一樣，這樣測到的就是專案真的會用到的樣子
import { defineConfig } from "eslint/config";
import common, { TESTS } from "lint-rules";
import backend from "lint-rules/backend";
import cloudflare from "lint-rules/cloudflare";
import frontend from "lint-rules/frontend";

export default defineConfig([
  common,
  { files: ["src/**/*.tsx"], extends: [frontend] },
  {
    files: ["src/worker/**/*.ts"],
    ignores: TESTS,
    extends: [backend, cloudflare],
  },
]);
