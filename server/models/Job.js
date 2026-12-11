const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    employer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    category: {
      type: String,
      required: true,
    },

    locality: {
      type: String,
      required: true,
    },

    exactAddress: {
      type: String,
      required: true,
    },

    contactPhone: {
      type: String,
      required: true,
    },

    workDate: {
      type: String,
      required: true,
    },

    startTime: {
      type: String,
      required: true,
    },

    endTime: {
      type: String,
      default: "",
    },

    payAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    totalVacancies: {
      type: Number,
      required: true,
      min: 1,
    },

    filledVacancies: {
      type: Number,
      default: 0,
      min: 0,
    },

    status: {
      type: String,
      enum: ["open", "closed"],
      default: "open",
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Job", jobSchema);
