import mongoose, { Document, Model, Schema } from "mongoose";

export interface IFollow extends Document {
  followerId: mongoose.Types.ObjectId; // Người thực hiện hành động "Theo dõi"
  targetId: mongoose.Types.ObjectId;   // Người nhận hành động (Thay cho followee)
  createdAt: Date;
  updatedAt: Date;
}

const FollowSchema: Schema<IFollow> = new mongoose.Schema(
  {
    followerId: { 
        type: Schema.Types.ObjectId, 
        ref: 'User', 
        required: true 
    },
    targetId: { 
        type: Schema.Types.ObjectId, 
        ref: 'User', 
        required: true 
    }
  },
  { timestamps: true }
);

// 1. Compound Index: Đảm bảo một người không thể follow một mục tiêu nhiều lần
FollowSchema.index({ followerId: 1, targetId: 1 }, { unique: true });

// 2. Index để tìm danh sách người theo dõi của một ai đó (vd: targetId = Sơn Tùng)
FollowSchema.index({ targetId: 1, createdAt: -1 });

// 3. Index để tìm danh sách những người mà một ai đó đang theo dõi
FollowSchema.index({ followerId: 1, createdAt: -1 });

const Follow: Model<IFollow> =
  mongoose.models.Follow || mongoose.model<IFollow>("Follow", FollowSchema);

export default Follow;