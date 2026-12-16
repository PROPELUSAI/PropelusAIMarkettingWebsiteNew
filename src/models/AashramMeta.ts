import mongoose, { Schema, Document, Model } from 'mongoose';

/**
 * Single key value store for the Aashram system:
 * key "counter" holds the registration sequence,
 * key "settings" holds report emails,
 * keys "report:YYYY-MM-DD:slot" mark reports already sent.
 */
export interface IAashramMeta extends Document {
  key: string;
  seq?: number;
  reportEmails?: string[];
  sentAt?: Date;
}

const AashramMetaSchema = new Schema<IAashramMeta>(
  {
    key: { type: String, required: true, unique: true },
    seq: { type: Number },
    reportEmails: { type: [String], default: undefined },
    sentAt: { type: Date },
  },
  { timestamps: true, collection: 'aashram_meta' }
);

export const AashramMeta: Model<IAashramMeta> =
  mongoose.models.AashramMeta || mongoose.model<IAashramMeta>('AashramMeta', AashramMetaSchema);

export default AashramMeta;
