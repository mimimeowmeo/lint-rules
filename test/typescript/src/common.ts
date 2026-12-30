// 每一行後面的 ✗ 是應該報的規則。沒有寫 ✗ 的，一個都不能報。

export const anyValue = (x: any) => typeof x; // ✗ @typescript-eslint/no-explicit-any
export const known = (x: unknown) => typeof x;

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- ✗ noInlineConfig
export const disabled = (x: any) => typeof x; // ✗ @typescript-eslint/no-explicit-any

// @ts-ignore ✗ @typescript-eslint/ban-ts-comment
export const ignored: number = "a";
// @ts-expect-error 先這樣就好 ✗ @typescript-eslint/ban-ts-comment
export const expected: number = "a";

export const noAwait = async () => 1;
export const extraAs = "a" as string;
const save = async (id: string) => {
  await Promise.resolve(id);
};
export async function floating() {
  save("a"); // ✗ @typescript-eslint/no-floating-promises
  await save("b");
  save("c").catch((error: unknown) => console.error(error));
  void save("d");
}
export const misused = [1, 2].filter(async (n) => { // ✗ @typescript-eslint/no-misused-promises
  await save(String(n));
  return n > 1;
});

export function log(id: string) {
  console.log(id); // ✗ no-console
  console.error(id);
}

export function parse(body: string) {
  const data = JSON.parse(body); // ✗ @typescript-eslint/no-unsafe-assignment
  return data.name; // ✗ @typescript-eslint/no-unsafe-return ✗ @typescript-eslint/no-unsafe-member-access
}
export const show = (user: { name: string }) => `${user}`; // ✗ @typescript-eslint/restrict-template-expressions ✗ @typescript-eslint/no-base-to-string
export const showName = (user: { name: string }) => `你好，${user.name}`;
