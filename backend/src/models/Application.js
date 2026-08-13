const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Application name is required"],
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    repoUrl: {
      type: String,
      default: "",
      trim: true,
    },
    environment: {
      type: String,
      enum: ["development", "staging", "production"],
      default: "development",
    },
    deploymentStatus: {
      type: String,
      enum: ["not_deployed", "in_progress", "success", "failed"],
      default: "not_deployed",
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    department: {
      type: String,
      default: "General",
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Application", applicationSchema);
