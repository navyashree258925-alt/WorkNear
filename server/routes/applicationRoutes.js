const express = require("express");

const Application = require("../models/Application");
const Job = require("../models/Job");

const { protect, requireRole } = require("../middleware/auth");

const router = express.Router();

// WORKER APPLIES FOR A JOB
router.post("/", protect, requireRole("worker"), async (req, res) => {
  try {
    const { jobId, note } = req.body;

    if (!jobId) {
      return res.status(400).json({
        message: "jobId is required",
      });
    }

    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    if (job.status !== "open" || job.filledVacancies >= job.totalVacancies) {
      return res.status(400).json({
        message: "This job is already closed or all vacancies are filled",
      });
    }

    // Check whether worker already has an accepted job on this date
    const sameDayAccepted = await Application.findOne({
      worker: req.user.id,
      workDate: job.workDate,
      status: "accepted",
    });

    if (sameDayAccepted) {
      return res.status(409).json({
        message: `You already have an accepted job on ${job.workDate}. You cannot take two jobs on the same date.`,
      });
    }

    const application = await Application.create({
      job: job._id,
      worker: req.user.id,
      employer: job.employer,
      workDate: job.workDate,
      note: note || "",
      status: "pending",
    });

    res.status(201).json(application);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "You have already applied for this job",
      });
    }

    res.status(500).json({
      message: "Failed to submit application",
      error: error.message,
    });
  }
});

// WORKER VIEWS THEIR APPLICATIONS
router.get("/my", protect, requireRole("worker"), async (req, res) => {
  try {
    const apps = await Application.find({
      worker: req.user.id,
    })
      .populate({
        path: "job",
        populate: {
          path: "employer",
          select: "name",
        },
      })
      .sort({ createdAt: -1 });

    const sanitized = apps.map((app) => {
      const obj = app.toObject();

      // Hide employer contact details until application is accepted or completed
      if (
        obj.job &&
        obj.status !== "accepted" &&
        obj.status !== "completed"
      ) {
        delete obj.job.exactAddress;
        delete obj.job.contactPhone;
      }

      return obj;
    });

    res.json(sanitized);
  } catch (error) {
    res.status(500).json({
      message: "Failed to load your applications",
    });
  }
});

// EMPLOYER VIEWS APPLICANTS FOR THEIR JOB
router.get(
  "/job/:jobId",
  protect,
  requireRole("employer"),
  async (req, res) => {
    try {
      const job = await Job.findOne({
        _id: req.params.jobId,
        employer: req.user.id,
      });

      if (!job) {
        return res.status(404).json({
          message: "Job not found or unauthorized",
        });
      }

      const apps = await Application.find({
        job: job._id,
      })
        .populate("worker", "name area phone")
        .sort({ status: 1, createdAt: 1 });

      res.json(apps);
    } catch (error) {
      res.status(500).json({
        message: "Failed to load applicants",
      });
    }
  },
);

// EMPLOYER ACCEPTS A WORKER
router.patch(
  "/:id/accept",
  protect,
  requireRole("employer"),
  async (req, res) => {
    let incrementedJobId = null;

    try {
      const application = await Application.findById(req.params.id);

      if (!application) {
        return res.status(404).json({
          message: "Application not found",
        });
      }

      if (application.employer.toString() !== req.user.id) {
        return res.status(403).json({
          message: "Unauthorized to manage this application",
        });
      }

      if (application.status !== "pending") {
        return res.status(400).json({
          message: `Application is already ${application.status}`,
        });
      }

      // Check if worker already has another accepted job on this date
      const conflict = await Application.findOne({
        worker: application.worker,
        workDate: application.workDate,
        status: "accepted",
      });

      if (conflict) {
        return res.status(409).json({
          message: `Worker already has another accepted job on ${application.workDate}`,
        });
      }

      // Atomically claim one available vacancy
      const updatedJob = await Job.findOneAndUpdate(
        {
          _id: application.job,
          employer: req.user.id,
          status: "open",
          $expr: {
            $lt: ["$filledVacancies", "$totalVacancies"],
          },
        },
        {
          $inc: { filledVacancies: 1 },
        },
        {
          new: true,
        },
      );

      if (!updatedJob) {
        return res.status(400).json({
          message: "Job is closed or all vacancies are already filled",
        });
      }

      incrementedJobId = updatedJob._id;

      // Accept the application
      application.status = "accepted";
      await application.save();

      // Close job when all vacancies are filled
      if (updatedJob.filledVacancies >= updatedJob.totalVacancies) {
        updatedJob.status = "closed";
        await updatedJob.save();

        // Decline all remaining pending applications
        await Application.updateMany(
          {
            job: updatedJob._id,
            status: "pending",
          },
          {
            $set: { status: "declined" },
          },
        );
      }

      res.json({
        message:
          updatedJob.status === "closed"
            ? "Worker accepted! All vacancies are now filled and the job has been automatically closed."
            : "Worker accepted! Employer contact details are now unlocked for this worker.",
        application,
        job: updatedJob,
      });
    } catch (error) {
      // Roll back vacancy increment if a duplicate accepted-job
      // database index prevents this worker from being accepted.
      if (incrementedJobId && error.code === 11000) {
        await Job.updateOne(
          {
            _id: incrementedJobId,
            filledVacancies: { $gt: 0 },
          },
          {
            $inc: { filledVacancies: -1 },
            $set: { status: "open" },
          },
        );

        return res.status(409).json({
          message: "Worker was just accepted for another job on the same date",
        });
      }

      res.status(500).json({
        message: "Failed to accept application",
        error: error.message,
      });
    }
  },
);

// EMPLOYER DECLINES A WORKER
router.patch(
  "/:id/decline",
  protect,
  requireRole("employer"),
  async (req, res) => {
    try {
      const application = await Application.findById(req.params.id);

      if (!application) {
        return res.status(404).json({
          message: "Application not found",
        });
      }

      if (application.employer.toString() !== req.user.id) {
        return res.status(403).json({
          message: "Unauthorized to manage this application",
        });
      }

      if (application.status !== "pending") {
        return res.status(400).json({
          message: `Application is already ${application.status}`,
        });
      }

      application.status = "declined";
      await application.save();

      res.json({
        message: "Application declined",
        application,
      });
    } catch (error) {
      res.status(500).json({
        message: "Failed to decline application",
      });
    }
  },
);

// EMPLOYER MARKS AN ACCEPTED APPLICATION AS COMPLETED
router.patch(
  "/:id/complete",
  protect,
  requireRole("employer"),
  async (req, res) => {
    try {
      const application = await Application.findById(req.params.id);

      if (!application) {
        return res.status(404).json({
          message: "Application not found",
        });
      }

      if (application.employer.toString() !== req.user.id) {
        return res.status(403).json({
          message: "Unauthorized to manage this application",
        });
      }

      if (application.status !== "accepted") {
        return res.status(400).json({
          message: "Only accepted applications can be marked as completed",
        });
      }

      application.status = "completed";
      await application.save();

      res.json({
        message: "Job marked as completed for this worker.",
        application,
      });
    } catch (error) {
      res.status(500).json({
        message: "Failed to mark application as completed",
      });
    }
  },
);

module.exports = router;
