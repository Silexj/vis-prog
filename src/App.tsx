import { useAppSelector, useAppDispatch } from './store/hooks'
import { setActiveDocumentId } from './store/documentsSlice'
import { Dashboard } from './components/Dashboard'
import { Spreadsheet } from './components/Spreadsheet'

function App() {
  const dispatch = useAppDispatch()
  const activeDocumentId = useAppSelector((state) => state.documents.activeDocumentId)

  if (!activeDocumentId) {
    return (
      <Dashboard
        onSelectDocument={(id) => dispatch(setActiveDocumentId(id))}
      />
    )
  }

  return (
    <Spreadsheet
      documentId={activeDocumentId}
      onBack={() => dispatch(setActiveDocumentId(null))}
    />
  )
}

export default App
