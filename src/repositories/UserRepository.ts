import User, { IUser } from "@/models/User";
import { connectDB } from "@/lib/mongodb";

export type CreateUserData = Pick<IUser, "name" | "email" | "role" | "provider"> &
  Partial<Pick<IUser, "avatarUrl">> & { password?: string };

export type UpdateUserData = Partial<
  Pick<IUser, "name" | "email" | "role" | "avatarUrl" | "provider">
> & { password?: string };

export class UserRepository {
  static async findAll(limit: number = 20, skip: number = 0): Promise<IUser[]> {
    await connectDB();
    return User.find().sort({ createdAt: -1 }).skip(skip).limit(limit).exec();
  }

  static async findById(id: string): Promise<IUser | null> {
    await connectDB();
    return User.findById(id).exec();
  }

  static async findByEmail(email: string): Promise<IUser | null> {
    await connectDB();
    return User.findOne({ email: email.toLowerCase().trim() }).exec();
  }

  static async create(data: CreateUserData): Promise<IUser> {
    await connectDB();
    const user = new User(data);
    return user.save();
  }

  static async updateById(id: string, data: UpdateUserData): Promise<IUser | null> {
    await connectDB();
    return User.findByIdAndUpdate(id, { $set: data }, { new: true }).exec();
  }

  static async deleteById(id: string): Promise<IUser | null> {
    await connectDB();
    return User.findByIdAndDelete(id).exec();
  }
}
