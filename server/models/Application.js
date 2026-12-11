const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },

    worker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    employer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    workDate: {
      type: String,
      required: true,
    },

    note: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["pending", "accepted", "declined", "completed"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  },
);

// Prevent the same worker from applying twice to one job
applicationSchema.index({ job: 1, worker: 1 }, { unique: true });

// Prevent a worker from being accepted for two jobs on the same date
applicationSchema.index(
  { worker: 1, workDate: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "accepted" },
  },
);

module.exports = mongoose.model("Application", applicationSchema);
