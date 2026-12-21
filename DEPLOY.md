# 香港交通網站版 — 上載教學（俾米）

呢個資料夾就係成個網站，唔使伺服器、唔使俾錢。揀下面其中一個方法上載，
就會有一條 link，分享俾朋友㩒開即用（iPhone、Android 都得），
之後更新都係上載新版檔案，朋友下次開自動係新版，唔使再派 APK。

## 方法 A：GitHub Pages（推薦，免費）
1. 去 github.com 開免費帳戶（用電郵登記，揀個用戶名，呢個名會出現喺 link 入面）。
2. 登入後㩒右上「+」→「New repository」，Repository name 入 `hk-transport`，
   揀 Public，㩒「Create repository」。
3. 喺新 repo 頁面㩒「uploading an existing file」，將呢個資料夾入面**所有檔案**
   （包括 icons 資料夾）拖入去，㩒「Commit changes」。
   - 注意：要上載資料夾**入面**嘅檔案，唔好連外層資料夾一齊拖，唔係 link 會多一層。
4. 去 repo 嘅「Settings」→ 左邊「Pages」→ Source 揀「Deploy from a branch」，
   Branch 揀 `main`、資料夾揀 `/ (root)`，㩒 Save。
5. 等一兩分鐘，Pages 頁面會顯示條 link，格式係
   `https://你嘅用戶名.github.io/hk-transport/` —— 呢條就係分享 link。
6. 之後更新：喺 repo 頁面再上載新版檔案覆蓋（或者叫 Muse 幫你 push），
   朋友開網站嗰陣會自動更新到新版，唔使㩒任何掣；更新完頁面頂會顯示「已自動更新到新版本」。

## 方法 B：Cloudflare Pages（免費，速度快）
1. 去 cloudflare.com 開免費帳戶。
2. 左邊揀「Workers & Pages」→「Create」→「Pages」→「Upload assets」。
3. Project name 入 `hk-transport`，將呢個資料夾拖入去上載，㩒 Deploy。
4. 完成後會有條 `https://hk-transport.pages.dev` link。
5. 之後更新：入返個 project →「Create new deployment」→ 再拖新版資料夾上載。

## 之後點更新（唔使你操心嘅部分）
- 每次 Muse 整新版，會改 `sw.js` 入面嘅 VERSION，再俾你新版資料夾／zip。
- 你只需要用上面方法重新上載一次，朋友嗰邊自動更新，唔使逐個通知。
- 網站入面有 Android App 版下載（`hk-transport.apk`，喺「設定」頁，
  Android 手機開網站仲會見到下載橫額）。出新 APK 嗰陣，Muse 會一齊
  更新網站上面個 APK 檔案同檔案指紋（SHA-256），你重新上載嗰陣
  APK 會拆做 `apk-part-1.txt` 等 base64 文字分段一齊上載，網站下載嗰陣自動拼返做 APK，記得連分段檔一齊覆蓋。
- 如果想用自己嘅域名（例如 hktransport.hk），GitHub Pages 同 Cloudflare
  都支援自訂域名，要另外買域名（每年約幾十至百幾蚊），唔急，遲啲先諗都得。

## 小貼士
- 分享嗰陣可以將條 link 整成 QR code 放落海報，朋友掃一掃就開到，
  唔使裝、冇保安警告，iPhone 都用得。
- 朋友㩒開之後可以「加到主畫面」，桌面會有圖示，同 app 一樣。
- Android app 版照樣保留，俾想要桌面小工具同閂頁都響嘅提醒嘅朋友。
