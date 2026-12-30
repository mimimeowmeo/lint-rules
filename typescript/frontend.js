import reactHooks from "eslint-plugin-react-hooks";

const { plugins, rules } = reactHooks.configs.flat.recommended;

/** 前端再加上這些。要先用 index.js */
export default [
  {
    plugins,
    rules: {
      // 官方有幾條只是警告。警告記不進「舊問題」的清單，所以全部當成錯誤
      ...Object.fromEntries(Object.keys(rules).map((name) => [name, "error"])),
      "lint-rules/raw-html": "error",
      "lint-rules/enter-while-typing": "error",
      "lint-rules/web-secret": "error",
    },
  },
];
