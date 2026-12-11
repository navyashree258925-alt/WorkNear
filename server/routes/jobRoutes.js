const express = require("express");

const Job = require("../models/Job");
const Application = require("../models/Application");
const User = require("../models/User");

const { protect, optionalAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

const CATEGORY_MAP = {
  shop: "Shop Work",
  build: "Construction",
  clean: "Cleaning",
  delivery: "Delivery",
  event: "Event Work",
  garden: "Gardening",
  cook: "Cooking",
  paint: "Other",
  load: "Other",
};

function normalizeJobDoc(jobDoc) {
  const obj = typeof jobDoc.toObject === "function" ? jobDoc.toObject() : { ...jobDoc };
  return {
    ...obj,
    category: CATEGORY_MAP[obj.category] || obj.category || "Other",
    locality: obj.locality || obj.area || "",
    workDate: obj.workDate || obj.date || "",
    payAmount: obj.payAmount ?? obj.pay ?? 0,
    totalVacancies: obj.totalVacancies ?? obj.vacancies ?? 1,
    filledVacancies: obj.filledVacancies ?? obj.filled ?? 0,
    endTime: obj.endTime || "",
  };
}

// GET ALL JOBS
// Public users can see jobs, but not private contact details.

router.get("/", optionalAuth, async (req, res) => {
  try {
    const { search, locality, workDate, status, category } = req.query;

    const query = {};

    if (status && ["open", "closed"].includes(status)) {
      query.status = status;
    }

    if (workDate) {
      query.$or = [{ workDate }, { date: workDate }];
    }

    if (category && category !== "All") {
      const legacyKey = Object.keys(CATEGORY_MAP).find(
        (k) => CATEGORY_MAP[k] === category,
      );
      if (legacyKey) {
        query.category = { $in: [category, legacyKey] };
      } else {
        query.category = category;
      }
    }

    if (locality) {
      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { locality: { $regex: locality, $options: "i" } },
          { area: { $regex: locality, $options: "i" } },
        ],
      });
    }

    if (search) {
      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { title: { $regex: search, $options: "i" } },
          { description: { $regex: search, $options: "i" } },
          { locality: { $regex: search, $options: "i" } },
          { area: { $regex: search, $options: "i" } },
        ],
      });
    }

    const jobs = await Job.find(query)
      .select("-exactAddress -contactPhone -address")
      .populate("employer", "name area")
      .sort({ status: 1, workDate: 1, createdAt: -1 });

    let workerAppsByJob = {};
    let savedSet = new Set();

    if (req.user && req.user.role === "worker") {
      const [apps, workerUser] = await Promise.all([
        Application.find({ worker: req.user.id }).select("job status"),
        User.findById(req.user.id).select("savedJobs"),
      ]);

      apps.forEach((app) => {
        workerAppsByJob[app.job.toString()] = app.status;
      });

      (workerUser?.savedJobs || []).forEach((jid) => {
        savedSet.add(jid.toString());
      });
    }

    const result = jobs.map((job) => {
      const normalized = normalizeJobDoc(job);
      return {
        ...normalized,
        myApplicationStatus: workerAppsByJob[job._id.toString()] || null,
        isSaved: savedSet.has(job._id.toString()),
      };
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({
      message: "Failed to load jobs",
      error: error.message,
    });
  }
});

// GET WORKER'S SAVED JOBS
router.get(
  "/saved/mine",
  protect,
  requireRole("worker"),
  async (req, res) => {
    try {
      const workerUser = await User.findById(req.user.id).select("savedJobs");
      const savedIds = workerUser?.savedJobs || [];

      if (savedIds.length === 0) {
        return res.json([]);
      }

      const [jobs, apps] = await Promise.all([
        Job.find({ _id: { $in: savedIds } })
          .select("-exactAddress -contactPhone -address")
          .populate("employer", "name area")
          .sort({ status: 1, workDate: 1, createdAt: -1 }),
        Application.find({
          worker: req.user.id,
          job: { $in: savedIds },
        }).select("job status"),
      ]);

      const workerAppsByJob = {};
      apps.forEach((app) => {
        workerAppsByJob[app.job.toString()] = app.status;
      });

      const result = jobs.map((job) => ({
        ...normalizeJobDoc(job),
        myApplicationStatus: workerAppsByJob[job._id.toString()] || null,
        isSaved: true,
      }));

      res.json(result);
    } catch (error) {
      res.status(500).json({
        message: "Failed to load saved jobs",
      });
    }
  },
);

// TOGGLE SAVE FOR LATER ON A JOB
router.post(
  "/:id/save",
  protect,
  requireRole("worker"),
  async (req, res) => {
    try {
      const job = await Job.findById(req.params.id).select("_id");
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }

      const workerUser = await User.findById(req.user.id).select("savedJobs");
      const existing = (workerUser.savedJobs || []).some(
        (jid) => jid.toString() === req.params.id,
      );

      if (existing) {
        await User.updateOne(
          { _id: req.user.id },
          { $pull: { savedJobs: job._id } },
        );
      } else {
        await User.updateOne(
          { _id: req.user.id },
          { $addToSet: { savedJobs: job._id } },
        );
      }

      res.json({
        saved: !existing,
        message: !existing
          ? "Job saved for later."
          : "Removed from saved jobs.",
      });
    } catch (error) {
      res.status(500).json({
        message: "Failed to update saved job",
      });
    }
  },
);

// GET EMPLOYER'S OWN JOBS

router.get(
  "/employer/mine",
  protect,
  requireRole("employer"),
  async (req, res) => {
    try {
      const jobs = await Job.find({
        employer: req.user.id,
      }).sort({ createdAt: -1 });

      const jobIds = jobs.map((job) => job._id);

      const applications = await Application.find({
        job: { $in: jobIds },
      }).select("job status");

      const countsByJob = {};

      applications.forEach((app) => {
        const key = app.job.toString();

        if (!countsByJob[key]) {
          countsByJob[key] = {
            pending: 0,
            accepted: 0,
            declined: 0,
            completed: 0,
          };
        }

        if (countsByJob[key][app.status] !== undefined) {
          countsByJob[key][app.status] += 1;
        }
      });

      const result = jobs.map((job) => ({
        ...normalizeJobDoc(job),
        applicationCounts: countsByJob[job._id.toString()] || {
          pending: 0,
          accepted: 0,
          declined: 0,
          completed: 0,
        },
      }));

      res.json(result);
    } catch (error) {
      res.status(500).json({
        message: "Failed to load your posted jobs",
      });
    }
  },
);

// GET SINGLE JOB DETAILS
// Private contact details are visible only to the employer
// or a worker whose application was accepted.

router.get("/:id", optionalAuth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate(
      "employer",
      "name area",
    );

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    let canViewPrivateContact = false;

    if (req.user) {
      if (job.employer._id.toString() === req.user.id) {
        canViewPrivateContact = true;
      } else if (req.user.role === "worker") {
        const acceptedApp = await Application.findOne({
          job: job._id,
          worker: req.user.id,
          status: { $in: ["accepted", "completed"] },
        });

        if (acceptedApp) {
          canViewPrivateContact = true;
        }
      }
    }

    const jobData = normalizeJobDoc(job);

    if (!canViewPrivateContact) {
      delete jobData.exactAddress;
      delete jobData.contactPhone;
      delete jobData.address;
    }

    res.json({
      ...jobData,
      contactUnlocked: canViewPrivateContact,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch job details",
    });
  }
});

// EMPLOYER POSTS A JOB

router.post("/", protect, requireRole("employer"), async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      locality,
      exactAddress,
      contactPhone,
      workDate,
      startTime,
      endTime,
      payAmount,
      totalVacancies,
    } = req.body;

    if (
      !title ||
      !description ||
      !locality ||
      !exactAddress ||
      !workDate ||
      payAmount === undefined ||
      payAmount === "" ||
      totalVacancies === undefined ||
      totalVacancies === ""
    ) {
      return res.status(400).json({
        message: "Please fill in all required job fields",
      });
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(workDate)) {
      return res.status(400).json({
        message: "workDate must be in YYYY-MM-DD format",
      });
    }

    const amount = Number(payAmount);
    const vacancies = Number(totalVacancies);

    if (
      !Number.isFinite(amount) ||
      amount < 0 ||
      !Number.isInteger(vacancies) ||
      vacancies < 1
    ) {
      return res.status(400).json({
        message: "Enter a valid payment and vacancy count",
      });
    }

    const employerUser = await User.findById(req.user.id);

    if (!employerUser) {
      return res.status(404).json({
        message: "Employer not found",
      });
    }

    const phoneToUse =
      contactPhone && contactPhone.trim()
        ? contactPhone.trim()
        : employerUser.phone;

    const job = await Job.create({
      employer: req.user.id,
      title,
      description,
      category: category || "General Help",
      locality,
      exactAddress,
      contactPhone: phoneToUse,
      workDate,
      startTime: startTime || "09:00",
      endTime: endTime || "",
      payAmount: amount,
      totalVacancies: vacancies,
      filledVacancies: 0,
      status: "open",
    });

    res.status(201).json(job);
  } catch (error) {
    res.status(500).json({
      message: "Failed to post job",
      error: error.message,
    });
  }
});

// EMPLOYER MANUALLY CLOSES A JOB

router.patch(
  "/:id/close",
  protect,
  requireRole("employer"),
  async (req, res) => {
    try {
      const job = await Job.findOneAndUpdate(
        {
          _id: req.params.id,
          employer: req.user.id,
        },
        {
          $set: { status: "closed" },
        },
        {
          new: true,
        },
      );

      if (!job) {
        return res.status(404).json({
          message: "Job not found or unauthorized",
        });
      }

      await Application.updateMany(
        {
          job: job._id,
          status: "pending",
        },
        {
          $set: { status: "declined" },
        },
      );

      res.json(job);
    } catch (error) {
      res.status(500).json({
        message: "Failed to close job",
      });
    }
  },
);

module.exports = router;
