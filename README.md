# Project A AI OCR

這是 AI 版拍照轉文字系統。

## 架構
- frontend: Vite + React
- backend: Express + OpenAI SDK
- AI 辨識：OpenAI Responses API（圖片輸入）

## 功能
- 上傳圖片
- AI 抽取完整文字
- AI 結構化抽取：姓名、電話、Email、地址、公司、備註
- 回傳 JSON，可接你之後的 B 專案自動填表

## 啟動方式

### 1. 安裝
```bash
npm install
```

### 2. 設定 API Key
在 `backend` 資料夾建立 `.env`
```env
OPENAI_API_KEY=你的_API_KEY
PORT=8787
```

### 3. 本機開發
```bash
npm run dev
```

前端：`http://localhost:5173`
後端：`http://localhost:8787`

## 部署建議
- 前端：Vercel
- 後端：Railway / Render / 任何可跑 Node 的平台

## API
### POST `/api/extract`
form-data:
- `image`: 圖片檔案

回傳：
```json
{
  "success": true,
  "rawText": "...",
  "fields": {
    "name": "王小明",
    "phone": "0912345678",
    "email": "ming@example.com",
    "company": "示例公司",
    "address": "台北市信義區松仁路100號10樓",
    "notes": "寄修/返修"
  }
}
```
