import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAashramParticipant extends Document {
  aashramId: string;
  sequence: number;
  name: string;
  age: number;
  city: string;
  phone: string;
  teamPhaseOne: string;
  teamPhaseTwo: string;
  createdAt: Date;
  updatedAt: Date;
}

const AashramParticipantSchema = new Schema<IAashramParticipant>(
  {
    aashramId: { type: String, required: true, unique: true },
    sequence: { type: Number, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 0, max: 120 },
    city: { type: String, required: true, trim: true },
    phone: { type: String, required: true, unique: true, trim: true },
    teamPhaseOne: { type: String, required: true },
    teamPhaseTwo: { type: String, required: true },
  },
  { timestamps: true, collection: 'aashram_participants' }
);

export const AashramParticipant: Model<IAashramParticipant> =
  mongoose.models.AashramParticipant ||
  mongoose.model<IAashramParticipant>('AashramParticipant', AashramParticipantSchema);

export default AashramParticipant;
