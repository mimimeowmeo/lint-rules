interface Statement {
  bind(...values: unknown[]): Statement;
  all(): Promise<unknown>;
}
interface Db {
  prepare(sql: string): Statement;
}
declare function sql(parts: TemplateStringsArray, ...values: unknown[]): Promise<unknown>;

const COLS = "id, name";
const ORDER = { name: "name", at: "created_at DESC" };
let last = "";
export const remember = (id: string) => {
  last = id;
};

export async function bad(db: Db, id: string, ids: string[]) {
  await db.prepare(`SELECT * FROM members WHERE id = '${id}'`).all(); // ✗ lint-rules/sql-value
  await db.prepare(`select * from members where id = '${id}'`).all(); // ✗ lint-rules/sql-value
  await db.prepare("SELECT * FROM members WHERE id = '" + id + "'").all(); // ✗ lint-rules/sql-value
  await db.prepare(`SELECT * FROM members WHERE id IN (${ids.join(",")})`).all(); // ✗ lint-rules/sql-value
  await db.prepare(`SELECT * FROM members WHERE id = ${last}`).all(); // ✗ lint-rules/sql-value
  let query = "SELECT * FROM members WHERE 1 = 1";
  if (id) query += " AND id = '" + id + "'"; // ✗ lint-rules/sql-value
  await db.prepare(query).all();
  const where = `name = '${id}'`;
  await db.prepare(`SELECT * FROM members WHERE ${where}`).all(); // ✗ lint-rules/sql-value

  db.prepare("DELETE FROM members").all(); // ✗ @typescript-eslint/no-floating-promises
  void db.prepare("DELETE FROM members").all(); // ✗ @typescript-eslint/no-floating-promises
  await db.prepare("SELECT * FROM members WHERE name LIKE ?1").bind(id).all(); // ✗ lint-rules/sql-like
  await db.prepare("select * from members where name glob ?1").bind(id).all(); // ✗ lint-rules/sql-like
}
export const startedAt = Math.floor(Date.now() / 1000); // ✗ lint-rules/time-on-load
export const today = new Date(); // ✗ lint-rules/time-on-load

export async function good(db: Db, id: string, ids: string[], sort: "name" | "at") {
  await db.prepare(`SELECT ${COLS} FROM members WHERE id = ?1 ORDER BY ${ORDER[sort]}`).bind(id).all();
  await db.prepare("SELECT " + COLS + " FROM members " + "WHERE instr(name, ?1) > 0").bind(id).all();
  await sql`SELECT * FROM members WHERE id = ${id} AND at < ${new Date()}`;
  const label = `${id}:${ids.length + 1}`;
  return { label, note: "Something like this", at: Date.now() };
}
