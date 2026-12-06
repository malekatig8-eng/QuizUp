import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["player", "admin"], default: "player" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

userSchema.index({ username: 1 }, { unique: true, collation: { locale: "en", strength: 2 } });

const User = mongoose.models.User || mongoose.model("User", userSchema);

export function toPublicUser(user) {
  return {
    id: user._id.toString(),
    username: user.username,
    email: user.email,
    role: user.role === "admin" ? "admin" : "player",
    active: user.active !== false,
  };
}

export default User;
