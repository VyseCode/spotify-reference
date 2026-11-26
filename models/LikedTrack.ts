import { Schema, model, models, type Model, type Types } from "mongoose";

export interface ILikedTrack {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  track: Types.ObjectId;
  createdAt: Date;
}

const likedTrackSchema = new Schema<ILikedTrack>(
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
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

likedTrackSchema.index({ user: 1, track: 1 }, { unique: true });
likedTrackSchema.index({ user: 1, createdAt: -1 });

export const LikedTrack: Model<ILikedTrack> =
  (models.LikedTrack as Model<ILikedTrack>) ||
  model<ILikedTrack>("LikedTrack", likedTrackSchema);
