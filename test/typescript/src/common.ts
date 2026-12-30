// 每一行後面的 ✗ 是應該報的規則。沒有寫 ✗ 的，一個都不能報。

export const anyValue = (x: any) => typeof x; // ✗ @typescript-eslint/no-explicit-any
export const known = (x: unknown) => typeof x;

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- ✗ noInlineConfig
export const disabled = (x: any) => typeof x; // ✗ @typescript-eslint/no-explicit-any

// @ts-ignore ✗ @typescript-eslint/ban-ts-comment
export const ignored: number = "a";
// @ts-expect-error 先這樣就好 ✗ @typescript-eslint/ban-ts-comment
export const expected: number = "a";

const save = async (id: string) => {
  await Promise.resolve(id);
};
export async function floating() {
  save("a"); // ✗ @typescript-eslint/no-floating-promises
  await save("b");
  save("c").catch((error: unknown) => console.error(error));
  void save("d");
}

export function log(id: string) {
  console.log(id); // ✗ no-console
  console.error(id);
}
