# BrainQuiz Flowchart

```mermaid
flowchart TD
  A[index.html] --> B[app.js]
  B --> C[data]
  B --> D[scripts]
  C --> E[quiz render]
  D --> F[static browser delivery]
```

主要流程

- 入口是 `index.html` 與 `app.js`。
- `data/` 提供題庫或內容。
- `scripts/` 是輔助處理流程。
- 頁面以靜態瀏覽器呈現為主。

重要分支 / 風險

- 題庫資料更新時要同步檢查前端渲染。

依據檔案

- `index.html`
- `app.js`
- `scripts/`
- `data/`
- `docs/`
