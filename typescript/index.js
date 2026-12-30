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
  ...tseslint.configs.recommendedTypeChecked,
  {
    plugins: { "lint-rules": plugin },
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
      // 讓規則看得懂型別。檔案要在某一個 tsconfig 裡，不然會報錯
      parserOptions: { projectService: true },
    },
    rules: {
      "@typescript-eslint/ban-ts-comment": [
        "error",
        { "ts-expect-error": true },
      ],
      "no-console": ["error", { allow: ["error"] }],
      // 官方推薦的規則裡，只關掉這兩條。它們抓的不是錯：
      // 沒有 await 的 async 不會出錯；多寫的 as 也不會出錯，照它的建議拿掉，型別反而壞過
      "@typescript-eslint/require-await": "off",
      "@typescript-eslint/no-unnecessary-type-assertion": "off",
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
      // 測試裡的假資料常常沒有寫清楚型別。寫錯了測試就會失敗，不用再擋一次
      "@typescript-eslint/no-base-to-string": "off",
      "@typescript-eslint/no-unsafe-argument": "off",
      "@typescript-eslint/no-unsafe-assignment": "off",
      "@typescript-eslint/no-unsafe-call": "off",
      "@typescript-eslint/no-unsafe-member-access": "off",
      "@typescript-eslint/no-unsafe-return": "off",
      "@typescript-eslint/unbound-method": "off",
    },
  },
];
