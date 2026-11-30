const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    userType: {
      type: String,
      enum: ["user", "admin"],
      default: "user"
    },
    group: {
      type: String,
      enum: ["Red", "Yellow", "Red Guest", "Yellow Guest", null],
      default: null
    },
    memberStatus: {
      type: String,
      enum: ["active", "inactive"],
      default: "inactive"
    },
    ticketNumber: {
      type: String,
      default: undefined,
      trim: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);