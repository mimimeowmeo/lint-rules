# lint-rules

每個專案共用的檢查規則。程式寫錯，檢查就不會過，報錯時會寫該改用什麼。

規則只放「不擋會出事」的，不放喜好。每種語言用官方推薦的那一套當底，再加上幾條自己挑的和自己寫的。

| 語言                    | 在哪裡        | 用什麼                                                                |
| ----------------------- | ------------- | --------------------------------------------------------------------- |
| TypeScript、JavaScript  | `typescript/` | ESLint、typescript-eslint、React 官方的 `react-hooks`，都用官方推薦的 |
| Python、Swift、其他語言 | 還沒有        | 做到那個語言才加                                                      |

## TypeScript 擋什麼

**每個檔案**（`lint-rules`）

| 不能這樣寫                                                      | 要改成                                              | 不擋會怎樣                                      |
| --------------------------------------------------------------- | --------------------------------------------------- | ----------------------------------------------- |
| `any`                                                           | 寫清楚是哪一種資料                                  | 拿錯資料，電腦也看不出來                        |
| 用註解關掉檢查，例如 `eslint-disable`、`@ts-ignore`             | 把錯的地方修好                                      | 檢查被關掉，沒有人知道                          |
| 跳過測試，或只跑其中一個，例如 `.skip`、`.only`                 | 把測試修好                                          | 看起來都過，其實沒測                            |
| 沒有等一件事做完，也不管它有沒有失敗                            | `await`，或處理失敗                                 | 存檔失敗了，沒有人知道                          |
| 忘了等結果，例如 `if (!isAdmin(user))`、`list.forEach(async …)` | 先 `await`。清單用 `for…of` 或 `Promise.all`        | 「不是管理員就擋下」變成每個人都進得去          |
| 把可能是空的資料，或一整個物件，塞進句子                        | 寫好沒有資料時要顯示什麼，例如 `name ?? "沒有名字"` | 畫面印出 `null`、`undefined`、`[object Object]` |
| `eval`、`new Function`，或給 `setTimeout` 一段文字              | 一般的函式                                          | 別人送來一段文字，就會在網站上跑起來            |
| `console.log`                                                   | 刪掉                                                | 使用者的資料會被印出來                          |

有兩種檔案查得比較少：

- `.js` 檔沒有型別可以看，所以「等」和「塞進句子」都不查，把文字當程式跑的只查 `eval`。
- 測試檔可以把物件變成文字，因為不會給人看。

**前端再加上**（`lint-rules/frontend`）

| 不能這樣寫                                                | 要改成                                                              | 不擋會怎樣                     |
| --------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------ |
| `useEffect` 漏寫用到的資料，和其他 React 官方說不行的寫法 | 照報錯的字改                                                        | 畫面停在舊的資料               |
| `dangerouslySetInnerHTML`、`innerHTML`                    | 一般的 JSX，或 `textContent`                                        | 有人在名字裡藏程式，就會跑起來 |
| 按 Enter 就送出                                           | 先寫 `if (e.nativeEvent.isComposing \|\| e.keyCode === 229) return` | 打注音選字時，打到一半就送出去 |
| `VITE_`、`NEXT_PUBLIC_`、`EXPO_PUBLIC_` 開頭的金鑰        | 金鑰放在後端                                                        | 會包進網頁和 App，誰都看得到   |

**後端再加上**（`lint-rules/backend`）

| 不能這樣寫                       | 要改成                  | 不擋會怎樣                                   |
| -------------------------------- | ----------------------- | -------------------------------------------- |
| 把值拼進 SQL（查資料庫的指令）   | 用參數傳，例如 `bind()` | 有人在名字裡藏指令，就能偷看或改掉別人的資料 |
| 用 `void` 帶過，不管它有沒有失敗 | `await`，或 `.catch()`  | 資料沒存到。沒有人接的錯誤會讓整個伺服器停掉 |

**在 Cloudflare 跑的後端，再加上**（`lint-rules/cloudflare`）

| 不能這樣寫            | 要改成                     | 不擋會怎樣                   |
| --------------------- | -------------------------- | ---------------------------- |
| 搜尋用 `LIKE`、`GLOB` | `instr()`                  | 中文超過 16 個字，搜尋就壞掉 |
| 檔案一載入就拿時間    | 放進函式裡，每個請求算一次 | 會變成 1970 年               |

## 怎麼裝到新專案

要 ESLint 10 以上。

1. 安裝：

   ```bash
   npm install -D eslint github:mimimeowmeo/lint-rules#v3
   ```

2. 在最外層放 `eslint.config.js`。資料夾照專案的改，用不到的就不要寫：

   ```js
   import { defineConfig, globalIgnores } from "eslint/config";
   import common, { TESTS } from "lint-rules";
   import backend from "lint-rules/backend";
   import cloudflare from "lint-rules/cloudflare";
   import frontend from "lint-rules/frontend";

   export default defineConfig([
     globalIgnores(["dist"]),
     common,
     {
       // 讓規則找得到 tsconfig
       languageOptions: {
         parserOptions: { tsconfigRootDir: import.meta.dirname },
       },
     },
     { files: ["src/web/**/*.{ts,tsx}"], extends: [frontend] },
     {
       files: ["src/server/**/*.ts"],
       ignores: TESTS,
       extends: [backend, cloudflare],
     },
   ]);
   ```

3. 在 `package.json` 的 `scripts` 加上 `"lint": "eslint . --max-warnings 0"`，然後跑 `npm run lint`。

4. 每一個 `.ts` 檔都要在某一個 `tsconfig.json` 裡，不然會報錯。規則要看得懂型別，才知道哪件事沒有等它做完。

專案自己才有的規則，寫在那個專案的 `eslint.config.js`。`ban` 可以很快做一條，寫法看 [`typescript/rules.js`](typescript/rules.js)：

```js
import common, { ban, text } from "lint-rules";
```

## 怎麼裝到舊專案

跟新專案一樣裝。不用先把舊的問題改完，先記下來，之後只擋新的：

```bash
npx eslint . --suppress-all
```

它會產生 `eslint-suppressions.json`，要一起存進 git。有兩件事要注意：

- 在舊檔案多寫錯一個，會連同那個檔案裡同一條規則的舊問題一起列出來。
- 舊問題修好以後會報錯，跑一次 `npx eslint . --prune-suppressions` 就好。

## 真的要例外怎麼辦

不能用註解關掉。寫在專案的 `eslint.config.js`，並寫清楚為什麼，這樣看 PR 的人才看得到。

## 怎麼更新

**在用的專案**：改版本號再裝一次，例如 `npm install -D github:mimimeowmeo/lint-rules#v4`。沒有改版本號，規則就不會變。

**改這裡的規則**：

1. 改 `typescript/`。
2. 在 `test/typescript/src/` 加上壞的寫法，後面用 `✗` 寫應該報哪一條；也加上正常的寫法，確定不會被誤擋。
3. 跑 `npm run check`。
4. 這份說明一起改。
5. 合併以後加一個新的版本號，例如 `git tag v4 && git push origin v4`。用過的版本號不要改。
