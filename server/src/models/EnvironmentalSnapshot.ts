import mongoose, { Schema } from "mongoose";
import type { NormalizedEnvironmentalReport } from "../schemas/environmentalSchemas.js";

export interface EnvironmentalSnapshotDoc {
  locationKey: string;
  payload: NormalizedEnvironmentalReport;
  fetchedAt: Date;
  expiresAt: Date;
}

const environmentalSnapshotSchema = new Schema<EnvironmentalSnapshotDoc>(
  {
    locationKey: { type: String, required: true, unique: true, index: true },
    payload: { type: Schema.Types.Mixed, required: true },
    fetchedAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { versionKey: false }
);

export const EnvironmentalSnapshotModel = mongoose.model<EnvironmentalSnapshotDoc>(
  "EnvironmentalSnapshot",
  environmentalSnapshotSchema
);
