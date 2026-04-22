import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Camera, Copy, LoaderCircle, ScanText, Trash2, Upload } from 'lucide-react'

const emptyFields = {
  name: '',
  phone: '',
  email: '',
  company: '',
  address: '',
  notes: '',
}

export default function App() {
  const [file, setFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [rawText, setRawText] = useState('')
  const [fields, setFields] = useState(emptyFields)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('尚未開始辨識')

  const stats = useMemo(() => {
    const chars = rawText.length
    const lines = rawText.trim() ? rawText.trim().split(/\n+/).length : 0
    return { chars, lines }
  }, [rawText])

  const onSelect = (event) => {
    const next = event.target.files?.[0]
    if (!next) return
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setFile(next)
    setPreviewUrl(URL.createObjectURL(next))
    setRawText('')
    setFields(emptyFields)
    setError('')
    setMessage('圖片已載入，等待 AI 辨識')
  }

  const onExtract = async () => {
    if (!file) {
      setError('請先選擇圖片')
      return
    }

    const formData = new FormData()
    formData.append('image', file)

    try {
      setLoading(true)
      setError('')
      setMessage('AI 正在辨識圖片與抽欄位...')

      const response = await fetch('/api/extract', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()
      if (!response.ok || !data.success) {
        throw new Error(data.error || '辨識失敗')
      }

      setRawText(data.rawText || '')
      setFields({ ...emptyFields, ...(data.fields || {}) })
      setMessage('辨識完成')
    } catch (err) {
      setError(err.message || '辨識失敗')
      setMessage('辨識失敗')
    } finally {
      setLoading(false)
    }
  }

  const onCopy = async (value) => {
    if (!value) return
    await navigator.clipboard.writeText(value)
  }

  const onClear = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setFile(null)
    setPreviewUrl('')
    setRawText('')
    setFields(emptyFields)
    setError('')
    setMessage('尚未開始辨識')
  }

  return (
    <div className="page">
      <div className="container">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="hero card">
          <div>
            <div className="titleRow">
              <div className="iconBox"><ScanText size={28} /></div>
              <div>
                <h1>AI 拍照轉文字系統</h1>
                <p>用 AI 讀取照片內容，比純 OCR 更適合中文、表單、名片與混合版面。</p>
              </div>
            </div>
          </div>
          <div className="heroStats">
            <div><strong>{stats.chars}</strong><span>字元</span></div>
            <div><strong>{stats.lines}</strong><span>行數</span></div>
          </div>
        </motion.div>

        <div className="grid">
          <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card">
            <h2>上傳圖片</h2>
            <label className="label">選擇照片</label>
            <input type="file" accept="image/*" capture="environment" onChange={onSelect} />
            <p className="hint">建議正面拍攝、光線足夠、畫面不要模糊。</p>

            <div className="buttonRow">
              <button className="primary" onClick={onExtract} disabled={loading}>
                {loading ? <LoaderCircle className="spin" size={18} /> : <Camera size={18} />}
                {loading ? '辨識中' : '開始 AI 辨識'}
              </button>
              <button className="secondary" onClick={onClear}><Trash2 size={18} /> 清除</button>
            </div>

            <div className="status">{message}</div>
            {error ? <div className="error">{error}</div> : null}

            <div className="preview">
              {previewUrl ? <img src={previewUrl} alt="preview" /> : <div className="placeholder"><Upload size={32} />尚未選擇圖片</div>}
            </div>
          </motion.section>

          <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card">
            <div className="sectionTop">
              <h2>抽取欄位</h2>
              <button className="secondary small" onClick={() => onCopy(JSON.stringify(fields, null, 2))}><Copy size={16} /> 複製 JSON</button>
            </div>
            <div className="fieldGrid">
              {Object.entries(fields).map(([key, value]) => (
                <div key={key}>
                  <label className="label">{key}</label>
                  <textarea value={value} onChange={(e) => setFields((prev) => ({ ...prev, [key]: e.target.value }))} rows={key === 'address' || key === 'notes' ? 3 : 2} />
                </div>
              ))}
            </div>
          </motion.section>
        </div>

        <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card">
          <div className="sectionTop">
            <h2>完整文字</h2>
            <button className="secondary small" onClick={() => onCopy(rawText)}><Copy size={16} /> 複製文字</button>
          </div>
          <textarea className="rawText" value={rawText} onChange={(e) => setRawText(e.target.value)} placeholder="AI 抽出的完整文字會顯示在這裡" />
        </motion.section>
      </div>
    </div>
  )
}
