import { useState } from 'react'
import UploadTemplate from './pages/UploadTemplate'
import FillForm from './pages/FillForm'

function App() {
  const [templateData, setTemplateData] = useState(null)

  return (
    <div>
      {!templateData 
        ? <UploadTemplate onUpload={setTemplateData} />
        : <FillForm templateData={templateData} onReset={() => setTemplateData(null)} />
      }
    </div>
  )
}

export default App