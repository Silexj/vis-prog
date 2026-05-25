export interface DocumentData {
  id: string
  name: string
  createdAt: string
  updatedAt: string
  rowsCount: number
  columnsCount: number
  cells: Record<string, string>
  ownerId: string
}

const STORAGE_KEY = 'spreadsheet_documents'
const CURRENT_USER_ID = 'mock-user-id'

function getStoredDocuments(): DocumentData[] {
  const data = localStorage.getItem(STORAGE_KEY)
  if (!data) {
    const defaultDoc: DocumentData = {
      id: 'default-doc',
      name: 'Моя первая таблица',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      rowsCount: 100,
      columnsCount: 26,
      cells: {
        A1: '10',
        B1: '20',
        C1: '=A1+B1',
      },
      ownerId: CURRENT_USER_ID,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify([defaultDoc]))
    return [defaultDoc]
  }
  return JSON.parse(data)
}

function saveStoredDocuments(docs: DocumentData[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(docs))
}

export const documentService = {
  getDocuments(): DocumentData[] {
    return getStoredDocuments().filter((doc) => doc.ownerId === CURRENT_USER_ID)
  },

  getDocument(id: string): DocumentData | null {
    const doc = getStoredDocuments().find((d) => d.id === id && d.ownerId === CURRENT_USER_ID)
    return doc || null
  },

  createDocument(name: string, rowsCount: number, columnsCount: number): DocumentData {
    const docs = getStoredDocuments()
    const newDoc: DocumentData = {
      id: Math.random().toString(36).substring(2, 9),
      name: name.trim() || 'Без названия',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      rowsCount,
      columnsCount,
      cells: {},
      ownerId: CURRENT_USER_ID,
    }
    docs.push(newDoc)
    saveStoredDocuments(docs)
    return newDoc
  },

  updateDocument(id: string, updates: Partial<Omit<DocumentData, 'id' | 'createdAt' | 'ownerId'>>): DocumentData {
    const docs = getStoredDocuments()
    const index = docs.findIndex((d) => d.id === id && d.ownerId === CURRENT_USER_ID)
    if (index === -1) {
      throw new Error('Document not found')
    }

    const updatedDoc = {
      ...docs[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    }
    docs[index] = updatedDoc
    saveStoredDocuments(docs)
    return updatedDoc
  },

  deleteDocument(id: string): void {
    const docs = getStoredDocuments()
    const filtered = docs.filter((d) => !(d.id === id && d.ownerId === CURRENT_USER_ID))
    saveStoredDocuments(filtered)
  },

  duplicateDocument(id: string): DocumentData {
    const docs = getStoredDocuments()
    const doc = docs.find((d) => d.id === id && d.ownerId === CURRENT_USER_ID)
    if (!doc) {
      throw new Error('Document not found')
    }

    const duplicated: DocumentData = {
      ...doc,
      id: Math.random().toString(36).substring(2, 9),
      name: `${doc.name} (копия)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    docs.push(duplicated)
    saveStoredDocuments(docs)
    return duplicated
  },
}
