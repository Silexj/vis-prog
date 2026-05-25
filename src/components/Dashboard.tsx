import React, { useEffect, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { fetchDocumentsThunk } from '../store/documentsSlice'
import { documentService } from '../services/documentService'
import type { DocumentData } from '../services/documentService'

type DashboardProps = {
  onSelectDocument: (id: string) => void
}

export function Dashboard({ onSelectDocument }: DashboardProps) {
  const dispatch = useAppDispatch()
  const documents = useAppSelector((state) => state.documents.list)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const [newRows, setNewRows] = useState(100)
  const [newCols, setNewCols] = useState(26)
  const [editingDocId, setEditingDocId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState('')

  useEffect(() => {
    dispatch(fetchDocumentsThunk())
  }, [dispatch])

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    documentService.createDocument(newName, newRows, newCols)
    setIsModalOpen(false)
    setNewName('')
    setNewRows(100)
    setNewCols(26)
    dispatch(fetchDocumentsThunk())
  }

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Вы уверены, что хотите удалить документ "${name}"?`)) {
      documentService.deleteDocument(id)
      dispatch(fetchDocumentsThunk())
    }
  }

  const handleDuplicate = (id: string) => {
    documentService.duplicateDocument(id)
    dispatch(fetchDocumentsThunk())
  }

  const startRename = (doc: DocumentData) => {
    setEditingDocId(doc.id)
    setEditingName(doc.name)
  }

  const handleRename = (id: string) => {
    documentService.updateDocument(id, { name: editingName })
    setEditingDocId(null)
    dispatch(fetchDocumentsThunk())
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h2>Мои документы</h2>
        <button onClick={() => setIsModalOpen(true)} className="btn">
          Создать документ
        </button>
      </div>

      <div className="dashboard-grid">
        {documents.map((doc) => (
          <div key={doc.id} className="doc-card">
            <div>
              {editingDocId === doc.id ? (
                <div className="doc-rename-row">
                  <input
                    type="text"
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                  />
                  <button onClick={() => handleRename(doc.id)} className="btn">ОК</button>
                  <button onClick={() => setEditingDocId(null)} className="btn">Отмена</button>
                </div>
              ) : (
                <div className="doc-title-row">
                  <h3
                    onClick={() => onSelectDocument(doc.id)}
                    className="doc-title"
                  >
                    {doc.name}
                  </h3>
                  <button onClick={() => startRename(doc)} className="btn">
                    Переименовать
                  </button>
                </div>
              )}

              <p className="doc-info">
                Создан: {new Date(doc.createdAt).toLocaleString()}
              </p>
              <p className="doc-info">
                Изменен: {new Date(doc.updatedAt).toLocaleString()}
              </p>
              <p className="doc-info">
                Размер: {doc.rowsCount} строк × {doc.columnsCount} колонок
              </p>
            </div>

            <div className="doc-card-actions">
              <button
                onClick={() => onSelectDocument(doc.id)}
                className="btn btn-primary"
                style={{ flexGrow: 1 }}
              >
                Открыть
              </button>
              <button onClick={() => handleDuplicate(doc.id)} className="btn">
                Копировать
              </button>
              <button
                onClick={() => handleDelete(doc.id, doc.name)}
                className="btn btn-danger"
              >
                Удалить
              </button>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="modal-title">Новый документ</h3>
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>Название:</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                />
              </div>
              <div className="form-row">
                <div className="col">
                  <label>Строк:</label>
                  <input
                    type="number"
                    min={1}
                    max={1000}
                    value={newRows}
                    onChange={(e) => setNewRows(parseInt(e.target.value, 10))}
                  />
                </div>
                <div className="col">
                  <label>Колонок:</label>
                  <input
                    type="number"
                    min={1}
                    max={26}
                    value={newCols}
                    onChange={(e) => setNewCols(parseInt(e.target.value, 10))}
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn">
                  Отмена
                </button>
                <button type="submit" className="btn btn-primary">
                  Создать
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
