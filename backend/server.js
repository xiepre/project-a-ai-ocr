import express from 'express'
import cors from 'cors'
import multer from 'multer'
import dotenv from 'dotenv'
import OpenAI from 'openai'

dotenv.config()

const app = express()
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 12 * 1024 * 1024 } })
const port = process.env.PORT || 8787

app.use(cors())
app.use(express.json())

if (!process.env.OPENAI_API_KEY) {
  console.warn('Missing OPENAI_API_KEY in backend/.env')
}

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

app.post('/api/extract', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: '未收到圖片檔案' })
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({ success: false, error: '後端未設定 OPENAI_API_KEY' })
    }

    const mimeType = req.file.mimetype || 'image/jpeg'
    const base64 = req.file.buffer.toString('base64')
    const imageUrl = `data:${mimeType};base64,${base64}`

    const response = await client.responses.create({
      model: 'gpt-5.4-mini',
      instructions: `你是高準確度的圖片文字抽取助手。\n請先完整讀取圖片中的可見文字，再抽取欄位。\n如果某欄不存在，填空字串。\n只輸出 JSON，不要加任何其他說明。`,
      input: [
        {
          role: 'user',
          content: [
            {
              type: 'input_text',
              text: '請從這張圖片中抽取完整文字 rawText，並整理出 fields：name, phone, email, company, address, notes。回傳格式必須是 JSON：{"rawText":"...","fields":{"name":"","phone":"","email":"","company":"","address":"","notes":""}}'
            },
            {
              type: 'input_image',
              image_url: imageUrl
            }
          ]
        }
      ]
    })

    const text = response.output_text || ''

    let parsed
    try {
      parsed = JSON.parse(text)
    } catch {
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (!jsonMatch) {
        return res.status(500).json({ success: false, error: 'AI 回傳格式不是 JSON', raw: text })
      }
      parsed = JSON.parse(jsonMatch[0])
    }

    return res.json({
      success: true,
      rawText: parsed.rawText || '',
      fields: {
        name: parsed.fields?.name || '',
        phone: parsed.fields?.phone || '',
        email: parsed.fields?.email || '',
        company: parsed.fields?.company || '',
        address: parsed.fields?.address || '',
        notes: parsed.fields?.notes || '',
      }
    })
  } catch (error) {
    console.error(error)
    return res.status(500).json({
      success: false,
      error: error?.message || '伺服器錯誤'
    })
  }
})

app.listen(port, () => {
  console.log(`AI OCR backend running on http://localhost:${port}`)
})
