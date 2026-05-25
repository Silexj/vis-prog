import { useState } from 'react'
import { Dashboard } from './components/Dashboard'
import { Spreadsheet } from './components/Spreadsheet'

function App() {
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null)

  if (!selectedDocId) {
    return <Dashboard onSelectDocument={setSelectedDocId} />
  }

  return (
    <Spreadsheet
      documentId={selectedDocId}
      onBack={() => setSelectedDocId(null)}
    />
  )
}

export default App
