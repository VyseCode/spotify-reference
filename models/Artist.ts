import { Schema, model, models, type Model, type Types } from "mongoose";

export interface IArtist {
  _id: Types.ObjectId;
  owner: Types.ObjectId;
  name: string;
  bio: string;
  avatarUrl: string;
  coverUrl: string;
  genres: string[];
  followersCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const artistSchema = new Schema<IArtist>(
  {
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    bio: { type: String, default: "", maxlength: 1000 },
    avatarUrl: { type: String, default: "" },
    coverUrl: { type: String, default: "" },
    genres: { type: [String], default: [] },
    followersCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

artistSchema.index({ name: "text", bio: "text", genres: "text" });
artistSchema.index({ name: 1 });
artistSchema.index({ followersCount: -1, name: 1 });

export const Artist: Model<IArtist> =
  (models.Artist as Model<IArtist>) ||
  model<IArtist>("Artist", artistSchema);
