import { UserRepository, CreateUserData, UpdateUserData } from "@/repositories/UserRepository";
import { IUser } from "@/models/User";

export class UserService {
  static async getAllUsers(limit?: number, skip?: number): Promise<IUser[]> {
    return UserRepository.findAll(limit, skip);
  }

  static async getUserById(id: string): Promise<IUser | null> {
    return UserRepository.findById(id);
  }

  static async createUser(data: CreateUserData): Promise<IUser> {
    // Check for duplicate email before inserting
    const existing = await UserRepository.findByEmail(data.email);
    if (existing) {
      throw Object.assign(new Error("Email already exists"), { code: "DUPLICATE_EMAIL" });
    }
    return UserRepository.create(data);
  }

  static async updateUser(id: string, data: UpdateUserData): Promise<IUser | null> {
    // If email is being changed, ensure it is not taken
    if (data.email) {
      const existing = await UserRepository.findByEmail(data.email);
      if (existing && String(existing._id) !== id) {
        throw Object.assign(new Error("Email already exists"), { code: "DUPLICATE_EMAIL" });
      }
    }
    return UserRepository.updateById(id, data);
  }

  static async deleteUser(id: string): Promise<IUser | null> {
    return UserRepository.deleteById(id);
  }
}
