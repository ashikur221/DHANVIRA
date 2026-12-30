import { Router } from 'express'
import { Record } from '../models/Record.js'
import { authRequired } from '../utils/tokens.js'

export const collectionsRouter = Router()
collectionsRouter.use(authRequired)

// Whitelist mirroring the frontend db collections (+ 'settings' as a singleton doc)
export const COLLECTIONS = new Set([
  'transactions', 'accounts', 'businesses', 'customers', 'suppliers',
  'ledgerEntries', 'cashbookEntries', 'assets', 'liabilities',
  'budgets', 'goals', 'notifications', 'familyMembers', 'familyActivity',
  'familyBudgets', 'tasks', 'settings',
])

// ---- bulk sync endpoints (must be registered before /:collection routes) ----

// GET /data/sync/dump — full db dump for the user
async function syncGet(req, res) {
  try {
    const docs = await Record.find({ userId: req.userId }).select('collection docId data -_id').lean()
    const db = {}
    docs.forEach(({ collection, docId, data }) => {
      if (!db[collection]) db[collection] = collection === 'settings' ? data : []
      if (collection !== 'settings') db[collection].push(data)
    })
    res.json(db)
  } catch {
    res.status(500).json({ error: 'Sync failed' })
  }
}
collectionsRouter.get('/sync/dump', syncGet)

// PUT /data/sync/dump — full replace of the user's db (last-write-wins)
async function syncPut(req, res) {
  try {
    const payload = req.body?.db
    if (!payload || typeof payload !== 'object') {
      return res.status(400).json({ error: 'db object required' })
    }
    const docs = []
    for (const [collection, value] of Object.entries(payload)) {
      if (!COLLECTIONS.has(collection)) continue
      if (collection === 'settings') {
        docs.push({ userId: req.userId, collection, docId: 'settings', data: value })
        continue
      }
      if (!Array.isArray(value)) continue
      value.forEach((item) => {
        const docId = item?.id != null ? String(item.id) : null
        if (docId != null) docs.push({ userId: req.userId, collection, docId, data: item })
      })
    }
    await Record.deleteMany({ userId: req.userId })
    if (docs.length) await Record.insertMany(docs)
    res.json({ ok: true, records: docs.length })
  } catch {
    res.status(500).json({ error: 'Sync failed' })
  }
}
collectionsRouter.put('/sync/dump', syncPut)

// ---- per-collection CRUD ----

const checkCollection = (req, res, next) => {
  if (!COLLECTIONS.has(req.params.collection)) {
    return res.status(404).json({ error: 'Unknown collection' })
  }
  next()
}

// GET /data/:collection — list docs for the user
async function list(req, res) {
  try {
    const docs = await Record.find({ userId: req.userId, collection: req.params.collection })
      .select('docId data -_id')
      .lean()
    if (req.params.collection === 'settings') {
      // settings is a singleton object, not a list
      return res.json(docs[0]?.data || {})
    }
    res.json(docs.map((d) => d.data))
  } catch {
    res.status(500).json({ error: 'Failed to load collection' })
  }
}
collectionsRouter.get('/:collection', checkCollection, list)

// PUT /data/:collection/:docId — upsert a single doc
async function upsert(req, res) {
  try {
    const { data } = req.body || {}
    if (data == null || typeof data !== 'object') {
      return res.status(400).json({ error: 'data object required' })
    }
    await Record.findOneAndUpdate(
      { userId: req.userId, collection: req.params.collection, docId: req.params.docId },
      { $set: { data } },
      { upsert: true, new: true }
    )
    res.json({ ok: true })
  } catch {
    res.status(500).json({ error: 'Failed to save record' })
  }
}
collectionsRouter.put('/:collection/:docId', checkCollection, upsert)

// DELETE /data/:collection/:docId
async function remove(req, res) {
  try {
    await Record.deleteOne({
      userId: req.userId,
      collection: req.params.collection,
      docId: req.params.docId,
    })
    res.json({ ok: true })
  } catch {
    res.status(500).json({ error: 'Failed to delete record' })
  }
}
collectionsRouter.delete('/:collection/:docId', checkCollection, remove)
