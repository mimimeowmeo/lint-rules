import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import plugin from "./rules.js";

export { ban, NOW, text } from "./rules.js";

/** 測試檔。專案要讓測試不受某一條限制時，可以拿去用 */
export const TESTS = [
  "**/*.{test,spec}.{js,jsx,mjs,cjs,ts,tsx,mts,cts}",
  "**/{test,tests,__tests__}/**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}",
];

/** 每個檔案都要的規則 */
export default [
  // 不能用註解關掉規則。真的要例外，寫在專案的 eslint.config.js，使用者在 PR 才看得到
  { linterOptions: { noInlineConfig: true } },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    plugins: { "lint-rules": plugin },
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
      // 讓規則看得懂型別。檔案要在某一個 tsconfig 裡，不然會報錯
      parserOptions: { projectService: true },
    },
    rules: {
      "@typescript-eslint/no-floating-promises": "error",
      // 傳給元件的 async 函式不擋，例如 onClick。React 不會用到它的結果
      "@typescript-eslint/no-misused-promises": [
        "error",
        { checksVoidReturn: { attributes: false } },
      ],
      "@typescript-eslint/await-thenable": "error",
      // 官方預設放過 null 和 undefined，畫面就會印出這兩個字
      "@typescript-eslint/restrict-template-expressions": [
        "error",
        { allowNullish: false },
      ],
      "@typescript-eslint/restrict-plus-operands": [
        "error",
        { allowNullish: false },
      ],
      "@typescript-eslint/no-base-to-string": "error",
      "no-eval": "error",
      "@typescript-eslint/no-implied-eval": "error",
      "@typescript-eslint/ban-ts-comment": [
        "error",
        { "ts-expect-error": true },
      ],
      "no-console": ["error", { allow: ["error"] }],
    },
  },
  {
    // JavaScript 沒有型別可以看
    files: ["**/*.{js,jsx,mjs,cjs}"],
    ...tseslint.configs.disableTypeChecked,
  },
  {
    // 在終端機跑的指令，本來就要印東西
    files: ["**/scripts/**", "**/.claude/hooks/**"],
    rules: { "no-console": "off" },
  },
  {
    files: TESTS,
    rules: {
      "lint-rules/skipped-test": "error",
      // 測試常把假的請求內容變成文字來比對，不會給人看
      "@typescript-eslint/no-base-to-string": "off",
    },
  },
];
