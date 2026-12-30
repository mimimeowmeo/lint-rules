/** 後端再加上這些。要先用 index.js */
export default [
  {
    rules: {
      // 沒等的事失敗了沒有人知道，所以不能用 void 帶過
      "@typescript-eslint/no-floating-promises": [
        "error",
        { ignoreVoid: false },
      ],
      "lint-rules/sql-value": "error",
    },
  },
];
