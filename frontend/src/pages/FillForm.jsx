import { useState } from 'react'
import axios from 'axios'

function FillForm({ templateData, onReset }) {
  const { templatePath, markers } = templateData

  const [valores, setValores] = useState(
    markers.reduce((acc, marker) => ({ ...acc, [marker]: '' }), {})
  )
  const [camposParaSalvar, setCamposParaSalvar] = useState(
    markers.reduce((acc, marker) => ({ ...acc, [marker]: true }), {})
  )
  const [loading, setLoading] = useState(false)

  function handleValor(marker, value) {
    setValores(prev => ({ ...prev, [marker]: value }))
  }

  function handleCheckbox(marker) {
    setCamposParaSalvar(prev => ({ ...prev, [marker]: !prev[marker] }))
  }

  async function handleGenerate() {
    try {
      setLoading(true)

      const camposSelecionados = Object.keys(camposParaSalvar).filter(
        campo => camposParaSalvar[campo]
      )

      const response = await axios.post(
        'http://localhost:3000/api/documents/generate',
        { templatePath, data: valores, camposParaSalvar: camposSelecionados },
        { responseType: 'blob' }
      )

      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'documento.docx')
      document.body.appendChild(link)
      link.click()
      link.remove()

    } catch (err) {
      alert('Erro ao gerar documento.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding: '40px', maxWidth: '500px', margin: '0 auto' }}>
      <h1>JuriDoc</h1>
      <h2>Preencha os campos</h2>

      {markers.map(marker => (
        <div key={marker} style={{ marginBottom: '16px' }}>
          <label><strong>{marker}</strong></label>
          <br />
          <input
            type="text"
            value={valores[marker]}
            onChange={(e) => handleValor(marker, e.target.value)}
            style={{ width: '100%', padding: '8px', marginTop: '4px' }}
          />
          <label>
            <input
              type="checkbox"
              checked={camposParaSalvar[marker]}
              onChange={() => handleCheckbox(marker)}
            />
            {' '}Salvar no cadastro
          </label>
        </div>
      ))}

      <button onClick={handleGenerate} disabled={loading}>
        {loading ? 'Gerando...' : 'Gerar Documento'}
      </button>

      <button onClick={onReset} style={{ marginLeft: '10px' }}>
        Novo Template
      </button>
    </div>
  )
}

export default FillForm