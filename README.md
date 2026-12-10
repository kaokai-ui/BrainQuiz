# BrainQuiz 每日動腦題

網址：<https://kaokai-ui.github.io/BrainQuiz/>（GitHub Pages，`main` 分支根目錄，push 後約 1～2 分鐘生效）

純靜態網頁，不需要伺服器或資料庫。打開時依「台北時間的今天」顯示當天的題目，週末顯示休息頁。

## 出題方式

- 週一到週五各有一套題庫，每套 365 題：

  | 星期 | 題型 | 基準日（第 1 題） |
  | --- | --- | --- |
  | Monday | 邏輯推理（配對，皆為唯一解） | 2026-05-11 |
  | Tuesday | 時鐘指針＋字母位移 | 2026-05-12 |
  | Wednesday | 數列找規律＋類比 | 2026-05-13 |
  | Thursday | 工作記憶（數字倒背） | 2026-05-14 |
  | Friday | 心算（加法） | 2026-05-15 |

- **每週前進一題**：題號 =（今天 − 基準日）÷ 7 + 1。同一天不管什麼時候打開、用哪台裝置，看到的都是同一題（不靠 localStorage）。
- 題號超過 365 會自動回到第 1 題（取餘數），不會壞掉。

## 題庫可以用到什麼時候

每套 365 題 × 每週 1 題 ≈ 7 年：

| 星期 | 第 365 題 | 之後回到第 1 題 |
| --- | --- | --- |
| Monday | 2033-05-02 | 2033-05-09 |
| Friday | 2033-05-06 | 2033-05-13 |

（Tuesday～Thursday 依序在兩者之間。）**2033 年 5 月以前不需要準備新題庫**；什麼都不做的話，之後會從第 1 題重新輪一次。

## 檔案

| 檔案 | 用途 |
| --- | --- |
| `365_Brain.quiz.xlsx` | **題庫原始檔**，五個工作表 `Monday`～`Friday`，A 欄題目、B 欄答案，第 1 列是標題 |
| `data/questions.js` | 網頁實際讀的題庫，由 xlsx 轉出，不要手改 |
| `index.html`、`app.js`、`styles.css` | 網頁本體；基準日在 `app.js` 的 `DECK_BASE_DATES` |
| `scripts/build_question_data.py` | xlsx → `data/questions.js` |
| `scripts/validate_questions.mjs` | 檢查題庫：Monday 唯一解、各題答案重算、同一題庫內不得重複 |
| `scripts/sync_line_gas.py` | 把題庫寫進 LINE 專案的 `gas-daily-quiz.gs` |
| `365_Brain.quiz.md`、`scripts/generate_2027_brain_quiz.mjs` | 2027 年新題庫的草稿，**網站沒有使用**。內容有大量重複、題目過於簡單，決定不採用（2026-12） |

## LINE 群組推播

`D:\KK\Project\Line` 的 Google Apps Script（`sendDailyQuiz`）每天早上把當天題目推到 LINE 群組。它**不會讀這個網站**：題庫是內嵌在 `gas-daily-quiz.gs` 裡的一份複本，出題演算法與基準日和 `app.js` 相同。

- 題庫沒變：GAS 自己會一路發到 2033 年，再從第 1 題重來，不用動。
- 題庫有變：照下面「更新 GAS 題庫」的步驟重新貼一次。沒貼的話 LINE 會繼續發舊題目，跟網站不一致。
- 本機版 `send-quiz.ps1` 直接讀 `data/questions.js`，不用另外同步。

### 更新 GAS 題庫（每次題庫有變都要做）

GAS 專案位置：[script.google.com](https://script.google.com) →「我的專案」→ **Line早安**（早安訊息和動腦題目放在同一個專案）。左側有兩個檔案：

- `Morning.gs`：早安訊息，**不要動**。
- `BrainQuiz.gs`：動腦題目，**要換的是這個**（內容就是 `gas-daily-quiz.gs`）。

步驟：

1. **產生新檔**：在 `D:\KK\Project\BrainQuiz` 執行 `py -3.13 scripts/sync_line_gas.py`，它會更新 `D:\KK\Project\Line\gas-daily-quiz.gs`。
2. **複製**：用記事本或 VS Code 開 `gas-daily-quiz.gs`，Ctrl+A 全選、Ctrl+C 複製。檔案約 640 KB、7000 多行，是正常的。
3. **開 GAS**：script.google.com →「我的專案」→ Line早安 → 左側點 `BrainQuiz.gs`。
4. **貼上**：先點一下程式碼區，Ctrl+A 全選、Delete 刪掉，再 Ctrl+V 貼上（要等幾秒）。
5. **存檔**：Ctrl+S，確認上方的存檔圖示變成灰色（不能按）。
6. **確認貼對**：先點一下程式碼區再按 Ctrl+F（沒點的話跳出來的是瀏覽器搜尋，只找得到畫面上看得到的行），搜尋：
   - `sync_line_gas`：第 66 行的「以下為題庫資料（由 … sync_line_gas.py 生成）」找得到，代表是工具產生的新版。
   - 這次改過的任一題文字（例如某個新類比題）：找得到，代表新題庫有貼進去。
7. **不用改觸發條件**：原本的 `sendDailyQuiz`（時間驅動、日計時器、上午 7～8 點）會繼續用。
8. **不要按「執行」**：執行 `sendDailyQuiz` 會真的發一則題目到群組。想確認有沒有正常發送，隔天到左側「我的執行項目」看 `sendDailyQuiz` 的狀態是不是「已完成」。

註：編輯器上方黃色的「此文件包含許多不明確的 Unicode 字元」是題目裡的全形符號（＝、：、–）造成的，不影響執行，忽略即可。

## 修改題庫的步驟

需要 Python 3.13（`py -3.13`）與 Node.js。

1. 用 Excel 編輯 `365_Brain.quiz.xlsx`（只改內容，不要改工作表名稱或欄位順序）。
2. 轉檔：`py -3.13 scripts/build_question_data.py`
3. 檢查：`node scripts/validate_questions.mjs`，要看到「全部通過」。
4. 同步 LINE：照上面「更新 GAS 題庫」的步驟，產生新的 `gas-daily-quiz.gs` 並貼到 GAS 的 `BrainQuiz.gs` 存檔。**最容易忘的就是這一步。**
5. `git commit` 並 `git push`，網站自動更新。

注意：

- **已經出過的題目**（題號小於今天的題號）改了也只影響「出題進度」清單，不會重新發送；要改的是還沒出的題目。
- 題號是用「經過幾週」算的。在第一輪結束（2033-05）前，**改題目內容或在最後面加題目，都不會讓目前的題號跳動**。但在中間插入或刪除題目，後面所有題目都會往前或往後移一格。
- 在最後面加題目，會讓一輪變長、延後回到第 1 題的日期。

## 2033 年以後（或想提早換題庫）

擇一：

1. **什麼都不做**：自動從第 1 題重新輪一次。
2. **換一套新題庫，從第 1 題開始**：
   1. 用新題目取代 `365_Brain.quiz.xlsx` 五個工作表的內容（格式同上），照「修改題庫的步驟」轉檔與檢查。
   2. 把三個地方的基準日改成新題庫第 1 題的日期（各星期都要是那個星期幾）：`app.js` 的 `DECK_BASE_DATES`、`Line\gas-daily-quiz.gs` 的 `QUIZ_BASE_DATES`、`Line\send-quiz.ps1` 的 `$BaseDates`。
   3. 同步 LINE（「更新 GAS 題庫」的步驟，記得基準日改完也要重貼）、push。
3. **保留舊題庫、往後追加新題**：把新題目加在各工作表的最後面，不用改基準日。例如在 2033-05 之前把每套加到 730 題，就會接著出第 366 題以後的新題。

## 驗證紀錄

2026-12-10 修正：

- Monday 365 題全部窮舉驗證過，每題都只有一個解，且與答案相同。
- 各題庫答案全部重算過，沒有錯誤。
- 重複題已修正：Wednesday 317 組、Tuesday 67 組、Thursday 23 組重新出題。第 1～31 題當時已經出過，維持原樣，所以裡面原有的少數重複還在。Monday、Friday 沒有重複。
- Friday 每第 5 題是兩個數相加，其他是三個數，這是原本的設計。
