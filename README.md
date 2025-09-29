# astro-natal-clean2（穩定代理版）

## 開發
1) 安裝 Netlify CLI（如尚未安裝）
   npm i -g netlify-cli

2) 本地開發（會啟動 Functions 代理）
   netlify dev

3) 環境變數（可選）
   ALLOWED_ORIGIN = https://你的正式網域（或留空採用請求 origin）

## 佈署
- 推到 GitHub，Netlify 連到此 Repo，主分支自動發佈即可。

## 說明
- 前端呼叫 `/.netlify/functions/xx-horoscope?type=aquarius&time=today`
- 後端代理 `https://v2.xxapi.cn/api/horoscope`
- 若上游未來需要金鑰，只需在函式內加 header，不用改前端。
- 已加 CORS、快取（5 分鐘）與錯誤傳回。
