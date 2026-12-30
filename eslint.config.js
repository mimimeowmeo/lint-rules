import { defineConfig, globalIgnores } from "eslint/config";
import common from "lint-rules";

// test/typescript 裡面的程式是故意寫壞的
export default defineConfig([globalIgnores(["test/typescript"]), common]);
