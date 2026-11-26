import { Schema, model, models, type Model, type Types } from "mongoose";

export interface IPlaylist {
  _id: Types.ObjectId;
  owner: Types.ObjectId;
  name: string;
  description: string;
  isPublic: boolean;
  tracks: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const playlistSchema = new Schema<IPlaylist>(
  {
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, default: "", maxlength: 500 },
    isPublic: { type: Boolean, default: false, index: true },
    tracks: { type: [Schema.Types.ObjectId], ref: "Track", default: [] },
  },
  { timestamps: true },
);

playlistSchema.index({ owner: 1, updatedAt: -1 });
playlistSchema.index({ isPublic: 1, updatedAt: -1 });
playlistSchema.index({ name: "text", description: "text" });
playlistSchema.index({ name: 1 });

export const Playlist: Model<IPlaylist> =
  (models.Playlist as Model<IPlaylist>) ||
  model<IPlaylist>("Playlist", playlistSchema);
