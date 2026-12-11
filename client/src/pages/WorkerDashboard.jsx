import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Search,
  MapPin,
  Briefcase,
  ClipboardList,
  CheckCircle2,
  Clock,
  Phone,
  LogIn,
  Heart,
} from "lucide-react";

import API from "../api/axios";
import Navbar from "../components/Navbar";
import JobCard from "../components/JobCard";
import { useAuth } from "../context/AuthContext";

const CATEGORIES = [
  "All",
  "Shop Work",
  "Household Work",
  "Cooking",
  "Cleaning",
  "Delivery",
  "Construction",
  "Gardening",
  "Event Work",
  "Other",
];

function WorkerDashboard() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const tabParam = searchParams.get("tab");
  const activeTab =
    isAuthenticated && user?.role === "worker"
      ? tabParam === "applications"
        ? "applications"
        : tabParam === "saved"
          ? "saved"
          : "jobs"
      : "jobs";

  const [jobs, setJobs] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState("");
  const [locality, setLocality] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [savedLoading, setSavedLoading] = useState(false);
  const [appsLoading, setAppsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchJobs = async (catOverride = category) => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/jobs", {
        params: {
          search,
          locality,
          category: catOverride === "All" ? "" : catOverride,
        },
      });

      setJobs(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load jobs. Please check whether the backend is running.",
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchSavedJobs = async () => {
    if (!isAuthenticated || user?.role !== "worker") return;

    try {
      setSavedLoading(true);
      const response = await API.get("/jobs/saved/mine");
      setSavedJobs(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load saved jobs.");
    } finally {
      setSavedLoading(false);
    }
  };

  const fetchMyApplications = async () => {
    if (!isAuthenticated || user?.role !== "worker") return;

    try {
      setAppsLoading(true);
      const response = await API.get("/applications/my");
      setApplications(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load your applications.",
      );
    } finally {
      setAppsLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
    if (isAuthenticated && user?.role === "worker") {
      fetchMyApplications();
      fetchSavedJobs();
    }
  }, [isAuthenticated, user?.role]);

  const handleTabChange = (tab) => {
    setMessage("");
    setError("");
    if (tab === "applications") {
      setSearchParams({ tab: "applications" });
      fetchMyApplications();
    } else if (tab === "saved") {
      setSearchParams({ tab: "saved" });
      fetchSavedJobs();
    } else {
      setSearchParams({});
      fetchJobs();
    }
  };

  const handleCategoryClick = (cat) => {
    setCategory(cat);
    fetchJobs(cat);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  const handleToggleSave = async (job) => {
    if (!isAuthenticated) {
      navigate("/login?role=worker&redirect=/worker");
      return;
    }

    if (user?.role !== "worker") {
      setError("Only Worker accounts can save jobs for later.");
      return;
    }

    try {
      setMessage("");
      setError("");
      const res = await API.post(`/jobs/${job._id}/save`);
      setMessage(res.data?.message || "Updated saved jobs.");
      fetchJobs();
      fetchSavedJobs();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update saved status.",
      );
    }
  };

  const handleApply = async (job) => {
    if (!isAuthenticated) {
      navigate("/login?role=worker&redirect=/worker");
      return;
    }

    if (user?.role !== "worker") {
      setError("Only Worker accounts can apply for jobs.");
      return;
    }

    try {
      setMessage("");
      setError("");

      await API.post("/applications", {
        jobId: job._id,
        note: "",
      });

      setMessage(`Successfully applied for "${job.title}"!`);
      fetchJobs();
      fetchSavedJobs();
      fetchMyApplications();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to apply for this job. Please try again.",
      );
    }
  };

  const renderJobAction = (job) => {
    const remaining =
      Number(job.totalVacancies ?? job.vacancies ?? 0) -
      Number(job.filledVacancies ?? job.filled ?? 0);
    const myStatus = job.myApplicationStatus;

    if (myStatus) {
      return (
        <div
          style={{
            ...styles.appStatusBanner,
            ...(myStatus === "accepted"
              ? styles.statusAccepted
              : myStatus === "completed"
                ? styles.statusCompleted
                : myStatus === "declined"
                  ? styles.statusDeclined
                  : styles.statusPending),
          }}
        >
          Application Status: {myStatus}
        </div>
      );
    }

    if (remaining <= 0 || job.status === "closed") {
      return (
        <button
          type="button"
          disabled
          style={{ ...styles.applyBtn, opacity: 0.5 }}
        >
          No Vacancies Left
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={() => handleApply(job)}
        style={styles.applyBtn}
      >
        {isAuthenticated ? "Apply for Job" : "Login as Worker to Apply"}
      </button>
    );
  };

  const pendingCount = applications.filter(
    (app) => app.status === "pending",
  ).length;
  const acceptedApps = applications.filter(
    (app) => app.status === "accepted" || app.status === "completed",
  );
  const expectedEarnings = acceptedApps.reduce(
    (sum, app) => sum + Number(app.job?.payAmount ?? app.job?.pay ?? 0),
    0,
  );

  return (
    <>
      <Navbar />

      <div className="shell">
        <aside className="side">
          <p className="side-title">
            {isAuthenticated ? "Worker Panel" : "Browse Jobs"}
          </p>

          <button
            type="button"
            className={`side-btn ${activeTab === "jobs" ? "active" : ""}`}
            onClick={() => handleTabChange("jobs")}
          >
            <Search size={17} />
            Find Jobs
          </button>

          {isAuthenticated && user?.role === "worker" ? (
            <>
              <button
                type="button"
                className={`side-btn ${activeTab === "saved" ? "active" : ""}`}
                onClick={() => handleTabChange("saved")}
              >
                <Heart size={17} />
                Saved Jobs
                {savedJobs.length > 0 && (
                  <span className="side-badge">{savedJobs.length}</span>
                )}
              </button>

              <button
                type="button"
                className={`side-btn ${
                  activeTab === "applications" ? "active" : ""
                }`}
                onClick={() => handleTabChange("applications")}
              >
                <ClipboardList size={17} />
                My Applications
                {applications.length > 0 && (
                  <span className="side-badge">{applications.length}</span>
                )}
              </button>
            </>
          ) : (
            !isAuthenticated && (
              <>
                <Link
                  to="/login?role=worker&redirect=/worker"
                  className="side-btn"
                >
                  <LogIn size={17} />
                  Worker Login
                </Link>
                <Link
                  to="/register?role=worker&redirect=/worker"
                  className="side-btn"
                >
                  <Briefcase size={17} />
                  Create Worker Account
                </Link>
              </>
            )
          )}
        </aside>

        <main className="content">
          <section style={styles.welcome}>
            <div>
              <p style={styles.eyebrow}>
                {isAuthenticated ? "WORKER DASHBOARD" : "EXPLORE LOCAL WORK"}
              </p>

              <h1 style={styles.heading}>
                Welcome, {user?.name || "Guest"}!
              </h1>

              <p style={styles.subtitle}>
                Find daily work opportunities, save jobs for later, and track
                your applications.
              </p>
            </div>

            <div style={styles.welcomeIcon}>
              <Briefcase size={32} color="#2b1b4b" />
            </div>
          </section>

          {message && <div style={styles.successMessage}>{message}</div>}
          {error && <div style={styles.errorMessage}>{error}</div>}

          {activeTab === "jobs" && (
            <>
              <section style={styles.searchSection}>
                <h2 style={styles.sectionHeading}>Find Available Jobs</h2>

                <form onSubmit={handleSearch} style={styles.searchForm}>
                  <div style={styles.searchInput}>
                    <Search size={18} color="#0e8f86" />

                    <input
                      type="text"
                      placeholder="Search job title or description"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      style={styles.input}
                    />
                  </div>

                  <div style={styles.searchInput}>
                    <MapPin size={18} color="#0e8f86" />

                    <input
                      type="text"
                      placeholder="Enter locality (e.g. Vijayanagar)"
                      value={locality}
                      onChange={(e) => setLocality(e.target.value)}
                      style={styles.input}
                    />
                  </div>

                  <button type="submit" style={styles.searchButton}>
                    Search Jobs
                  </button>
                </form>

                <div className="cat-pills">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleCategoryClick(cat)}
                      className={`cat-pill ${category === cat ? "active" : ""}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </section>

              <section>
                <div style={styles.jobsHeader}>
                  <div>
                    <h2 style={styles.sectionHeading}>
                      Available Opportunities
                    </h2>
                    <p style={styles.muted}>
                      Click the heart icon to save a job for later, or apply
                      directly.
                    </p>
                  </div>

                  <span style={styles.count}>{jobs.length} Jobs Found</span>
                </div>

                {loading ? (
                  <p style={styles.centerText}>Loading available jobs...</p>
                ) : jobs.length === 0 ? (
                  <div style={styles.emptyState}>
                    <Briefcase size={38} color="#6b5f8a" />
                    <h3 style={{ margin: "10px 0 4px", color: "#2b1b4b" }}>
                      No jobs found
                    </h3>
                    <p>Try another category, job title, or locality.</p>
                  </div>
                ) : (
                  <div style={styles.jobsGrid}>
                    {jobs.map((job) => (
                      <JobCard
                        key={job._id}
                        job={job}
                        showApply={false}
                        isSaved={Boolean(job.isSaved)}
                        onToggleSave={
                          !isAuthenticated || user?.role === "worker"
                            ? handleToggleSave
                            : undefined
                        }
                      >
                        {renderJobAction(job)}
                      </JobCard>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {activeTab === "saved" && (
            <section>
              <div style={styles.jobsHeader}>
                <div>
                  <h2 style={styles.sectionHeading}>Saved Jobs for Later</h2>
                  <p style={styles.muted}>
                    Jobs you bookmarked so you can review or apply anytime.
                  </p>
                </div>

                <span style={styles.count}>{savedJobs.length} Saved</span>
              </div>

              {savedLoading ? (
                <p style={styles.centerText}>Loading saved jobs...</p>
              ) : savedJobs.length === 0 ? (
                <div style={styles.emptyState}>
                  <Heart size={38} color="#6b5f8a" />
                  <h3 style={{ margin: "10px 0 4px", color: "#2b1b4b" }}>
                    No saved jobs yet
                  </h3>
                  <p style={{ marginBottom: "14px" }}>
                    Tap the heart icon on any job card to save it for later.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleTabChange("jobs")}
                    style={styles.searchButton}
                  >
                    Browse Jobs
                  </button>
                </div>
              ) : (
                <div style={styles.jobsGrid}>
                  {savedJobs.map((job) => (
                    <JobCard
                      key={job._id}
                      job={job}
                      showApply={false}
                      isSaved={true}
                      onToggleSave={handleToggleSave}
                    >
                      {renderJobAction(job)}
                    </JobCard>
                  ))}
                </div>
              )}
            </section>
          )}

          {activeTab === "applications" && (
            <section>
              <div style={styles.statsGrid}>
                <div style={styles.statCard}>
                  <b style={styles.statNumber}>{applications.length}</b>
                  <span style={styles.statLabel}>Jobs Applied</span>
                </div>
                <div style={styles.statCard}>
                  <b style={styles.statNumber}>{pendingCount}</b>
                  <span style={styles.statLabel}>Waiting for Reply</span>
                </div>
                <div style={styles.statCard}>
                  <b style={styles.statNumber}>{acceptedApps.length}</b>
                  <span style={styles.statLabel}>Accepted</span>
                </div>
                <div style={styles.statCard}>
                  <b style={styles.statNumber}>₹{expectedEarnings}</b>
                  <span style={styles.statLabel}>Expected Earnings</span>
                </div>
              </div>

              <div style={styles.jobsHeader}>
                <div>
                  <h2 style={styles.sectionHeading}>My Applications</h2>
                  <p style={styles.muted}>
                    When an employer accepts you, their exact address and
                    phone number unlock automatically.
                  </p>
                </div>
              </div>

              {appsLoading ? (
                <p style={styles.centerText}>Loading your applications...</p>
              ) : applications.length === 0 ? (
                <div style={styles.emptyState}>
                  <ClipboardList size={38} color="#6b5f8a" />
                  <h3 style={{ margin: "10px 0 4px", color: "#2b1b4b" }}>
                    No applications yet
                  </h3>
                  <p style={{ marginBottom: "14px" }}>
                    Browse available jobs and apply to start working.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleTabChange("jobs")}
                    style={styles.searchButton}
                  >
                    Find Jobs
                  </button>
                </div>
              ) : (
                <div style={styles.jobsGrid}>
                  {applications.map((app) => {
                    const job = app.job;
                    if (!job) return null;

                    return (
                      <JobCard key={app._id} job={job} showApply={false}>
                        <div
                          style={{
                            ...styles.appStatusBanner,
                            ...(app.status === "accepted"
                              ? styles.statusAccepted
                              : app.status === "completed"
                                ? styles.statusCompleted
                                : app.status === "declined"
                                  ? styles.statusDeclined
                                  : styles.statusPending),
                          }}
                        >
                          {(app.status === "accepted" ||
                            app.status === "completed") && (
                            <CheckCircle2 size={15} />
                          )}
                          {app.status === "pending" && <Clock size={15} />}
                          <span>Status: {app.status}</span>
                        </div>

                        {(app.status === "accepted" ||
                          app.status === "completed") && (
                          <div style={styles.unlockedBox}>
                            <p style={styles.unlockedTitle}>
                              Employer Contact Unlocked
                            </p>
                            <p>
                              <strong>Employer:</strong>{" "}
                              {job.employer?.name || "Employer"}
                            </p>
                            <p>
                              <Phone size={13} /> <strong>Phone:</strong>{" "}
                              {job.contactPhone}
                            </p>
                            <p>
                              <MapPin size={13} /> <strong>Address:</strong>{" "}
                              {job.exactAddress}
                            </p>
                          </div>
                        )}
                      </JobCard>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </main>
      </div>
    </>
  );
}

const styles = {
  welcome: {
    background:
      "radial-gradient(circle at 92% 10%, rgba(255, 193, 69, 0.35) 0%, transparent 40%), linear-gradient(135deg, #0e8f86 0%, #0a5f68 68%, #2b1b4b 100%)",
    borderRadius: "18px",
    padding: "26px 28px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "20px",
    marginBottom: "22px",
    color: "#ffffff",
    boxShadow: "0 8px 24px rgba(43, 27, 75, 0.12)",
  },
  eyebrow: {
    color: "#ffc145",
    fontWeight: 800,
    fontSize: "11px",
    letterSpacing: "1.5px",
    marginBottom: "6px",
  },
  heading: {
    color: "#ffffff",
    fontSize: "28px",
    fontWeight: 800,
    marginBottom: "6px",
  },
  subtitle: {
    color: "#d8fffb",
    fontSize: "14px",
  },
  welcomeIcon: {
    width: "64px",
    height: "64px",
    background: "#ffc145",
    borderRadius: "16px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  searchSection: {
    background: "#ffffff",
    padding: "22px",
    borderRadius: "16px",
    border: "1px solid #d9d2ec",
    boxShadow: "0 8px 24px rgba(43, 27, 75, 0.08)",
    marginBottom: "26px",
  },
  sectionHeading: {
    color: "#2b1b4b",
    fontSize: "20px",
    fontWeight: 800,
    marginBottom: "12px",
  },
  searchForm: {
    display: "flex",
    flexWrap: "wrap",
    gap: "12px",
  },
  searchInput: {
    flex: "1 1 240px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    border: "2px solid #d9d2ec",
    borderRadius: "10px",
    padding: "0 13px",
    background: "#ffffff",
  },
  input: {
    width: "100%",
    minWidth: 0,
    border: "none",
    outline: "none",
    padding: "12px 0",
    fontSize: "14px",
    color: "#2b1b4b",
  },
  searchButton: {
    background: "#2b1b4b",
    color: "#ffffff",
    border: "none",
    borderRadius: "10px",
    padding: "0 22px",
    fontWeight: 700,
    cursor: "pointer",
    minHeight: "44px",
  },
  jobsHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
    marginBottom: "18px",
  },
  muted: {
    color: "#6b5f8a",
    fontSize: "14px",
  },
  count: {
    background: "#e6e0f5",
    color: "#2b1b4b",
    padding: "8px 14px",
    borderRadius: "99px",
    fontSize: "13px",
    fontWeight: 700,
  },
  jobsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
    gap: "20px",
  },
  applyBtn: {
    width: "100%",
    padding: "11px 14px",
    border: "none",
    borderRadius: "10px",
    background: "#2b1b4b",
    color: "#ffffff",
    fontWeight: 700,
    fontSize: "14px",
    cursor: "pointer",
  },
  appStatusBanner: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "6px",
    padding: "9px 12px",
    borderRadius: "10px",
    fontSize: "13px",
    fontWeight: 700,
    textTransform: "capitalize",
  },
  statusPending: {
    background: "#fff1c9",
    color: "#7a5200",
  },
  statusAccepted: {
    background: "#c9f1ec",
    color: "#0a6b64",
  },
  statusCompleted: {
    background: "#dcfce7",
    color: "#166534",
  },
  statusDeclined: {
    background: "#fbd9cf",
    color: "#a63a1b",
  },
  unlockedBox: {
    marginTop: "10px",
    background: "#e2f7f4",
    borderLeft: "4px solid #0e8f86",
    padding: "10px 12px",
    borderRadius: "8px",
    fontSize: "13px",
    color: "#2b1b4b",
    lineHeight: 1.6,
  },
  unlockedTitle: {
    fontWeight: 800,
    color: "#0a6b64",
    marginBottom: "4px",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
    gap: "16px",
    marginBottom: "24px",
  },
  statCard: {
    background: "#ffffff",
    border: "1px solid #d9d2ec",
    borderRadius: "14px",
    padding: "18px",
    boxShadow: "0 8px 24px rgba(43, 27, 75, 0.08)",
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  statNumber: {
    fontSize: "26px",
    fontWeight: 800,
    color: "#0a6b64",
  },
  statLabel: {
    fontSize: "13px",
    color: "#6b5f8a",
    fontWeight: 600,
  },
  centerText: {
    textAlign: "center",
    color: "#6b5f8a",
    padding: "40px",
  },
  emptyState: {
    background: "#ffffff",
    border: "2px dashed #b9aedd",
    borderRadius: "16px",
    padding: "42px 20px",
    textAlign: "center",
    color: "#6b5f8a",
  },
  successMessage: {
    background: "#e2f7f4",
    borderLeft: "4px solid #0e8f86",
    color: "#0a6b64",
    padding: "12px 16px",
    borderRadius: "8px",
    fontWeight: 600,
    marginBottom: "18px",
  },
  errorMessage: {
    background: "#fde8e2",
    borderLeft: "4px solid #e4572e",
    color: "#a63a1b",
    padding: "12px 16px",
    borderRadius: "8px",
    fontWeight: 600,
    marginBottom: "18px",
  },
};

export default WorkerDashboard;
