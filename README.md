# 紅筆英文本（PWA）

黑筆寫原本的說法，紅筆寫更道地的說法。單檔網頁 App，可「加入主畫面」當手機程式用，離線也能開。

網址：<https://archi9882.github.io/redbook-app/>

- 個人進度只存在使用者自己裝置的瀏覽器（localStorage 與 IndexedDB），不會上傳。
- 換裝置：在舊裝置按「匯出備份 JSON」，到新裝置按「匯入備份 JSON」。
- `seed.json` 是共用詞庫（詞源、片語、推薦），首次開啟時載入本機資料庫。
- Claude 補全、出題功能只在 Claude 的 artifact 裡可用，這個版本沒有。

## 存放標準

本 repo 是**公開**的，因為免費的 GitHub Pages 只能部署公開 repo。

- 放：`index.html`、`shim.js`、`sw.js`、圖示、`seed.json`（共用詞庫）。
- 不放：個人進度、作文、備份檔。這些放在私人 repo `redbook-prviate`。
- 判斷方法：這個檔案如果被陌生人看到會不會介意？會就不要放這裡。
