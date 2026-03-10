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
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-lg p-10 w-full max-w-md">
        
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-blue-700">JuriDoc</h1>
          <p className="text-gray-500 mt-1">Gerador de documentos jurídicos</p>
        </div>

        <label htmlFor="file-upload" className="cursor-pointer block border-2 border-dashed border-blue-200 rounded-xl p-6 text-center bg-blue-50 hover:bg-blue-100 transition-colors">
          {file ? (
            <p className="text-blue-600 font-medium text-sm"><img src="/src/assets/word-icon.png" alt="Word" className="w-8 h-8 inline mr-2" />
<span className="text-blue-600 font-medium text-sm">{file.name}</span></p>
          ) : (
            <>
              <p className="text-gray-500 text-sm">Clique para selecionar o template Word</p>
              <p className="text-gray-400 text-xs mt-1">Apenas arquivos .docx</p>
            </>
          )}
        </label>

        <input
          id="file-upload"
          type="file"
          accept=".docx"
          onChange={(e) => setFile(e.target.files[0])}
          className="hidden"
        />

        {error && (
          <p className="text-red-500 text-sm mt-3 text-center">{error}</p>
        )}

        <button
          onClick={handleUpload}
          disabled={!file || loading}
          className="mt-6 w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-semibold py-3 rounded-xl transition-colors"
        >
          {loading ? 'Enviando...' : 'Enviar Template'}
        </button>

      </div>
    </div>
  )
}

export default UploadTemplate