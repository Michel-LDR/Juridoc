import { useState } from 'react'
import axios from 'axios'

// Identifica o tipo do campo pelo prefixo ou nome
function getFieldType(marker) {
  const lower = marker.toLowerCase()
  if (marker.startsWith('$')) return 'currency'
  if (marker.startsWith('~')) return 'date'
  if (marker.startsWith('§')) return 'law'
  if (marker.startsWith('!')) return 'process'
  if (marker.startsWith('%')) return 'percent'
  if (lower === 'cpf') return 'cpf'
  if (lower === 'telefone') return 'telefone'
  if (lower === 'cep') return 'cep'
  return 'text'
}

// Remove o prefixo especial pro label ficar bonito
function getLabel(marker) {
 return marker.replace(/^[$~§!%]/, '').toUpperCase()
}

// Máscaras de formatação
function applyMask(type, value) {
  const digits = value.replace(/\D/g, '')

  switch (type) {
    case 'cpf':
      return digits
        .slice(0, 11)
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2')

    case 'telefone':
      return digits
        .slice(0, 11)
        .replace(/(\d{2})(\d)/, '($1) $2')
        .replace(/(\d{5})(\d{1,4})$/, '$1-$2')

    case 'cep':
      return digits
        .slice(0, 8)
        .replace(/(\d{5})(\d{1,3})$/, '$1-$2')

    case 'currency':
      const number = (parseInt(digits || '0') / 100).toFixed(2)
      return 'R$ ' + number.replace('.', ',').replace(/(\d)(?=(\d{3})+,)/g, '$1.')

    case 'percent':
  const percentDigits = value.replace(/[^\d,.]/, '')
  return percentDigits + '%'

    case 'date':
      return digits
        .slice(0, 8)
        .replace(/(\d{2})(\d)/, '$1/$2')
        .replace(/(\d{2})(\d)/, '$1/$2')

    case 'process':
      return digits
        .slice(0, 20)
        .replace(/(\d{7})(\d)/, '$1-$2')
        .replace(/(\d{2})(\d)/, '$1.$2')
        .replace(/(\d{4})(\d)/, '$1.$2')
        .replace(/(\d{1})(\d)/, '$1.$2')

    default:
      return value
  }
}

// Placeholder por tipo
function getPlaceholder(type) {
  switch (type) {
    case 'cpf': return '000.000.000-00'
    case 'telefone': return '(00) 00000-0000'
    case 'cep': return '00000-000'
    case 'currency': return 'R$ 0,00'
    case 'percent': return '0%'
    case 'date': return 'DD/MM/AAAA'
    case 'process': return '0000000-00.0000.0.00.0000'
    case 'law': return 'Ex: Art. 5º, CF/88'
    default: return 'Digite aqui...'
  }
}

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
    const type = getFieldType(marker)
    const formatted = applyMask(type, value)
    setValores(prev => ({ ...prev, [marker]: formatted }))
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
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-10">
      <div className="bg-white rounded-2xl shadow-lg p-10 w-full max-w-lg">

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-blue-700">JuriDoc</h1>
          <p className="text-gray-500 mt-1">Preencha os campos do documento</p>
        </div>

        <div className="space-y-5">
          {markers.map(marker => {
            const type = getFieldType(marker)
            const label = getLabel(marker)
            const placeholder = getPlaceholder(type)

            return (
              <div key={marker}>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  {label}
                </label>
                <input
                  type="text"
                  value={valores[marker]}
                  onChange={(e) => handleValor(marker, e.target.value)}
                  placeholder={placeholder}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition"
                />
                <label className="flex items-center gap-2 mt-1 text-xs text-gray-500 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={camposParaSalvar[marker]}
                    onChange={() => handleCheckbox(marker)}
                    className="accent-blue-600"
                  />
                  Salvar no cadastro
                </label>
              </div>
            )
          })}
        </div>

        <div className="flex gap-3 mt-8">
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-semibold py-3 rounded-xl transition-colors"
          >
            {loading ? 'Gerando...' : 'Gerar Documento'}
          </button>
          <button
            onClick={onReset}
            className="px-5 bg-gray-100 hover:bg-gray-200 text-gray-600 font-semibold py-3 rounded-xl transition-colors"
          >
            Voltar
          </button>
        </div>

      </div>
    </div>
  )
}

export default FillForm