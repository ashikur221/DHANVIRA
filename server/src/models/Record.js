import mongoose from 'mongoose'

// Generic per-user document store. `collection` mirrors the frontend db keys;
// `docId` mirrors the frontend record id; `data` holds the full payload.
const recordSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    collection: { type: String, required: true, index: true },
    docId: { type: String, required: true },
    data: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
)

recordSchema.index({ userId: 1, collection: 1, docId: 1 }, { unique: true })

export const Record = mongoose.model('Record', recordSchema)
