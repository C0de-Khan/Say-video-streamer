import mongoose, { Document, Model, Schema } from "mongoose";

export interface IFriendship extends Document {
  userId1: mongoose.Types.ObjectId;
  userId2: mongoose.Types.ObjectId;
  status: "PENDING" | "ACCEPTED" | "BLOCKED";
  createdAt: Date;
  updatedAt: Date;
}

const FriendshipSchema: Schema<IFriendship> = new mongoose.Schema(
  {
    // Quy ước ngầm định ở tầng logic (Service): 
    // userId1 luôn là chuỗi ObjectId có giá trị nhỏ hơn userId2
    userId1: { 
      type: Schema.Types.ObjectId, 
      ref: "User", 
      required: true 
    },
    userId2: { 
      type: Schema.Types.ObjectId, 
      ref: "User", 
      required: true 
    },
    status: {
      type: String,
      enum: ["PENDING", "ACCEPTED", "BLOCKED"],
      default: "PENDING",
    },
  },
  { timestamps: true }
);

// 1. Compound Index: Đảm bảo cặp ID này là duy nhất, tránh tạo 2 request trùng lặp
FriendshipSchema.index({ userId1: 1, userId2: 1 }, { unique: true });

// 2. Index phụ để tối ưu query tìm danh sách bạn bè / lời mời kết bạn của 1 người bất kỳ
// Cần tạo cả 2 vì User có thể nằm ở cột userId1 hoặc userId2
FriendshipSchema.index({ userId1: 1, status: 1 });
FriendshipSchema.index({ userId2: 1, status: 1 });

const Friendship: Model<IFriendship> =
  mongoose.models.Friendship || mongoose.model<IFriendship>("Friendship", FriendshipSchema);

export default Friendship;