import { Schema, model, models, type Model, type Types } from "mongoose";

export interface ITrack {
  _id: Types.ObjectId;
  artist: Types.ObjectId;
  album: Types.ObjectId | null;
  title: string;
  duration: number;
  trackNumber: number;
  audioUrl: string;
  coverUrl: string;
  playCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const trackSchema = new Schema<ITrack>(
  {
    artist: {
      type: Schema.Types.ObjectId,
      ref: "Artist",
      required: true,
      index: true,
    },
    album: {
      type: Schema.Types.ObjectId,
      ref: "Album",
      default: null,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    duration: { type: Number, required: true, min: 1, max: 36000 },
    trackNumber: { type: Number, required: true, min: 1 },
    audioUrl: { type: String, required: true, trim: true },
    coverUrl: { type: String, default: "" },
    playCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

trackSchema.index({ album: 1, trackNumber: 1 });
trackSchema.index({ title: "text" });
trackSchema.index({ title: 1 });
trackSchema.index({ playCount: -1 });
trackSchema.index({ createdAt: -1 });

export const Track: Model<ITrack> =
  (models.Track as Model<ITrack>) || model<ITrack>("Track", trackSchema);
