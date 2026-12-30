import { describe, it, test } from "node:test";

void it.only("a", () => {}); // ✗ lint-rules/skipped-test
void it.skip("b", () => {}); // ✗ lint-rules/skipped-test
void describe.skip("c", () => {}); // ✗ lint-rules/skipped-test
void it.todo("d"); // ✗ lint-rules/skipped-test
void it("e", { skip: true }, () => {}); // ✗ lint-rules/skipped-test
void describe("g", { concurrency: true }, () => {
  void it("h", (t) => t.skip()); // ✗ lint-rules/skipped-test
});
const page = { skip: false, data: JSON.parse("{}") };
page.skip = page.data.skip;
void test("f", () => {
  // 測試不用管後端的規則，所以這裡可以直接拼
  return Promise.resolve(`SELECT * FROM members WHERE id = '${process.pid}'`);
});
