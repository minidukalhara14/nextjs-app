import mongoose, { Schema, Model, models } from "mongoose";

export interface IUser {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  isAdmin: boolean;
  isblocked: boolean;
  isEmailVerified: boolean;
  image?: string;
}

const userSchema = new Schema<IUser>({
  email: {
    type: String,
    required: true,
    unique: true,
  },
  firstName: {
    type: String,
    required: true,
    unique: false,
  },
  lastName: {
    type: String,
    required: true,
    unique: false,
  },
  password: {
    type: String,
    required: true,
  },
  isAdmin: {
    type: Boolean,
    required: true,
    default: false,
  },
  isblocked: {
    type: Boolean,
    required: true,
    default: false,
  },
  isEmailVerified: {
    type: Boolean,
    required: true,
    default: false,
  },
  image: {
    type: String,
    default: "/images/defaultProfile.png",
  },
});

const User: Model<IUser> =
  models.User || mongoose.model<IUser>("User", userSchema);

export default User;