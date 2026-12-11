import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  PlusCircle,
  Briefcase,
  Users,
  CheckCircle,
  LayoutDashboard,
  ListChecks,
  UserCheck,
  Phone,
  MapPin,
  Lock,
} from "lucide-react";

import API from "../api/axios";
import Navbar from "../components/Navbar";
import JobCard from "../components/JobCard";
import { useAuth } from "../context/AuthContext";

function EmployerDashboard() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const tabParam = searchParams.get("tab");
  const activeTab =
    tabParam === "jobs" || tabParam === "applicants" ? tabParam : "overview";

  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState("");
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [appsLoading, setAppsLoading] = useState(false);
  const [message, setMessage] = useState(
    searchParams.get("posted") === "1"
      ? "Your job has been posted successfully!"
      : "",
  );
  const [error, setError] = useState("");

  const fetchMyJobs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/jobs/employer/mine");
      const jobList = Array.isArray(response.data)
        ? response.data
        : response.data.jobs || [];

      setJobs(jobList);

      if (jobList.length > 0 && !selectedJobId) {
        const withPending = jobList.find(
          (j) => (j.applicationCounts?.pending || 0) > 0,
        );
        setSelectedJobId((withPending || jobList[0])._id);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your jobs. Please check the backend.",
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchApplicants = async (jobId) => {
    if (!jobId) {
      setApplicants([]);
      return;
    }

    try {
      setAppsLoading(true);
      const response = await API.get(`/applications/job/${jobId}`);
      setApplicants(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load applicants for this job.",
      );
    } finally {
      setAppsLoading(false);
    }
  };

  useEffect(() => {
    fetchMyJobs();
  }, []);

  useEffect(() => {
    if (activeTab === "applicants" && selectedJobId) {
      fetchApplicants(selectedJobId);
    }
  }, [activeTab, selectedJobId]);

  const handleTabChange = (tab, jobIdOverride = null) => {
    setMessage("");
    setError("");
    if (jobIdOverride) {
      setSelectedJobId(jobIdOverride);
    }
    if (tab === "overview") {
      setSearchParams({});
    } else {
      setSearchParams({ tab });
    }
  };

  const handleApplicationAction = async (appId, action) => {
    try {
      setMessage("");
      setError("");
      const res = await API.patch(`/applications/${appId}/${action}`);
      setMessage(res.data?.message || `Application ${action}ed.`);
      await fetchMyJobs();
      await fetchApplicants(selectedJobId);
    } catch (err) {
      setError(
        err.response?.data?.message || `Failed to ${action} application.`,
      );
    }
  };

  const handleCloseJob = async (jobId) => {
    try {
      setMessage("");
      setError("");
      await API.patch(`/jobs/${jobId}/close`);
      setMessage("Job closed and pending applications declined.");
      await fetchMyJobs();
      if (selectedJobId === jobId && activeTab === "applicants") {
        await fetchApplicants(jobId);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to close job.");
    }
  };

  const totalJobs = jobs.length;
  const totalVacancies = jobs.reduce(
    (total, job) => total + Number(job.totalVacancies || 0),
    0,
  );
  const filledVacancies = jobs.reduce(
    (total, job) => total + Number(job.filledVacancies || 0),
    0,
  );
  const openJobs = jobs.filter((job) => job.status === "open").length;
  const totalPending = jobs.reduce(
    (total, job) => total + Number(job.applicationCounts?.pending || 0),
    0,
  );

  const selectedJob = jobs.find((j) => j._id === selectedJobId);
  const pendingApps = applicants.filter((a) => a.status === "pending");
  const decidedApps = applicants.filter((a) => a.status !== "pending");

  return (
    <>
      <Navbar />

      <div className="shell">
        <aside className="side">
          <p className="side-title">Employer Panel</p>

          <button
            type="button"
            className={`side-btn ${activeTab === "overview" ? "active" : ""}`}
            onClick={() => handleTabChange("overview")}
          >
            <LayoutDashboard size={17} />
            Overview
          </button>

          <Link to="/post-job" className="side-btn">
            <PlusCircle size={17} />
            Post a Job
          </Link>

          <button
            type="button"
            className={`side-btn ${activeTab === "jobs" ? "active" : ""}`}
            onClick={() => handleTabChange("jobs")}
          >
            <ListChecks size={17} />
            My Jobs
          </button>

          <button
            type="button"
            className={`side-btn ${activeTab === "applicants" ? "active" : ""}`}
            onClick={() => handleTabChange("applicants")}
          >
            <UserCheck size={17} />
            Applicants
            {totalPending > 0 && (
              <span className="side-badge">{totalPending}</span>
            )}
          </button>
        </aside>

        <main className="content">
          <section style={styles.welcome}>
            <div>
              <p style={styles.eyebrow}>EMPLOYER DASHBOARD</p>

              <h1 style={styles.heading}>
                Welcome, {user?.name || "Employer"}!
              </h1>

              <p style={styles.subtitle}>
                Manage your job postings, review applicants, and fill vacancies.
              </p>
            </div>

            <Link to="/post-job" style={styles.postButton}>
              <PlusCircle size={18} />
              Post a New Job
            </Link>
          </section>

          {message && <div style={styles.successMessage}>{message}</div>}
          {error && <div style={styles.errorMessage}>{error}</div>}

          {activeTab === "overview" && (
            <>
              <section style={styles.statsGrid}>
                <div style={styles.statCard}>
                  <div style={styles.statIcon}>
                    <Briefcase size={22} />
                  </div>
                  <div>
                    <p style={styles.statLabel}>Total Jobs</p>
                    <h2 style={styles.statNumber}>{totalJobs}</h2>
                  </div>
                </div>

                <div style={styles.statCard}>
                  <div style={styles.statIcon}>
                    <Users size={22} />
                  </div>
                  <div>
                    <p style={styles.statLabel}>Total Vacancies</p>
                    <h2 style={styles.statNumber}>{totalVacancies}</h2>
                  </div>
                </div>

                <div style={styles.statCard}>
                  <div style={styles.statIcon}>
                    <CheckCircle size={22} />
                  </div>
                  <div>
                    <p style={styles.statLabel}>Filled Vacancies</p>
                    <h2 style={styles.statNumber}>{filledVacancies}</h2>
                  </div>
                </div>

                <div style={styles.statCard}>
                  <div style={styles.statIcon}>
                    <UserCheck size={22} />
                  </div>
                  <div>
                    <p style={styles.statLabel}>Pending Applicants</p>
                    <h2 style={styles.statNumber}>{totalPending}</h2>
                  </div>
                </div>
              </section>

              <div style={styles.quickRow}>
                <Link to="/post-job" style={styles.primaryAction}>
                  <PlusCircle size={17} /> Post a Job
                </Link>
                <button
                  type="button"
                  onClick={() => handleTabChange("applicants")}
                  style={styles.tealAction}
                >
                  <UserCheck size={17} /> Review Applicants ({totalPending})
                </button>
                <button
                  type="button"
                  onClick={() => handleTabChange("jobs")}
                  style={styles.outlineAction}
                >
                  View All My Jobs ({openJobs} Open)
                </button>
              </div>

              <section style={styles.guideBox}>
                <h3 style={styles.guideTitle}>How it works for you</h3>
                <ol style={styles.guideList}>
                  <li>
                    Post a job with locality, date, daily pay, and vacancy
                    count.
                  </li>
                  <li>
                    Local workers browse your listing and submit applications.
                  </li>
                  <li>
                    Open <strong>Applicants</strong> and click{" "}
                    <strong>Accept</strong> or <strong>Decline</strong>.
                  </li>
                  <li>
                    Accepted workers unlock your exact address and contact
                    number, and the job auto-closes once all vacancies are
                    filled.
                  </li>
                </ol>
              </section>
            </>
          )}

          {activeTab === "jobs" && (
            <section>
              <div style={styles.jobsHeader}>
                <div>
                  <h2 style={styles.sectionHeading}>My Job Postings</h2>
                  <p style={styles.subtitleDark}>
                    Track vacancy counts, inspect applicants, or close a job
                    early.
                  </p>
                </div>

                <Link to="/post-job" style={styles.addLink}>
                  + Post Another Job
                </Link>
              </div>

              {loading ? (
                <p style={styles.centerText}>Loading your jobs...</p>
              ) : jobs.length === 0 ? (
                <div style={styles.emptyState}>
                  <Briefcase size={40} color="#6b5f8a" />
                  <h3 style={{ margin: "10px 0 4px", color: "#2b1b4b" }}>
                    No jobs posted yet
                  </h3>
                  <p>Post your first job to find local workers.</p>

                  <Link to="/post-job" style={styles.emptyButton}>
                    Post Your First Job
                  </Link>
                </div>
              ) : (
                <div style={styles.jobsGrid}>
                  {jobs.map((job) => {
                    const counts = job.applicationCounts || {
                      pending: 0,
                      accepted: 0,
                      declined: 0,
                    };

                    return (
                      <JobCard key={job._id} job={job} showApply={false}>
                        <div style={styles.countsRow}>
                          <span>
                            <strong>{counts.pending}</strong> pending
                          </span>
                          <span>
                            <strong>{counts.accepted}</strong> accepted
                          </span>
                          <span>
                            <strong>{counts.declined}</strong> declined
                          </span>
                        </div>

                        <div style={styles.cardActions}>
                          <button
                            type="button"
                            onClick={() =>
                              handleTabChange("applicants", job._id)
                            }
                            style={styles.viewAppsBtn}
                          >
                            View Applicants ({counts.pending + counts.accepted})
                          </button>

                          {job.status === "open" && (
                            <button
                              type="button"
                              onClick={() => handleCloseJob(job._id)}
                              style={styles.closeBtn}
                            >
                              <Lock size={14} /> Close
                            </button>
                          )}
                        </div>
                      </JobCard>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {activeTab === "applicants" && (
            <section>
              <div style={styles.jobsHeader}>
                <div>
                  <h2 style={styles.sectionHeading}>Manage Applicants</h2>
                  <p style={styles.subtitleDark}>
                    Select a job to review workers who applied.
                  </p>
                </div>
              </div>

              {jobs.length === 0 ? (
                <div style={styles.emptyState}>
                  <Briefcase size={40} color="#6b5f8a" />
                  <h3 style={{ margin: "10px 0 4px", color: "#2b1b4b" }}>
                    No jobs posted yet
                  </h3>
                  <p>Post a job first to receive worker applications.</p>
                  <Link to="/post-job" style={styles.emptyButton}>
                    Post a Job
                  </Link>
                </div>
              ) : (
                <>
                  <div className="cat-pills" style={{ marginBottom: "20px" }}>
                    {jobs.map((job) => {
                      const pCount = job.applicationCounts?.pending || 0;
                      return (
                        <button
                          key={job._id}
                          type="button"
                          onClick={() => setSelectedJobId(job._id)}
                          className={`cat-pill ${
                            selectedJobId === job._id ? "active" : ""
                          }`}
                        >
                          {job.title} ({pCount} waiting)
                        </button>
                      );
                    })}
                  </div>

                  {selectedJob && (
                    <div style={styles.selectedJobBar}>
                      <div>
                        <strong style={{ color: "#2b1b4b", fontSize: "16px" }}>
                          {selectedJob.title}
                        </strong>
                        <p style={styles.subtitleDark}>
                          {selectedJob.locality} · {selectedJob.workDate} · ₹
                          {selectedJob.payAmount}/day
                        </p>
                      </div>
                      <span style={styles.vacancyPill}>
                        {selectedJob.filledVacancies || 0} /{" "}
                        {selectedJob.totalVacancies} filled ({selectedJob.status})
                      </span>
                    </div>
                  )}

                  {appsLoading ? (
                    <p style={styles.centerText}>Loading applicants...</p>
                  ) : applicants.length === 0 ? (
                    <div style={styles.emptyState}>
                      <Users size={38} color="#6b5f8a" />
                      <h3 style={{ margin: "10px 0 4px", color: "#2b1b4b" }}>
                        No applicants yet for this job
                      </h3>
                      <p>
                        Workers who apply to this job will appear here right
                        away.
                      </p>
                    </div>
                  ) : (
                    <>
                      <h3 style={styles.groupTitle}>
                        Waiting for Reply ({pendingApps.length})
                      </h3>
                      {pendingApps.length === 0 ? (
                        <p style={styles.mutedText}>
                          No pending applications for this job.
                        </p>
                      ) : (
                        <div style={styles.applicantList}>
                          {pendingApps.map((app) => (
                            <div key={app._id} style={styles.applicantCard}>
                              <div>
                                <h4 style={styles.workerName}>
                                  {app.worker?.name || "Worker"}
                                </h4>
                                <p style={styles.workerMeta}>
                                  <Phone size={13} />{" "}
                                  {app.worker?.phone || "N/A"} ·{" "}
                                  <MapPin size={13} />{" "}
                                  {app.worker?.area || "N/A"}
                                </p>
                                {app.note && (
                                  <p style={styles.workerNote}>
                                    Note: "{app.note}"
                                  </p>
                                )}
                              </div>

                              <div style={styles.decisionRow}>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleApplicationAction(app._id, "accept")
                                  }
                                  style={styles.acceptBtn}
                                >
                                  Accept
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleApplicationAction(app._id, "decline")
                                  }
                                  style={styles.declineBtn}
                                >
                                  Decline
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {decidedApps.length > 0 && (
                        <>
                          <h3 style={{ ...styles.groupTitle, marginTop: "24px" }}>
                            Already Decided ({decidedApps.length})
                          </h3>
                          <div style={styles.applicantList}>
                            {decidedApps.map((app) => (
                              <div key={app._id} style={styles.applicantCard}>
                                <div>
                                  <h4 style={styles.workerName}>
                                    {app.worker?.name || "Worker"}
                                  </h4>
                                  <p style={styles.workerMeta}>
                                    <Phone size={13} />{" "}
                                    {app.worker?.phone || "N/A"} ·{" "}
                                    <MapPin size={13} />{" "}
                                    {app.worker?.area || "N/A"}
                                  </p>
                                </div>

                                <div style={styles.decisionRow}>
                                  {app.status === "accepted" && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleApplicationAction(
                                          app._id,
                                          "complete",
                                        )
                                      }
                                      style={styles.acceptBtn}
                                    >
                                      Mark Completed
                                    </button>
                                  )}
                                  <span
                                    style={{
                                      ...styles.statusBadge,
                                      ...(app.status === "accepted"
                                        ? styles.badgeAccepted
                                        : app.status === "completed"
                                          ? styles.badgeCompleted
                                          : styles.badgeDeclined),
                                    }}
                                  >
                                    {app.status}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </>
                      )}
                    </>
                  )}
                </>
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
    flexWrap: "wrap",
    gap: "20px",
    marginBottom: "24px",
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
  subtitleDark: {
    color: "#6b5f8a",
    fontSize: "14px",
  },
  postButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    background: "#ffc145",
    color: "#2b1b4b",
    padding: "12px 20px",
    borderRadius: "10px",
    fontWeight: 800,
    textDecoration: "none",
    boxShadow: "0 6px 16px rgba(255, 193, 69, 0.35)",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "16px",
    marginBottom: "22px",
  },
  statCard: {
    background: "#ffffff",
    border: "1px solid #d9d2ec",
    borderRadius: "14px",
    padding: "20px",
    display: "flex",
    alignItems: "center",
    gap: "14px",
    boxShadow: "0 8px 24px rgba(43, 27, 75, 0.08)",
  },
  statIcon: {
    width: "46px",
    height: "46px",
    background: "#f2effa",
    color: "#2b1b4b",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  statLabel: {
    color: "#6b5f8a",
    fontSize: "13px",
    fontWeight: 600,
    marginBottom: "3px",
  },
  statNumber: {
    color: "#0a6b64",
    fontSize: "25px",
    fontWeight: 800,
  },
  quickRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: "12px",
    marginBottom: "24px",
  },
  primaryAction: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    background: "#2b1b4b",
    color: "#ffffff",
    padding: "11px 18px",
    borderRadius: "10px",
    fontWeight: 700,
    fontSize: "14px",
  },
  tealAction: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    background: "#0e8f86",
    color: "#ffffff",
    border: "none",
    padding: "11px 18px",
    borderRadius: "10px",
    fontWeight: 700,
    fontSize: "14px",
    cursor: "pointer",
  },
  outlineAction: {
    background: "#ffffff",
    color: "#2b1b4b",
    border: "2px solid #d9d2ec",
    padding: "10px 18px",
    borderRadius: "10px",
    fontWeight: 700,
    fontSize: "14px",
    cursor: "pointer",
  },
  guideBox: {
    background: "#ffffff",
    border: "1px solid #d9d2ec",
    borderRadius: "16px",
    padding: "22px 26px",
    boxShadow: "0 8px 24px rgba(43, 27, 75, 0.08)",
  },
  guideTitle: {
    color: "#2b1b4b",
    fontSize: "18px",
    fontWeight: 800,
    marginBottom: "12px",
  },
  guideList: {
    paddingLeft: "20px",
    color: "#2b1b4b",
    lineHeight: 1.9,
    fontSize: "14px",
  },
  jobsHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "12px",
    marginBottom: "18px",
  },
  sectionHeading: {
    color: "#2b1b4b",
    fontSize: "21px",
    fontWeight: 800,
    marginBottom: "4px",
  },
  addLink: {
    color: "#0e8f86",
    fontWeight: 800,
    textDecoration: "underline",
  },
  jobsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
    gap: "20px",
  },
  countsRow: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "12px",
    color: "#6b5f8a",
    padding: "8px 10px",
    background: "#f2effa",
    borderRadius: "8px",
    marginBottom: "10px",
  },
  cardActions: {
    display: "flex",
    gap: "8px",
  },
  viewAppsBtn: {
    flex: 1,
    background: "#2b1b4b",
    color: "#ffffff",
    border: "none",
    padding: "10px 12px",
    borderRadius: "9px",
    fontWeight: 700,
    fontSize: "13px",
    cursor: "pointer",
  },
  closeBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "5px",
    background: "#e4572e",
    color: "#ffffff",
    border: "none",
    padding: "10px 12px",
    borderRadius: "9px",
    fontWeight: 700,
    fontSize: "13px",
    cursor: "pointer",
  },
  selectedJobBar: {
    background: "#ffffff",
    border: "1px solid #d9d2ec",
    borderRadius: "14px",
    padding: "16px 20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
    marginBottom: "18px",
    boxShadow: "0 8px 24px rgba(43, 27, 75, 0.06)",
  },
  vacancyPill: {
    background: "#c9f1ec",
    color: "#0a6b64",
    fontWeight: 700,
    fontSize: "13px",
    padding: "6px 12px",
    borderRadius: "99px",
    textTransform: "capitalize",
  },
  groupTitle: {
    color: "#2b1b4b",
    fontSize: "16px",
    fontWeight: 800,
    marginBottom: "12px",
  },
  mutedText: {
    color: "#6b5f8a",
    fontSize: "14px",
    marginBottom: "12px",
  },
  applicantList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  applicantCard: {
    background: "#ffffff",
    border: "1px solid #d9d2ec",
    borderRadius: "14px",
    padding: "16px 20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "14px",
    boxShadow: "0 8px 24px rgba(43, 27, 75, 0.07)",
  },
  workerName: {
    color: "#2b1b4b",
    fontSize: "16px",
    fontWeight: 800,
    marginBottom: "4px",
  },
  workerMeta: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    color: "#6b5f8a",
    fontSize: "13px",
  },
  workerNote: {
    marginTop: "6px",
    color: "#2b1b4b",
    fontSize: "13px",
    fontStyle: "italic",
  },
  decisionRow: {
    display: "flex",
    gap: "10px",
  },
  acceptBtn: {
    background: "#0e8f86",
    color: "#ffffff",
    border: "none",
    padding: "9px 18px",
    borderRadius: "9px",
    fontWeight: 700,
    fontSize: "13px",
    cursor: "pointer",
  },
  declineBtn: {
    background: "#e4572e",
    color: "#ffffff",
    border: "none",
    padding: "9px 18px",
    borderRadius: "9px",
    fontWeight: 700,
    fontSize: "13px",
    cursor: "pointer",
  },
  statusBadge: {
    padding: "5px 12px",
    borderRadius: "99px",
    fontSize: "12px",
    fontWeight: 800,
    textTransform: "capitalize",
  },
  badgeAccepted: {
    background: "#c9f1ec",
    color: "#0a6b64",
  },
  badgeCompleted: {
    background: "#dcfce7",
    color: "#166534",
  },
  badgeDeclined: {
    background: "#fbd9cf",
    color: "#a63a1b",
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
  emptyButton: {
    display: "inline-block",
    marginTop: "15px",
    padding: "11px 20px",
    background: "#2b1b4b",
    color: "#ffffff",
    borderRadius: "10px",
    textDecoration: "none",
    fontWeight: 700,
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

export default EmployerDashboard;
