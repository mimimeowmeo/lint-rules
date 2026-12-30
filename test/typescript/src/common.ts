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

interface User {
  id: string;
  name: string | null;
  nick?: string;
  age: number;
}
declare const users: User[];
declare const isAdmin: (user: User) => Promise<boolean>;

export async function forgotToWait(user: User) {
  if (!isAdmin(user)) return []; // ✗ @typescript-eslint/no-misused-promises
  users.forEach(async (u) => save(u.id)); // ✗ @typescript-eslint/no-misused-promises
  await users.map((u) => save(u.id)); // ✗ @typescript-eslint/await-thenable ✗ @typescript-eslint/no-floating-promises
  await save; // ✗ @typescript-eslint/await-thenable
  return users.filter(async (u) => isAdmin(u)); // ✗ @typescript-eslint/no-misused-promises
}
export async function waited(user: User) {
  if (!(await isAdmin(user))) return [];
  for (const u of users) await save(u.id);
  const admins = await Promise.all(users.map((u) => isAdmin(u)));
  return users.filter((_, i) => admins[i]);
}

export const emptyInText = (user: User) => [
  `你好，${user.name}`, // ✗ @typescript-eslint/restrict-template-expressions
  `你好，${user.nick}`, // ✗ @typescript-eslint/restrict-template-expressions
  "你好，" + user.nick, // ✗ @typescript-eslint/restrict-plus-operands
  `你好，${user}`, // ✗ @typescript-eslint/restrict-template-expressions ✗ @typescript-eslint/no-base-to-string
  String(user), // ✗ @typescript-eslint/no-base-to-string
];
export const text = (user: User, error: Error, url: URL) => [
  `你好，${user.name ?? "沒有名字"}，${user.age} 歲，${user.age > 18}`,
  "共 " + user.age + " 歲",
  `${url} 讀不到：${error}`,
  String(error),
  JSON.stringify(user),
];

export function runText(code: string) {
  eval(code); // ✗ no-eval
  setTimeout(code, 10); // ✗ @typescript-eslint/no-implied-eval
  return new Function(code); // ✗ @typescript-eslint/no-implied-eval
}
export const later = () => setTimeout(() => void save("e"), 10);
