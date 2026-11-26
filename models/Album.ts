import { Schema, model, models, type Model, type Types } from "mongoose";

export interface IAlbum {
  _id: Types.ObjectId;
  artist: Types.ObjectId;
  title: string;
  releaseYear: number;
  coverUrl: string;
  tracksCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const albumSchema = new Schema<IAlbum>(
  {
    artist: {
      type: Schema.Types.ObjectId,
      ref: "Artist",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    releaseYear: { type: Number, required: true, min: 1900, max: 2100 },
    coverUrl: { type: String, default: "" },
    tracksCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

albumSchema.index({ artist: 1, createdAt: -1 });
albumSchema.index({ title: "text" });
albumSchema.index({ title: 1 });
albumSchema.index({ releaseYear: -1 });
albumSchema.index({ createdAt: -1 });

export const Album: Model<IAlbum> =
  (models.Album as Model<IAlbum>) || model<IAlbum>("Album", albumSchema);
