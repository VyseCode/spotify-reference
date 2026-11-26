import { Schema, model, models, type Model, type Types } from "mongoose";

export interface IFollow {
  _id: Types.ObjectId;
  follower: Types.ObjectId;
  artist: Types.ObjectId;
  createdAt: Date;
}

const followSchema = new Schema<IFollow>(
  {
    follower: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    artist: {
      type: Schema.Types.ObjectId,
      ref: "Artist",
      required: true,
      index: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

followSchema.index({ follower: 1, artist: 1 }, { unique: true });

export const Follow: Model<IFollow> =
  (models.Follow as Model<IFollow>) || model<IFollow>("Follow", followSchema);
