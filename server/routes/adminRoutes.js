const express = require("express");

const User = require("../models/User");
const Job = require("../models/Job");
const Application = require("../models/Application");
const { protect, requireRole } = require("../middleware/auth");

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

function normalizeJob(jobDoc) {
  const obj =
    typeof jobDoc.toObject === "function" ? jobDoc.toObject() : { ...jobDoc };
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

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// All admin routes require an authenticated admin user
router.use(protect, requireRole("admin"));

// GET ADMIN SUMMARY COUNTS
router.get("/summary", async (req, res) => {
  try {
    const [totalEmployers, totalWorkers, totalJobs, totalApplications] =
      await Promise.all([
        User.countDocuments({ role: "employer" }),
        User.countDocuments({ role: "worker" }),
        Job.countDocuments(),
        Application.countDocuments(),
      ]);

    res.json({
      totalEmployers,
      totalWorkers,
      totalJobs,
      totalApplications,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to load admin summary",
      error: error.message,
    });
  }
});

// GET ALL EMPLOYERS WITH REGISTRATION, LOGIN, AND JOB COUNTS
router.get("/employers", async (req, res) => {
  try {
    const [employers, jobs] = await Promise.all([
      User.find({ role: "employer" })
        .select("-password -savedJobs")
        .sort({ createdAt: -1 }),
      Job.find().select("employer status"),
    ]);

    const statsByEmployer = {};
    let totalOpenJobs = 0;
    jobs.forEach((job) => {
      const empId = job.employer.toString();
      if (!statsByEmployer[empId]) {
        statsByEmployer[empId] = { totalJobs: 0, openJobs: 0, closedJobs: 0 };
      }
      statsByEmployer[empId].totalJobs += 1;
      if (job.status === "open") {
        statsByEmployer[empId].openJobs += 1;
        totalOpenJobs += 1;
      } else {
        statsByEmployer[empId].closedJobs += 1;
      }
    });

    let loggedInEmployers = 0;
    let employersWhoPosted = 0;

    const result = employers.map((emp) => {
      const obj = emp.toObject();
      const jobStats = statsByEmployer[emp._id.toString()] || {
        totalJobs: 0,
        openJobs: 0,
        closedJobs: 0,
      };

      if ((obj.loginCount || 0) > 0) loggedInEmployers += 1;
      if (jobStats.totalJobs > 0) employersWhoPosted += 1;

      return {
        ...obj,
        loginCount: obj.loginCount || 0,
        lastLoginAt: obj.lastLoginAt || null,
        ...jobStats,
      };
    });

    res.json({
      totalEmployers: result.length,
      loggedInEmployers,
      employersWhoPosted,
      totalPostedJobs: jobs.length,
      totalOpenJobs,
      employers: result,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to load employers",
      error: error.message,
    });
  }
});

// GET ALL JOBS POSTED BY A PARTICULAR EMPLOYER
router.get("/employers/:employerId/jobs", async (req, res) => {
  try {
    const employer = await User.findOne({
      _id: req.params.employerId,
      role: "employer",
    }).select("-password -savedJobs");

    if (!employer) {
      return res.status(404).json({
        message: "Employer not found",
      });
    }

    const jobs = await Job.find({ employer: employer._id }).sort({
      createdAt: -1,
    });

    const jobIds = jobs.map((job) => job._id);
    const applications = await Application.find({
      job: { $in: jobIds },
    })
      .populate("worker", "name email phone area")
      .sort({ createdAt: -1 });

    const appsByJob = {};
    applications.forEach((app) => {
      const key = app.job.toString();
      if (!appsByJob[key]) {
        appsByJob[key] = {
          counts: { pending: 0, accepted: 0, declined: 0, completed: 0 },
          applicants: [],
        };
      }
      if (appsByJob[key].counts[app.status] !== undefined) {
        appsByJob[key].counts[app.status] += 1;
      }
      appsByJob[key].applicants.push(app);
    });

    const enrichedJobs = jobs.map((job) => {
      const key = job._id.toString();
      const jobApps = appsByJob[key] || {
        counts: { pending: 0, accepted: 0, declined: 0, completed: 0 },
        applicants: [],
      };
      return {
        ...normalizeJob(job),
        applicationCounts: jobApps.counts,
        applicants: jobApps.applicants,
      };
    });

    res.json({
      employer,
      totalJobs: enrichedJobs.length,
      jobs: enrichedJobs,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to load employer jobs",
      error: error.message,
    });
  }
});

// GET ALL WORKERS ACTIVITY:
// accepted, applied, saved for later, and completed jobs
router.get("/workers", async (req, res) => {
  try {
    const today = getTodayDateString();

    const [workers, applications] = await Promise.all([
      User.find({ role: "worker" })
        .select("-password")
        .populate({
          path: "savedJobs",
          select: "-exactAddress -contactPhone -address",
          populate: { path: "employer", select: "name area" },
        })
        .sort({ createdAt: -1 }),
      Application.find()
        .populate("worker", "name email phone area")
        .populate({
          path: "job",
          select: "-exactAddress -contactPhone -address",
          populate: { path: "employer", select: "name area" },
        })
        .populate("employer", "name area")
        .sort({ createdAt: -1 }),
    ]);

    const acceptedJobs = [];
    const pendingJobs = [];
    const appliedJobs = [];
    const savedJobsList = [];
    const completedJobs = [];

    const appliedWorkerIds = new Set();
    const gotJobWorkerIds = new Set();
    const pendingWorkerIds = new Set();

    const byWorker = {};
    workers.forEach((worker) => {
      const workerObj = worker.toObject();
      const saved = (workerObj.savedJobs || []).map((job) => ({
        worker: {
          _id: workerObj._id,
          name: workerObj.name,
          email: workerObj.email,
          phone: workerObj.phone,
          area: workerObj.area,
        },
        job: normalizeJob(job),
      }));

      saved.forEach((item) => savedJobsList.push(item));

      byWorker[workerObj._id.toString()] = {
        _id: workerObj._id,
        name: workerObj.name,
        email: workerObj.email,
        phone: workerObj.phone,
        area: workerObj.area,
        loginCount: workerObj.loginCount || 0,
        lastLoginAt: workerObj.lastLoginAt || null,
        createdAt: workerObj.createdAt,
        acceptedJobs: [],
        pendingJobs: [],
        appliedJobs: [],
        savedJobs: saved.map((s) => s.job),
        completedJobs: [],
      };
    });

    applications.forEach((app) => {
      if (!app.worker) return;
      const appObj = app.toObject();
      const normalizedApp = {
        ...appObj,
        job: appObj.job ? normalizeJob(appObj.job) : null,
      };
      const workerId = appObj.worker._id.toString();
      const workerEntry = byWorker[workerId];

      appliedJobs.push(normalizedApp);
      appliedWorkerIds.add(workerId);
      if (workerEntry) {
        workerEntry.appliedJobs.push(normalizedApp);
      }

      if (appObj.status === "pending") {
        pendingJobs.push(normalizedApp);
        pendingWorkerIds.add(workerId);
        if (workerEntry) {
          workerEntry.pendingJobs.push(normalizedApp);
        }
      }

      if (appObj.status === "accepted" || appObj.status === "completed") {
        gotJobWorkerIds.add(workerId);
      }

      if (appObj.status === "accepted") {
        acceptedJobs.push(normalizedApp);
        if (workerEntry) {
          workerEntry.acceptedJobs.push(normalizedApp);
        }
      }

      const isCompleted =
        appObj.status === "completed" ||
        (appObj.status === "accepted" &&
          Boolean(appObj.workDate) &&
          appObj.workDate < today);

      if (isCompleted) {
        const completedEntry = {
          ...normalizedApp,
          completionSource:
            appObj.status === "completed"
              ? "Marked Completed"
              : "Work Date Passed",
        };
        completedJobs.push(completedEntry);
        if (workerEntry) {
          workerEntry.completedJobs.push(completedEntry);
        }
      }
    });

    res.json({
      totalWorkers: workers.length,
      counts: {
        registered: workers.length,
        applied: appliedJobs.length,
        uniqueWorkersApplied: appliedWorkerIds.size,
        accepted: acceptedJobs.length,
        gotJob: gotJobWorkerIds.size,
        pending: pendingJobs.length,
        uniqueWorkersPending: pendingWorkerIds.size,
        saved: savedJobsList.length,
        completed: completedJobs.length,
      },
      acceptedJobs,
      pendingJobs,
      appliedJobs,
      savedJobs: savedJobsList,
      completedJobs,
      workers: Object.values(byWorker),
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to load workers activity",
      error: error.message,
    });
  }
});

module.exports = router;
