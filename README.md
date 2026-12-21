# 香港交通網站版（PWA）v2.32-web.1

由 Android v2.8 WebView 資產生成，俾 GitHub Pages / Cloudflare Pages
免費靜態託管。一條 link 分享，自動更新，iPhone + Android 都用得。

## 點樣重新生成（俾之後嘅 Muse session）
1. 改 Android 版資產：`~/workspace/hk-transport-android/app/assets/`
   （app.js / index.html / style.css 同數據檔係源頭，唔好直接改呢度嘅檔案）。
2. 改 `~/workspace/hk-transport-android/tools/build_web.py` 頂嘅 `VERSION`
   （每次出新版一定要改，service worker 靠佢偵測更新）。
3. 行 `python3 ~/workspace/hk-transport-android/tools/build_web.py`，
   會重建 `~/workspace/hk-transport-web/`（包括 DEPLOY.md 同呢份 README）。
4. 上載成個資料夾去 GitHub Pages / Cloudflare Pages 覆蓋。
   （或者只上載有改嘅檔案；米而家用 GitHub 網頁上載，
   Add file → Upload files → 覆蓋 → Commit。）
5. Android APK 下載：網站根目錄有 `hk-transport.apk`，
   設定頁有下載卡（iOS 自動改顯示加到主畫面教學），
   Android 非 standalone 會出可關閉下載橫額（30 日唔再煩）。
   出新 APK 時：改 build_web.py 頂 `APK_VERSION`（APK_SRC 跟住變），
   SHA-256 指紋會自動計入下載卡同 web.js；APK 另拆做
   `apk-part-N.txt` base64 文字分段（每段 <700KB），網站下載掣
   fetch 分段、拼返、核對 SHA-256 先觸發下載，所以 GitHub
   連接器淨推 UTF-8 文字都更新到 APK，唔使推 binary。
   重新生成後必須連新分段檔一齊上載覆蓋，唔好漏；
   分段檔唔入 SW 快取（network-only + 版本 query）。
   用戶開頁／返嚟頁面嗰陣自動更新，唔使㩒掣
   （navigation network-first + versioned cache，舊 cache 自動刪）。

## 同 Android 版嘅分別
- 儲存：localStorage（收藏／常用地點／手動位置照保留喺部機瀏覽器）。
- 提醒／落車提醒：頁面開住先有效（Notification + 震機 + 頁面提示），
  UI 有寫明；iPhone 要加入主畫面先有機會有通知。
- 冇桌面小工具、冇準時提醒、冇 app 內資料更新（網站自動更新代替）。
- 港鐵事故頁 JSON（www.mtr.com.hk/alert）冇 CORS，瀏覽器攞唔到，
  會自動跳過；延誤提示改用港鐵即時班次 isdelay 旗 +
  運輸署特別交通消息同公共交通通告（兩者都有 CORS，已驗證）。
- 其餘即時 API（九巴／城巴／綠色小巴／港鐵班次／天文台／ALS／
  運輸署車速）全部有 Access-Control-Allow-Origin: *，瀏覽器直連。
- 離線：service worker 快取成個殼連數據快照，離線開到、查到路線，
  即時資料會標明攞唔到（離線橫額）。
- 相對路徑，子路徑（username.github.io/hk-transport/）同根目錄都得。
