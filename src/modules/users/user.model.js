import bcrypt from "bcryptjs";
import mongoose from "mongoose";

export const USER_ROLES = Object.freeze({
  CLIENT: "CLIENT",
  PROVIDER: "PROVIDER",
  ADMIN: "ADMIN",
});

const addressSchema = new mongoose.Schema(
  {
    street: { type: String, trim: true },
    postalCode: { type: String, trim: true },
    city: { type: String, trim: true },
    country: { type: String, trim: true, default: "France" },
  },
  { _id: false },
);

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    dateOfBirth: Date,
    gender: {
      type: String,
      enum: ["FEMALE", "MALE", "NON_BINARY", "OTHER", "NOT_SPECIFIED"],
      default: "NOT_SPECIFIED",
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 255,
      index: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false,
    },
    photo: {
      type: String,
      trim: true,
    },
    city: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    address: addressSchema,
    role: {
      type: String,
      enum: Object.values(USER_ROLES),
      default: USER_ROLES.CLIENT,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    notificationsEnabled: {
      type: Boolean,
      default: true,
    },
    passwordChangedAt: Date,
    emailVerifiedAt: Date,
    emailVerificationPending: {
      type: Boolean,
      default: false,
    },
    emailVerificationTokenHash: {
      type: String,
      select: false,
    },
    emailVerificationExpiresAt: {
      type: Date,
      select: false,
    },
    tokenVersion: {
      type: Number,
      min: 0,
      default: 0,
      select: false,
    },
    passwordResetTokenHash: {
      type: String,
      select: false,
    },
    passwordResetExpiresAt: {
      type: Date,
      select: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_document, returnedObject) {
        delete returnedObject.password;
        delete returnedObject.tokenVersion;
        delete returnedObject.passwordResetTokenHash;
        delete returnedObject.passwordResetExpiresAt;
        delete returnedObject.emailVerificationTokenHash;
        delete returnedObject.emailVerificationExpiresAt;
        delete returnedObject.__v;
        return returnedObject;
      },
    },
  },
);

userSchema.pre("save", async function hashPassword() {
  if (!this.isModified("password")) {
    return;
  }

  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

export const User = mongoose.model("User", userSchema);
