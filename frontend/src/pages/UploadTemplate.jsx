import { useState } from 'react'
import axios from 'axios'

function UploadTemplate({ onUpload }) {
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleUpload() {
    if (!file) return

    const formData = new FormData()
    formData.append('template', file)

    try {
      setLoading(true)
      setError(null)
      const response = await axios.post('http://localhost:3000/api/documents/upload', formData)
      onUpload(response.data)
    } catch (err) {
      setError('Erro ao enviar o arquivo. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding: '40px', maxWidth: '500px', margin: '0 auto' }}>
      <h1>JuriDoc</h1>
      <h2>Selecione o template Word</h2>

      <input
        type="file"
        accept=".docx"
        onChange={(e) => setFile(e.target.files[0])}
      />

      <br /><br />

      <button onClick={handleUpload} disabled={!file || loading}>
        {loading ? 'Enviando...' : 'Enviar Template'}
      </button>

      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  )
}

export default UploadTemplate