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
    memberStatus: {
      type: String,
      enum: ["active", "inactive"],
      default: "inactive"
    },
    ticketNumber: {
      type: String,
      default: "none assigned",
      trim: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);