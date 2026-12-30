// 自己寫的規則。只放「不擋會出事」的，不放喜好。
// 給人看的說明在 README，改這裡時那邊要一起改。

/** 看到這種寫法就報錯。message 要寫「該改用什麼」，selectors 是 ESLint 找寫法的語法 */
export const ban = (message, ...selectors) => ({
  create: (context) => ({
    [selectors.join(", ")]: (node) => context.report({ node, message }),
  }),
});

/** 字串裡有這些字。單引號、雙引號、反引號都算 */
export const text = (pattern) =>
  `:matches(Literal[value=${pattern}], TemplateElement[value.raw=${pattern}])`;

/** 拿現在的時間 */
export const NOW =
  ":matches(NewExpression[callee.name='Date'][arguments.length=0], CallExpression[callee.object.name='Date'][callee.property.name='now'])";

// 名字寫著可以公開的不算，例如 Stripe 的 PUBLISHABLE_KEY、Supabase 的 ANON_KEY
const SECRET =
  "/^(VITE|NEXT_PUBLIC|EXPO_PUBLIC)_(?!.*(PUBLISHABLE|ANON|SITE_KEY)).*(KEY|SECRET|TOKEN|PASSWORD)/";

const SQL =
  /\b(SELECT|INSERT|UPDATE|DELETE|FROM|WHERE|AND|OR|SET|VALUES|ORDER BY|GROUP BY|LIMIT)\b/;

// 只看測試用的那幾個函式，別的東西剛好也有 skip 就不算。test.describe.skip 這種多接一層的也算
const TEST_FN = "/^(test|it|describe|suite|bench|t|ctx|context)$/";

/** 把 `a${b}` 和 "a" + b 拆成一塊一塊 */
const pieces = (node) => {
  if (node.type === "TemplateLiteral")
    return [...node.quasis, ...node.expressions];
  if (node.type === "BinaryExpression" && node.operator === "+")
    return [...pieces(node.left), ...pieces(node.right)];
  return [node];
};
/** 這一塊寫死的字。不是寫死的就沒有 */
const fixedText = (node) =>
  node.type === "TemplateElement" ? node.value.raw : node.value?.toString();

/** SQL 裡只能拼寫死的字，和檔案最上面的 const */
const sqlValue = {
  create(context) {
    // 檔案最上面的 const 和 import 進來的，一載入就定好了，裡面不會有別人填的字
    const isTopLevel = (node) => {
      while (node.type === "MemberExpression") node = node.object;
      const { references } = context.sourceCode.getScope(node);
      const variable = references.find((r) => r.identifier === node)?.resolved;
      const { type, kind } = variable?.defs[0]?.parent ?? {};
      return (
        variable?.scope.type === "module" &&
        (type === "ImportDeclaration" || kind === "const")
      );
    };
    const check = (node) => {
      const { parent } = node;
      // "a" + b + "c" 是一層包一層，等最外面那層一起看
      if (parent.type === "BinaryExpression" && parent.operator === "+") return;
      // sql`… ${id}` 這種寫法，工具會自己把值分開送，不是拼進去
      if (parent.type === "TaggedTemplateExpression") return;
      const parts = pieces(node);
      if (
        parent.callee?.property?.name !== "prepare" &&
        !parts.some((part) => SQL.test(fixedText(part) ?? ""))
      )
        return;
      for (const part of parts)
        if (fixedText(part) === undefined && !isTopLevel(part))
          context.report({
            node: part,
            message:
              "SQL 不能把值拼進去，別人可以在裡面藏指令。值要用參數傳，例如 bind()。排序這種固定的片段，先在檔案最上面存成 const 才能拼。",
          });
    };
    return { TemplateLiteral: check, "BinaryExpression[operator='+']": check };
  },
};

export default {
  rules: {
    // ---------- 每個檔案 ----------
    "skipped-test": ban(
      "測試不能跳過，也不能只跑其中一個。把它修好。真的用不到了，先問使用者。",
      `:matches([object.name=${TEST_FN}], [object.object.name=${TEST_FN}], [object.object.object.name=${TEST_FN}])[property.name=/^(only|skip|skipIf|runIf|todo|fails|fixme)$/]`,
      "Property[key.name=/^(only|skip|todo|fails)$/][value.value=true]",
    ),

    // ---------- 前端 ----------
    "raw-html": ban(
      "別人填的字當成 HTML 顯示，裡面藏的程式就會跑起來。React 用一般的 JSX，其他用 textContent。",
      // 放寫死的字沒有關係，例如 innerHTML = "" 清空
      ":matches(Identifier, JSXIdentifier)[name=/^(dangerouslySetInnerHTML|innerHTML|outerHTML|insertAdjacentHTML)$/]:not(AssignmentExpression[right.type='Literal'] > MemberExpression > Identifier)",
    ),
    "enter-while-typing": ban(
      "用注音選字時也會按 Enter，字打到一半就會送出去。先寫 if (e.nativeEvent.isComposing || e.keyCode === 229) return。",
      // Safari 選完字才送 Enter，只能靠 229 認出來，所以兩個都要有
      // 按 Enter 或空白鍵都算的，是當成按鈕在用，不是在打字
      ":function:not(:has(Identifier[name='isComposing']):has(Literal[value=229])) :matches(BinaryExpression, SwitchCase):not(LogicalExpression:has(Literal[value=' ']) > BinaryExpression) > Literal[value='Enter']",
    ),
    "web-secret": ban(
      "VITE_、NEXT_PUBLIC_、EXPO_PUBLIC_ 開頭的設定會包進網頁和 App，誰都看得到。金鑰只能放在後端。",
      `:matches(Identifier[name=${SECRET}], ${text(SECRET)})`,
    ),

    // ---------- 後端 ----------
    "sql-value": sqlValue,

    // ---------- Cloudflare 的後端 ----------
    "sql-like": ban(
      "D1 搜尋不能用 LIKE 或 GLOB，中文超過 16 個字就會壞。改用 instr()。",
      text("/\\b(LIKE|GLOB)\\b|\\b(like|glob)\\s+[?':@]/"),
    ),
    "time-on-load": ban(
      "檔案一載入就拿時間，在 Worker 裡會拿到 1970 年。放進函式裡，每個請求算一次。",
      `${NOW}:not(:function *)`,
    ),
  },
};
