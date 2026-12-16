import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IAashramAttendance extends Document {
  participant: Types.ObjectId;
  aashramId: string;
  name: string;
  phone: string;
  age: number;
  city: string;
  team: string;
  date: string; // YYYY-MM-DD, IST
  time: string; // HH:mm, IST
  session: string; // session slug
  createdAt: Date;
}

const AashramAttendanceSchema = new Schema<IAashramAttendance>(
  {
    participant: { type: Schema.Types.ObjectId, ref: 'AashramParticipant', required: true },
    aashramId: { type: String, required: true },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    age: { type: Number, required: true },
    city: { type: String, required: true },
    team: { type: String, required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    session: { type: String, required: true },
  },
  { timestamps: true, collection: 'aashram_attendance' }
);

AashramAttendanceSchema.index({ participant: 1, date: 1, session: 1 }, { unique: true });
AashramAttendanceSchema.index({ date: 1, session: 1, team: 1 });

export const AashramAttendance: Model<IAashramAttendance> =
  mongoose.models.AashramAttendance ||
  mongoose.model<IAashramAttendance>('AashramAttendance', AashramAttendanceSchema);

export default AashramAttendance;
