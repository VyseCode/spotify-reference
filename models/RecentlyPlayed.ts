import { Schema, model, models, type Model, type Types } from "mongoose";

export interface IRecentlyPlayed {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  track: Types.ObjectId;
  playedAt: Date;
}

const recentlyPlayedSchema = new Schema<IRecentlyPlayed>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    track: {
      type: Schema.Types.ObjectId,
      ref: "Track",
      required: true,
      index: true,
    },
    playedAt: { type: Date, default: Date.now },
  },
  { timestamps: false },
);

recentlyPlayedSchema.index({ user: 1, track: 1 }, { unique: true });
recentlyPlayedSchema.index({ user: 1, playedAt: -1 });

export const RecentlyPlayed: Model<IRecentlyPlayed> =
  (models.RecentlyPlayed as Model<IRecentlyPlayed>) ||
  model<IRecentlyPlayed>("RecentlyPlayed", recentlyPlayedSchema);
