/** 在 Cloudflare（Workers 和 D1）跑的後端，再加上這些。要先用 index.js 和 backend.js */
export default [
  {
    rules: {
      "lint-rules/sql-like": "error",
      "lint-rules/time-on-load": "error",
    },
  },
];
