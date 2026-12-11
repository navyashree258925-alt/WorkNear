import { useEffect, useState } from "react";
import {
  Shield,
  Briefcase,
  Users,
  CheckCircle2,
  ClipboardList,
  Heart,
  Award,
  Search,
  MapPin,
  Phone,
  Mail,
  Calendar,
  Clock,
  IndianRupee,
  ChevronRight,
  UserCheck,
  LogIn,
  Layers,
  Hourglass,
} from "lucide-react";

import API from "../api/axios";
import Navbar from "../components/Navbar";
import Tilt3DCard from "../components/Tilt3DCard";
import Hero3DScene from "../components/Hero3DScene";
import { useAuth } from "../context/AuthContext";

function formatShortDate(dateValue) {
  if (!dateValue) return "Not yet";
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return "N/A";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function AdminDashboard() {
  const { user } = useAuth();

  // "choose" prompts Admin to pick Employers or Workers
  const [section, setSection] = useState("choose");
  const [summary, setSummary] = useState({
    totalEmployers: 0,
    totalWorkers: 0,
    totalJobs: 0,
    totalApplications: 0,
  });

  // Employers state
  const [employerStats, setEmployerStats] = useState({
    totalEmployers: 0,
    loggedInEmployers: 0,
    employersWhoPosted: 0,
    totalPostedJobs: 0,
    totalOpenJobs: 0,
  });
  const [employers, setEmployers] = useState([]);
  const [employersLoading, setEmployersLoading] = useState(false);
  const [employerSearch, setEmployerSearch] = useState("");
  const [selectedEmployerId, setSelectedEmployerId] = useState("");
  const [selectedEmployerData, setSelectedEmployerData] = useState(null);
  const [employerJobsLoading, setEmployerJobsLoading] = useState(false);

  // Workers state
  const [workerTab, setWorkerTab] = useState("all");
  const [workerData, setWorkerData] = useState({
    totalWorkers: 0,
    counts: {
      registered: 0,
      applied: 0,
      uniqueWorkersApplied: 0,
      accepted: 0,
      gotJob: 0,
      pending: 0,
      uniqueWorkersPending: 0,
      saved: 0,
      completed: 0,
    },
    acceptedJobs: [],
    pendingJobs: [],
    appliedJobs: [],
    savedJobs: [],
    completedJobs: [],
    workers: [],
  });
  const [workersLoading, setWorkersLoading] = useState(false);
  const [workerSearch, setWorkerSearch] = useState("");
  const [selectedWorkerId, setSelectedWorkerId] = useState("");

  const [error, setError] = useState("");

  const loadSummary = async () => {
    try {
      const res = await API.get("/admin/summary");
      setSummary(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load admin summary.");
    }
  };

  const loadEmployers = async () => {
    try {
      setEmployersLoading(true);
      setError("");
      const res = await API.get("/admin/employers");
      const list = res.data?.employers || [];
      setEmployers(list);
      setEmployerStats({
        totalEmployers: res.data?.totalEmployers ?? list.length,
        loggedInEmployers: res.data?.loggedInEmployers ?? 0,
        employersWhoPosted: res.data?.employersWhoPosted ?? 0,
        totalPostedJobs: res.data?.totalPostedJobs ?? 0,
        totalOpenJobs: res.data?.totalOpenJobs ?? 0,
      });
      setSummary((prev) => ({
        ...prev,
        totalEmployers: res.data?.totalEmployers ?? list.length,
      }));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load employers.");
    } finally {
      setEmployersLoading(false);
    }
  };

  const loadEmployerJobs = async (employerId) => {
    if (!employerId) return;
    try {
      setEmployerJobsLoading(true);
      setError("");
      setSelectedEmployerId(employerId);
      const res = await API.get(`/admin/employers/${employerId}/jobs`);
      setSelectedEmployerData(res.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load jobs for this employer.",
      );
    } finally {
      setEmployerJobsLoading(false);
    }
  };

  const loadWorkers = async () => {
    try {
      setWorkersLoading(true);
      setError("");
      const res = await API.get("/admin/workers");
      setWorkerData({
        totalWorkers: res.data?.totalWorkers ?? 0,
        counts: res.data?.counts || {
          registered: 0,
          applied: 0,
          uniqueWorkersApplied: 0,
          accepted: 0,
          gotJob: 0,
          pending: 0,
          uniqueWorkersPending: 0,
          saved: 0,
          completed: 0,
        },
        acceptedJobs: res.data?.acceptedJobs || [],
        pendingJobs: res.data?.pendingJobs || [],
        appliedJobs: res.data?.appliedJobs || [],
        savedJobs: res.data?.savedJobs || [],
        completedJobs: res.data?.completedJobs || [],
        workers: res.data?.workers || [],
      });
      setSummary((prev) => ({
        ...prev,
        totalWorkers: res.data?.totalWorkers ?? prev.totalWorkers,
      }));
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load workers activity.",
      );
    } finally {
      setWorkersLoading(false);
    }
  };

  useEffect(() => {
    loadSummary();
  }, []);

  const handleSelectSection = (nextSection) => {
    setError("");
    setSection(nextSection);
    if (nextSection === "employers") {
      loadEmployers();
    } else if (nextSection === "workers") {
      loadWorkers();
    }
  };

  const filteredEmployers = employers.filter((emp) => {
    const q = employerSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      emp.name?.toLowerCase().includes(q) ||
      emp.area?.toLowerCase().includes(q) ||
      emp.email?.toLowerCase().includes(q)
    );
  });

  const filterByWorkerQuery = (items, getJob) => {
    const q = workerSearch.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => {
      const wName = item.worker?.name?.toLowerCase() || "";
      const wArea = item.worker?.area?.toLowerCase() || "";
      const job = getJob(item);
      const jTitle = job?.title?.toLowerCase() || "";
      const jLocality = job?.locality?.toLowerCase() || "";
      return (
        wName.includes(q) ||
        wArea.includes(q) ||
        jTitle.includes(q) ||
        jLocality.includes(q)
      );
    });
  };

  const filteredWorkersList = (workerData.workers || []).filter((w) => {
    const q = workerSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      w.name?.toLowerCase().includes(q) ||
      w.area?.toLowerCase().includes(q) ||
      w.email?.toLowerCase().includes(q)
    );
  });

  const selectedWorker = (workerData.workers || []).find(
    (w) => w._id === selectedWorkerId,
  );

  const renderApplicationRows = (items, emptyText, mode) => {
    const filtered = filterByWorkerQuery(items, (item) => item.job);
    if (filtered.length === 0) {
      return (
        <div style={styles.emptyState}>
          <p>{emptyText}</p>
        </div>
      );
    }

    return (
      <div style={styles.listGrid}>
        {filtered.map((item, idx) => {
          const job = item.job;
          const workerObj = item.worker;
          const status =
            mode === "saved"
              ? "saved"
              : mode === "completed"
                ? "completed"
                : item.status;

          return (
            <div
              key={item._id || `${workerObj?._id}-${job?._id}-${idx}`}
              className="admin-3d-item"
              style={styles.activityCard}
            >
              <div style={styles.activityTop}>
                <div>
                  <h4 style={styles.cardTitle}>
                    {workerObj?.name || "Worker"}
                  </h4>
                  <p style={styles.metaLine}>
                    <Phone size={13} /> {workerObj?.phone || "N/A"} ·{" "}
                    <MapPin size={13} /> {workerObj?.area || "N/A"}
                  </p>
                </div>

                <span
                  style={{
                    ...styles.statusBadge,
                    ...(status === "accepted"
                      ? styles.badgeAccepted
                      : status === "completed"
                        ? styles.badgeCompleted
                        : status === "saved"
                          ? styles.badgeSaved
                          : status === "declined"
                            ? styles.badgeDeclined
                            : styles.badgePending),
                  }}
                >
                  {status}
                </span>
              </div>

              <div style={styles.jobSubBox}>
                <p style={styles.jobSubTitle}>
                  <Briefcase size={14} color="#4338ca" />{" "}
                  {job?.title || "Job removed"}
                </p>
                {job && (
                  <p style={styles.metaLine}>
                    <span>{job.category}</span> ·{" "}
                    <span>
                      <MapPin size={12} /> {job.locality}
                    </span>{" "}
                    ·{" "}
                    <span>
                      <Calendar size={12} /> {job.workDate}
                    </span>{" "}
                    ·{" "}
                    <span>
                      <IndianRupee size={12} /> {job.payAmount}/day
                    </span>
                  </p>
                )}
                {job?.employer?.name && (
                  <p style={styles.employerRef}>
                    Posted by: <strong>{job.employer.name}</strong>
                  </p>
                )}
                {mode === "completed" && item.completionSource && (
                  <p style={styles.completionNote}>{item.completionSource}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <>
      <Navbar />

      <div className="admin-page-bg">
        <div className="shell">
          <aside className="side admin-3d-panel" style={{ padding: "18px" }}>
            <p className="side-title" style={{ color: "#4338ca" }}>
              Admin Control
            </p>

            <button
              type="button"
              className={`side-btn ${section === "choose" ? "active" : ""}`}
              style={
                section === "choose"
                  ? { background: "linear-gradient(135deg, #312e81, #4338ca)" }
                  : undefined
              }
              onClick={() => handleSelectSection("choose")}
            >
              <Shield size={17} />
              Choose Role
            </button>

            <button
              type="button"
              className={`side-btn ${section === "employers" ? "active" : ""}`}
              style={
                section === "employers"
                  ? { background: "linear-gradient(135deg, #3730a3, #4f46e5)" }
                  : undefined
              }
              onClick={() => handleSelectSection("employers")}
            >
              <Briefcase size={17} />
              Employers
              <span
                className="side-badge"
                style={{ background: "#4338ca" }}
              >
                {summary.totalEmployers}
              </span>
            </button>

            <button
              type="button"
              className={`side-btn ${section === "workers" ? "active" : ""}`}
              style={
                section === "workers"
                  ? { background: "linear-gradient(135deg, #0f766e, #0d9488)" }
                  : undefined
              }
              onClick={() => handleSelectSection("workers")}
            >
              <Users size={17} />
              Workers
              <span
                className="side-badge"
                style={{ background: "#0d9488" }}
              >
                {summary.totalWorkers}
              </span>
            </button>
          </aside>

          <main className="content">
            <section className="admin-3d-hero" style={styles.welcome}>
              <div>
                <span style={styles.eyebrowPill}>ADMIN 3D DASHBOARD</span>
                <h1 style={styles.heading}>
                  Welcome, {user?.name || "Admin"}
                </h1>
                <p style={styles.subtitle}>
                  Choose <strong>Employer</strong> or <strong>Worker</strong>{" "}
                  below to monitor registrations, logins, posted job details,
                  applications, accepted work, and pending requests.
                </p>
              </div>

              <Hero3DScene variant="admin" />
            </section>

            {error && <div style={styles.errorMessage}>{error}</div>}

            {/* 3D Choice Cards asking Employer vs Worker */}
            <section style={styles.choiceGrid}>
              <Tilt3DCard
                as="button"
                onClick={() => handleSelectSection("employers")}
                className={`admin-3d-choice ${
                  section === "employers" ? "admin-3d-choice-indigo" : ""
                }`}
                style={{
                  ...styles.choiceCard,
                  ...(section === "employers" ? styles.choiceCardIndigo : {}),
                }}
              >
                <div className="tilt-pop" style={styles.choiceIconIndigo}>
                  <Briefcase size={26} />
                </div>
                <div className="tilt-pop" style={styles.choiceBody}>
                  <div style={styles.choiceTitleRow}>
                    <h2 style={styles.choiceTitle}>Employer</h2>
                    <span style={styles.choiceCountIndigo}>
                      {summary.totalEmployers} Registered
                    </span>
                  </div>
                  <p style={styles.choiceDesc}>
                    View registered &amp; logged-in employers, who posted jobs,
                    and full job details on click.
                  </p>
                </div>
                <ChevronRight size={22} color="#4338ca" />
              </Tilt3DCard>

              <Tilt3DCard
                as="button"
                onClick={() => handleSelectSection("workers")}
                className={`admin-3d-choice ${
                  section === "workers" ? "admin-3d-choice-teal" : ""
                }`}
                style={{
                  ...styles.choiceCard,
                  ...(section === "workers" ? styles.choiceCardTeal : {}),
                }}
              >
                <div className="tilt-pop" style={styles.choiceIconTeal}>
                  <Users size={26} />
                </div>
                <div className="tilt-pop" style={styles.choiceBody}>
                  <div style={styles.choiceTitleRow}>
                    <h2 style={styles.choiceTitle}>Worker</h2>
                    <span style={styles.choiceCountTeal}>
                      {summary.totalWorkers} Registered
                    </span>
                  </div>
                  <p style={styles.choiceDesc}>
                    View registered workers, who applied, who got the job,
                    pending applications, saved &amp; completed work.
                  </p>
                </div>
                <ChevronRight size={22} color="#0d9488" />
              </Tilt3DCard>
            </section>

            {section === "choose" && (
              <section className="admin-3d-panel" style={styles.promptBox}>
                <div style={styles.promptBadge}>SELECT A PORTAL VIEW</div>
                <h3 style={styles.sectionHeading}>
                  Click Employer or Worker above to inspect details
                </h3>
                <p style={styles.muted}>
                  Live totals across WorkNear:{" "}
                  <strong>{summary.totalEmployers}</strong> Employers ·{" "}
                  <strong>{summary.totalWorkers}</strong> Workers ·{" "}
                  <strong>{summary.totalJobs}</strong> Jobs Posted ·{" "}
                  <strong>{summary.totalApplications}</strong> Applications
                </p>
              </section>
            )}

            {section === "employers" && (
              <section>
                <div style={styles.statsGrid}>
                  <Tilt3DCard className="admin-3d-stat" style={styles.statCard}>
                    <div className="tilt-pop" style={styles.statIconIndigo}>
                      <UserCheck size={20} />
                    </div>
                    <b className="tilt-pop" style={styles.statNumberIndigo}>
                      {employerStats.totalEmployers}
                    </b>
                    <span style={styles.statLabel}>Registered Employers</span>
                  </Tilt3DCard>

                  <Tilt3DCard className="admin-3d-stat" style={styles.statCard}>
                    <div className="tilt-pop" style={styles.statIconSky}>
                      <LogIn size={20} />
                    </div>
                    <b className="tilt-pop" style={styles.statNumberSky}>
                      {employerStats.loggedInEmployers}
                    </b>
                    <span style={styles.statLabel}>Logged-in Employers</span>
                  </Tilt3DCard>

                  <Tilt3DCard className="admin-3d-stat" style={styles.statCard}>
                    <div className="tilt-pop" style={styles.statIconTeal}>
                      <Briefcase size={20} />
                    </div>
                    <b className="tilt-pop" style={styles.statNumberTeal}>
                      {employerStats.employersWhoPosted}
                    </b>
                    <span style={styles.statLabel}>
                      Employers Who Posted Jobs
                    </span>
                  </Tilt3DCard>

                  <Tilt3DCard className="admin-3d-stat" style={styles.statCard}>
                    <div className="tilt-pop" style={styles.statIconAmber}>
                      <Layers size={20} />
                    </div>
                    <b className="tilt-pop" style={styles.statNumberAmber}>
                      {employerStats.totalPostedJobs}
                    </b>
                    <span style={styles.statLabel}>
                      Total Jobs ({employerStats.totalOpenJobs} Open)
                    </span>
                  </Tilt3DCard>
                </div>

                <div style={styles.sectionHeader}>
                  <div>
                    <h2 style={styles.sectionHeading}>
                      Registered Employers ({employers.length})
                    </h2>
                    <p style={styles.muted}>
                      Click any employer card to view their login activity and
                      full posted job details.
                    </p>
                  </div>

                  <div style={styles.searchBox}>
                    <Search size={16} color="#4338ca" />
                    <input
                      type="text"
                      placeholder="Search employer name or area..."
                      value={employerSearch}
                      onChange={(e) => setEmployerSearch(e.target.value)}
                      style={styles.searchInput}
                    />
                  </div>
                </div>

                {employersLoading ? (
                  <p style={styles.centerText}>Loading employers...</p>
                ) : filteredEmployers.length === 0 ? (
                  <div style={styles.emptyState}>
                    <p>No employers found.</p>
                  </div>
                ) : (
                  <div className="admin-split">
                    <div style={styles.employerList}>
                      {filteredEmployers.map((emp) => {
                        const isSelected = selectedEmployerId === emp._id;
                        return (
                          <button
                            key={emp._id}
                            type="button"
                            onClick={() => loadEmployerJobs(emp._id)}
                            className="admin-3d-item"
                            style={{
                              ...styles.personBtn,
                              ...(isSelected ? styles.personBtnActiveIndigo : {}),
                            }}
                          >
                            <div style={styles.personTop}>
                              <strong style={styles.personName}>
                                {emp.name}
                              </strong>
                              <span style={styles.jobCountPillIndigo}>
                                {emp.totalJobs}{" "}
                                {emp.totalJobs === 1 ? "job" : "jobs"}
                              </span>
                            </div>
                            <p style={styles.personMeta}>
                              <MapPin size={12} /> {emp.area || "N/A"} ·{" "}
                              <Phone size={12} /> {emp.phone || "N/A"}
                            </p>
                            <p style={styles.personMeta}>
                              <Mail size={12} /> {emp.email}
                            </p>
                            <div style={styles.miniBadgeRow}>
                              <span style={styles.miniInfoTag}>
                                Logins: {emp.loginCount || 0}
                              </span>
                              <span style={styles.miniInfoTag}>
                                Joined: {formatShortDate(emp.createdAt)}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="admin-3d-panel" style={styles.detailPane}>
                      {!selectedEmployerId ? (
                        <div style={styles.emptyState}>
                          <Briefcase size={36} color="#4338ca" />
                          <h3
                            style={{
                              margin: "10px 0 4px",
                              color: "#1e1b4b",
                            }}
                          >
                            Select an Employer
                          </h3>
                          <p>
                            Click any employer on the left to inspect all jobs
                            they posted and full job details.
                          </p>
                        </div>
                      ) : employerJobsLoading ? (
                        <p style={styles.centerText}>Loading posted jobs...</p>
                      ) : selectedEmployerData ? (
                        <>
                          <div style={styles.detailHeader}>
                            <div>
                              <h3 style={styles.detailTitle}>
                                {selectedEmployerData.employer?.name} — Posted
                                Jobs
                              </h3>
                              <p style={styles.muted}>
                                {selectedEmployerData.employer?.email} ·{" "}
                                {selectedEmployerData.employer?.phone} ·{" "}
                                {selectedEmployerData.employer?.area || "N/A"}
                              </p>
                              <p style={styles.loginMetaText}>
                                Registered:{" "}
                                {formatShortDate(
                                  selectedEmployerData.employer?.createdAt,
                                )}{" "}
                                · Logins:{" "}
                                {selectedEmployerData.employer?.loginCount || 0}{" "}
                                · Last Login:{" "}
                                {formatShortDate(
                                  selectedEmployerData.employer?.lastLoginAt,
                                )}
                              </p>
                            </div>
                            <span style={styles.totalPillIndigo}>
                              {selectedEmployerData.totalJobs} Jobs Posted
                            </span>
                          </div>

                          {selectedEmployerData.jobs.length === 0 ? (
                            <div style={styles.emptyState}>
                              <p>This employer has not posted any jobs yet.</p>
                            </div>
                          ) : (
                            <div style={styles.jobsStack}>
                              {selectedEmployerData.jobs.map((job) => (
                                <div
                                  key={job._id}
                                  className="admin-3d-item"
                                  style={styles.postedJobCard}
                                >
                                  <div style={styles.activityTop}>
                                    <div>
                                      <h4 style={styles.cardTitle}>
                                        {job.title}
                                      </h4>
                                      <p style={styles.metaLine}>
                                        <span>{job.category}</span> ·{" "}
                                        <span>
                                          <MapPin size={12} /> {job.locality}
                                        </span>{" "}
                                        ·{" "}
                                        <span>
                                          <Calendar size={12} />{" "}
                                          {job.workDate}
                                        </span>{" "}
                                        ·{" "}
                                        <span>
                                          <Clock size={12} /> {job.startTime}
                                          {job.endTime
                                            ? ` - ${job.endTime}`
                                            : ""}
                                        </span>
                                      </p>
                                    </div>

                                    <span
                                      style={{
                                        ...styles.statusBadge,
                                        ...(job.status === "open"
                                          ? styles.badgeAccepted
                                          : styles.badgeDeclined),
                                      }}
                                    >
                                      {job.status}
                                    </span>
                                  </div>

                                  <p style={styles.jobDesc}>
                                    {job.description}
                                  </p>

                                  <div style={styles.jobAddressBox}>
                                    <span>
                                      <strong>Exact Address:</strong>{" "}
                                      {job.exactAddress || "N/A"}
                                    </span>
                                    <span>
                                      <strong>Contact Phone:</strong>{" "}
                                      {job.contactPhone || "N/A"}
                                    </span>
                                  </div>

                                  <div style={styles.jobMetrics}>
                                    <span>
                                      <strong>Pay:</strong> ₹{job.payAmount}
                                      /day
                                    </span>
                                    <span>
                                      <strong>Vacancies:</strong>{" "}
                                      {job.filledVacancies}/{job.totalVacancies}{" "}
                                      filled
                                    </span>
                                    <span>
                                      <strong>Pending:</strong>{" "}
                                      {job.applicationCounts?.pending || 0}
                                    </span>
                                    <span>
                                      <strong>Accepted:</strong>{" "}
                                      {job.applicationCounts?.accepted || 0}
                                    </span>
                                    <span>
                                      <strong>Completed:</strong>{" "}
                                      {job.applicationCounts?.completed || 0}
                                    </span>
                                  </div>

                                  {job.applicants &&
                                    job.applicants.length > 0 && (
                                      <div style={styles.miniApplicants}>
                                        <p style={styles.miniTitle}>
                                          Applicants ({job.applicants.length}):
                                        </p>
                                        <div style={styles.miniChips}>
                                          {job.applicants.map((app) => (
                                            <span
                                              key={app._id}
                                              style={styles.applicantChip}
                                            >
                                              {app.worker?.name || "Worker"} (
                                              {app.status})
                                            </span>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                </div>
                              ))}
                            </div>
                          )}
                        </>
                      ) : null}
                    </div>
                  </div>
                )}
              </section>
            )}

            {section === "workers" && (
              <section>
                <div style={styles.statsGrid}>
                  <Tilt3DCard
                    as="button"
                    onClick={() => setWorkerTab("all")}
                    className="admin-3d-stat"
                    style={{
                      ...styles.statCardBtn,
                      ...(workerTab === "all" ? styles.statCardActiveIndigo : {}),
                    }}
                  >
                    <div className="tilt-pop" style={styles.statIconIndigo}>
                      <Users size={20} />
                    </div>
                    <b className="tilt-pop" style={styles.statNumberIndigo}>
                      {workerData.counts.registered}
                    </b>
                    <span style={styles.statLabel}>Registered Workers</span>
                  </Tilt3DCard>

                  <Tilt3DCard
                    as="button"
                    onClick={() => setWorkerTab("applied")}
                    className="admin-3d-stat"
                    style={{
                      ...styles.statCardBtn,
                      ...(workerTab === "applied"
                        ? styles.statCardActiveIndigo
                        : {}),
                    }}
                  >
                    <div className="tilt-pop" style={styles.statIconSky}>
                      <ClipboardList size={20} />
                    </div>
                    <b className="tilt-pop" style={styles.statNumberSky}>
                      {workerData.counts.applied}
                    </b>
                    <span style={styles.statLabel}>
                      Applied ({workerData.counts.uniqueWorkersApplied} Workers)
                    </span>
                  </Tilt3DCard>

                  <Tilt3DCard
                    as="button"
                    onClick={() => setWorkerTab("accepted")}
                    className="admin-3d-stat"
                    style={{
                      ...styles.statCardBtn,
                      ...(workerTab === "accepted"
                        ? styles.statCardActiveTeal
                        : {}),
                    }}
                  >
                    <div className="tilt-pop" style={styles.statIconTeal}>
                      <CheckCircle2 size={20} />
                    </div>
                    <b className="tilt-pop" style={styles.statNumberTeal}>
                      {workerData.counts.accepted}
                    </b>
                    <span style={styles.statLabel}>
                      Got Job ({workerData.counts.gotJob} Workers)
                    </span>
                  </Tilt3DCard>

                  <Tilt3DCard
                    as="button"
                    onClick={() => setWorkerTab("pending")}
                    className="admin-3d-stat"
                    style={{
                      ...styles.statCardBtn,
                      ...(workerTab === "pending"
                        ? styles.statCardActiveAmber
                        : {}),
                    }}
                  >
                    <div className="tilt-pop" style={styles.statIconAmber}>
                      <Hourglass size={20} />
                    </div>
                    <b className="tilt-pop" style={styles.statNumberAmber}>
                      {workerData.counts.pending}
                    </b>
                    <span style={styles.statLabel}>
                      Pending ({workerData.counts.uniqueWorkersPending} Workers)
                    </span>
                  </Tilt3DCard>
                </div>

                <div style={styles.sectionHeader}>
                  <div className="cat-pills" style={{ marginTop: 0 }}>
                    <button
                      type="button"
                      className={`cat-pill ${workerTab === "all" ? "active" : ""}`}
                      onClick={() => setWorkerTab("all")}
                    >
                      Registered ({workerData.counts.registered})
                    </button>
                    <button
                      type="button"
                      className={`cat-pill ${workerTab === "applied" ? "active" : ""}`}
                      onClick={() => setWorkerTab("applied")}
                    >
                      Applied ({workerData.counts.applied})
                    </button>
                    <button
                      type="button"
                      className={`cat-pill ${workerTab === "accepted" ? "active" : ""}`}
                      onClick={() => setWorkerTab("accepted")}
                    >
                      Got Job ({workerData.counts.accepted})
                    </button>
                    <button
                      type="button"
                      className={`cat-pill ${workerTab === "pending" ? "active" : ""}`}
                      onClick={() => setWorkerTab("pending")}
                    >
                      Pending ({workerData.counts.pending})
                    </button>
                    <button
                      type="button"
                      className={`cat-pill ${workerTab === "saved" ? "active" : ""}`}
                      onClick={() => setWorkerTab("saved")}
                    >
                      <Heart size={12} style={{ marginRight: 4 }} />
                      Saved ({workerData.counts.saved})
                    </button>
                    <button
                      type="button"
                      className={`cat-pill ${workerTab === "completed" ? "active" : ""}`}
                      onClick={() => setWorkerTab("completed")}
                    >
                      <Award size={12} style={{ marginRight: 4 }} />
                      Completed ({workerData.counts.completed})
                    </button>
                  </div>

                  <div style={styles.searchBox}>
                    <Search size={16} color="#0d9488" />
                    <input
                      type="text"
                      placeholder="Filter by worker or job..."
                      value={workerSearch}
                      onChange={(e) => setWorkerSearch(e.target.value)}
                      style={styles.searchInput}
                    />
                  </div>
                </div>

                {workersLoading ? (
                  <p style={styles.centerText}>Loading worker activity...</p>
                ) : (
                  <>
                    {workerTab === "accepted" &&
                      renderApplicationRows(
                        workerData.acceptedJobs,
                        "No workers have accepted jobs yet.",
                        "accepted",
                      )}

                    {workerTab === "pending" &&
                      renderApplicationRows(
                        workerData.pendingJobs,
                        "No pending job applications right now.",
                        "pending",
                      )}

                    {workerTab === "applied" &&
                      renderApplicationRows(
                        workerData.appliedJobs,
                        "No workers have applied for any jobs yet.",
                        "applied",
                      )}

                    {workerTab === "saved" &&
                      renderApplicationRows(
                        workerData.savedJobs,
                        "No jobs saved for later by workers yet.",
                        "saved",
                      )}

                    {workerTab === "completed" &&
                      renderApplicationRows(
                        workerData.completedJobs,
                        "No completed jobs yet.",
                        "completed",
                      )}

                    {workerTab === "all" && (
                      <div className="admin-split">
                        <div style={styles.employerList}>
                          {filteredWorkersList.length === 0 ? (
                            <div style={styles.emptyState}>
                              <p>No workers registered yet.</p>
                            </div>
                          ) : (
                            filteredWorkersList.map((w) => (
                              <button
                                key={w._id}
                                type="button"
                                onClick={() => setSelectedWorkerId(w._id)}
                                className="admin-3d-item"
                                style={{
                                  ...styles.personBtn,
                                  ...(selectedWorkerId === w._id
                                    ? styles.personBtnActiveTeal
                                    : {}),
                                }}
                              >
                                <div style={styles.personTop}>
                                  <strong style={styles.personName}>
                                    {w.name}
                                  </strong>
                                  <span style={styles.jobCountPillTeal}>
                                    {w.appliedJobs.length} applied
                                  </span>
                                </div>
                                <p style={styles.personMeta}>
                                  <MapPin size={12} /> {w.area || "N/A"} ·{" "}
                                  <Phone size={12} /> {w.phone || "N/A"}
                                </p>
                                <div style={styles.miniBadgeRow}>
                                  <span style={styles.miniInfoTag}>
                                    Got Job: {w.acceptedJobs.length}
                                  </span>
                                  <span style={styles.miniInfoTag}>
                                    Pending: {w.pendingJobs?.length || 0}
                                  </span>
                                  <span style={styles.miniInfoTag}>
                                    Logins: {w.loginCount || 0}
                                  </span>
                                </div>
                              </button>
                            ))
                          )}
                        </div>

                        <div className="admin-3d-panel" style={styles.detailPane}>
                          {!selectedWorker ? (
                            <div style={styles.emptyState}>
                              <Users size={36} color="#0d9488" />
                              <h3
                                style={{
                                  margin: "10px 0 4px",
                                  color: "#1e1b4b",
                                }}
                              >
                                Select a Registered Worker
                              </h3>
                              <p>
                                Click any worker on the left to see their
                                applied, accepted, pending, saved, and completed
                                jobs.
                              </p>
                            </div>
                          ) : (
                            <div>
                              <div style={styles.detailHeader}>
                                <div>
                                  <h3 style={styles.detailTitle}>
                                    {selectedWorker.name}
                                  </h3>
                                  <p style={styles.muted}>
                                    {selectedWorker.email} ·{" "}
                                    {selectedWorker.phone} ·{" "}
                                    {selectedWorker.area || "N/A"}
                                  </p>
                                  <p style={styles.loginMetaText}>
                                    Registered:{" "}
                                    {formatShortDate(selectedWorker.createdAt)}{" "}
                                    · Logins: {selectedWorker.loginCount || 0}{" "}
                                    · Last Login:{" "}
                                    {formatShortDate(
                                      selectedWorker.lastLoginAt,
                                    )}
                                  </p>
                                </div>
                              </div>

                              <div style={styles.workerDetailGroups}>
                                <div>
                                  <h4 style={styles.groupHeading}>
                                    Got Job / Accepted (
                                    {selectedWorker.acceptedJobs.length})
                                  </h4>
                                  {selectedWorker.acceptedJobs.length === 0 ? (
                                    <p style={styles.muted}>None</p>
                                  ) : (
                                    selectedWorker.acceptedJobs.map((a) => (
                                      <div key={a._id} style={styles.miniJobRow}>
                                        <strong>
                                          {a.job?.title || "Job"}
                                        </strong>{" "}
                                        · {a.workDate} · ₹{a.job?.payAmount || 0}
                                      </div>
                                    ))
                                  )}
                                </div>

                                <div>
                                  <h4 style={styles.groupHeading}>
                                    Pending Applications (
                                    {selectedWorker.pendingJobs?.length || 0})
                                  </h4>
                                  {!selectedWorker.pendingJobs ||
                                  selectedWorker.pendingJobs.length === 0 ? (
                                    <p style={styles.muted}>None</p>
                                  ) : (
                                    selectedWorker.pendingJobs.map((a) => (
                                      <div key={a._id} style={styles.miniJobRow}>
                                        <strong>
                                          {a.job?.title || "Job"}
                                        </strong>{" "}
                                        · {a.workDate} · Waiting reply
                                      </div>
                                    ))
                                  )}
                                </div>

                                <div>
                                  <h4 style={styles.groupHeading}>
                                    All Applied Jobs (
                                    {selectedWorker.appliedJobs.length})
                                  </h4>
                                  {selectedWorker.appliedJobs.length === 0 ? (
                                    <p style={styles.muted}>None</p>
                                  ) : (
                                    selectedWorker.appliedJobs.map((a) => (
                                      <div key={a._id} style={styles.miniJobRow}>
                                        <strong>
                                          {a.job?.title || "Job"}
                                        </strong>{" "}
                                        · {a.workDate} · Status:{" "}
                                        <strong>{a.status}</strong>
                                      </div>
                                    ))
                                  )}
                                </div>

                                <div>
                                  <h4 style={styles.groupHeading}>
                                    Saved for Later (
                                    {selectedWorker.savedJobs.length})
                                  </h4>
                                  {selectedWorker.savedJobs.length === 0 ? (
                                    <p style={styles.muted}>None</p>
                                  ) : (
                                    selectedWorker.savedJobs.map((j) => (
                                      <div key={j._id} style={styles.miniJobRow}>
                                        <strong>{j.title}</strong> ·{" "}
                                        {j.locality} · {j.workDate}
                                      </div>
                                    ))
                                  )}
                                </div>

                                <div>
                                  <h4 style={styles.groupHeading}>
                                    Completed Jobs (
                                    {selectedWorker.completedJobs.length})
                                  </h4>
                                  {selectedWorker.completedJobs.length === 0 ? (
                                    <p style={styles.muted}>None</p>
                                  ) : (
                                    selectedWorker.completedJobs.map((a) => (
                                      <div key={a._id} style={styles.miniJobRow}>
                                        <strong>
                                          {a.job?.title || "Job"}
                                        </strong>{" "}
                                        · {a.workDate} · {a.completionSource}
                                      </div>
                                    ))
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </section>
            )}
          </main>
        </div>
      </div>
    </>
  );
}

const styles = {
  welcome: {
    padding: "28px 30px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "20px",
    marginBottom: "24px",
    color: "#ffffff",
  },
  eyebrowPill: {
    display: "inline-block",
    background: "rgba(253, 230, 138, 0.2)",
    border: "1px solid rgba(253, 230, 138, 0.55)",
    color: "#fde68a",
    fontWeight: 800,
    fontSize: "11px",
    letterSpacing: "1.6px",
    padding: "4px 12px",
    borderRadius: "99px",
    marginBottom: "10px",
  },
  heading: {
    color: "#ffffff",
    fontSize: "30px",
    fontWeight: 900,
    marginBottom: "6px",
    letterSpacing: "-0.4px",
  },
  subtitle: {
    color: "#e0e7ff",
    fontSize: "14px",
    maxWidth: "62ch",
  },
  welcomeIcon: {
    width: "70px",
    height: "70px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  choiceGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
    gap: "18px",
    marginBottom: "26px",
  },
  choiceCard: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    textAlign: "left",
    background: "linear-gradient(180deg, #ffffff 0%, #f8faff 100%)",
    border: "2px solid #cbd5e1",
    borderRadius: "18px",
    padding: "22px",
  },
  choiceCardIndigo: {
    background: "linear-gradient(180deg, #ffffff 0%, #eef2ff 100%)",
  },
  choiceCardTeal: {
    background: "linear-gradient(180deg, #ffffff 0%, #f0fdfa 100%)",
  },
  choiceIconIndigo: {
    width: "56px",
    height: "56px",
    borderRadius: "15px",
    background: "linear-gradient(145deg, #6366f1, #4338ca)",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    boxShadow: "0 8px 16px rgba(67, 56, 202, 0.35)",
  },
  choiceIconTeal: {
    width: "56px",
    height: "56px",
    borderRadius: "15px",
    background: "linear-gradient(145deg, #14b8a6, #0f766e)",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    boxShadow: "0 8px 16px rgba(13, 148, 136, 0.35)",
  },
  choiceBody: {
    flex: 1,
    minWidth: 0,
  },
  choiceTitleRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "8px",
    marginBottom: "5px",
  },
  choiceTitle: {
    color: "#1e1b4b",
    fontSize: "19px",
    fontWeight: 900,
  },
  choiceCountIndigo: {
    background: "#e0e7ff",
    color: "#3730a3",
    padding: "4px 11px",
    borderRadius: "99px",
    fontSize: "12px",
    fontWeight: 800,
  },
  choiceCountTeal: {
    background: "#ccfbf1",
    color: "#0f766e",
    padding: "4px 11px",
    borderRadius: "99px",
    fontSize: "12px",
    fontWeight: 800,
  },
  choiceDesc: {
    color: "#475569",
    fontSize: "13px",
    lineHeight: 1.5,
  },
  promptBox: {
    padding: "32px",
    textAlign: "center",
  },
  promptBadge: {
    display: "inline-block",
    background: "#eef2ff",
    color: "#4338ca",
    fontSize: "11px",
    fontWeight: 800,
    letterSpacing: "1.4px",
    padding: "5px 12px",
    borderRadius: "99px",
    marginBottom: "10px",
  },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "14px",
    marginBottom: "18px",
  },
  sectionHeading: {
    color: "#1e1b4b",
    fontSize: "21px",
    fontWeight: 800,
    marginBottom: "4px",
  },
  muted: {
    color: "#475569",
    fontSize: "14px",
  },
  loginMetaText: {
    color: "#4338ca",
    fontSize: "12px",
    fontWeight: 700,
    marginTop: "4px",
  },
  searchBox: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "#ffffff",
    border: "2px solid #cbd5e1",
    borderRadius: "12px",
    padding: "0 12px",
    minWidth: "250px",
    boxShadow: "0 4px 10px rgba(30, 27, 75, 0.06)",
  },
  searchInput: {
    border: "none",
    outline: "none",
    padding: "10px 0",
    fontSize: "14px",
    color: "#1e1b4b",
    width: "100%",
  },
  employerList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  personBtn: {
    textAlign: "left",
    background: "#ffffff",
    border: "1.5px solid #cbd5e1",
    borderRadius: "15px",
    padding: "15px 16px",
  },
  personBtnActiveIndigo: {
    borderColor: "#4338ca",
    background: "linear-gradient(180deg, #ffffff 0%, #eef2ff 100%)",
  },
  personBtnActiveTeal: {
    borderColor: "#0d9488",
    background: "linear-gradient(180deg, #ffffff 0%, #f0fdfa 100%)",
  },
  personTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "8px",
    marginBottom: "6px",
  },
  personName: {
    color: "#1e1b4b",
    fontSize: "15px",
    fontWeight: 800,
  },
  jobCountPillIndigo: {
    background: "#e0e7ff",
    color: "#3730a3",
    padding: "3px 10px",
    borderRadius: "99px",
    fontSize: "12px",
    fontWeight: 800,
  },
  jobCountPillTeal: {
    background: "#ccfbf1",
    color: "#0f766e",
    padding: "3px 10px",
    borderRadius: "99px",
    fontSize: "12px",
    fontWeight: 800,
  },
  personMeta: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    color: "#475569",
    fontSize: "12px",
    marginTop: "3px",
  },
  miniBadgeRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: "6px",
    marginTop: "8px",
  },
  miniInfoTag: {
    background: "#f1f5f9",
    color: "#334155",
    fontSize: "11px",
    fontWeight: 700,
    padding: "2px 8px",
    borderRadius: "99px",
  },
  detailPane: {
    padding: "22px",
  },
  detailHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
    paddingBottom: "14px",
    borderBottom: "1px solid #e2e8f0",
    marginBottom: "16px",
  },
  detailTitle: {
    color: "#1e1b4b",
    fontSize: "19px",
    fontWeight: 900,
    marginBottom: "4px",
  },
  totalPillIndigo: {
    background: "linear-gradient(135deg, #4338ca, #6366f1)",
    color: "#ffffff",
    padding: "6px 14px",
    borderRadius: "99px",
    fontSize: "13px",
    fontWeight: 800,
    boxShadow: "0 4px 12px rgba(67, 56, 202, 0.3)",
  },
  jobsStack: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  postedJobCard: {
    border: "1.5px solid #cbd5e1",
    borderRadius: "15px",
    padding: "16px",
    background: "linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)",
  },
  jobDesc: {
    color: "#334155",
    fontSize: "13px",
    margin: "10px 0",
    lineHeight: 1.55,
  },
  jobAddressBox: {
    display: "flex",
    flexWrap: "wrap",
    gap: "14px",
    background: "#eef2ff",
    color: "#1e1b4b",
    padding: "9px 12px",
    borderRadius: "10px",
    fontSize: "12px",
    marginBottom: "10px",
  },
  jobMetrics: {
    display: "flex",
    flexWrap: "wrap",
    gap: "14px",
    fontSize: "13px",
    color: "#1e1b4b",
    background: "#ffffff",
    padding: "10px 12px",
    borderRadius: "10px",
    border: "1px solid #e2e8f0",
  },
  miniApplicants: {
    marginTop: "10px",
  },
  miniTitle: {
    fontSize: "12px",
    fontWeight: 700,
    color: "#475569",
    marginBottom: "6px",
  },
  miniChips: {
    display: "flex",
    flexWrap: "wrap",
    gap: "6px",
  },
  applicantChip: {
    background: "#e0e7ff",
    color: "#312e81",
    padding: "4px 10px",
    borderRadius: "99px",
    fontSize: "12px",
    fontWeight: 700,
    textTransform: "capitalize",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
    gap: "16px",
    marginBottom: "22px",
  },
  statCard: {
    background: "linear-gradient(180deg, #ffffff 0%, #f8faff 100%)",
    border: "1.5px solid #cbd5e1",
    borderRadius: "16px",
    padding: "18px",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  statCardBtn: {
    background: "linear-gradient(180deg, #ffffff 0%, #f8faff 100%)",
    border: "2px solid #cbd5e1",
    borderRadius: "16px",
    padding: "18px",
    textAlign: "left",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  statCardActiveIndigo: {
    borderColor: "#4338ca",
    background: "linear-gradient(180deg, #ffffff 0%, #eef2ff 100%)",
  },
  statCardActiveTeal: {
    borderColor: "#0d9488",
    background: "linear-gradient(180deg, #ffffff 0%, #f0fdfa 100%)",
  },
  statCardActiveAmber: {
    borderColor: "#d97706",
    background: "linear-gradient(180deg, #ffffff 0%, #fffbeb 100%)",
  },
  statIconIndigo: {
    width: "38px",
    height: "38px",
    borderRadius: "11px",
    background: "#e0e7ff",
    color: "#4338ca",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  statIconSky: {
    width: "38px",
    height: "38px",
    borderRadius: "11px",
    background: "#e0f2fe",
    color: "#0284c7",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  statIconTeal: {
    width: "38px",
    height: "38px",
    borderRadius: "11px",
    background: "#ccfbf1",
    color: "#0d9488",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  statIconAmber: {
    width: "38px",
    height: "38px",
    borderRadius: "11px",
    background: "#fef3c7",
    color: "#d97706",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  statNumberIndigo: {
    fontSize: "28px",
    fontWeight: 900,
    color: "#312e81",
  },
  statNumberSky: {
    fontSize: "28px",
    fontWeight: 900,
    color: "#0369a1",
  },
  statNumberTeal: {
    fontSize: "28px",
    fontWeight: 900,
    color: "#0f766e",
  },
  statNumberAmber: {
    fontSize: "28px",
    fontWeight: 900,
    color: "#b45309",
  },
  statLabel: {
    fontSize: "13px",
    color: "#475569",
    fontWeight: 700,
  },
  listGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(295px, 1fr))",
    gap: "16px",
  },
  activityCard: {
    background: "linear-gradient(180deg, #ffffff 0%, #f8faff 100%)",
    border: "1.5px solid #cbd5e1",
    borderRadius: "16px",
    padding: "16px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  activityTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "10px",
  },
  cardTitle: {
    color: "#1e1b4b",
    fontSize: "16px",
    fontWeight: 800,
    marginBottom: "3px",
  },
  metaLine: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "5px",
    color: "#475569",
    fontSize: "12px",
  },
  jobSubBox: {
    background: "#eef2ff",
    borderRadius: "12px",
    padding: "11px 13px",
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  jobSubTitle: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "14px",
    fontWeight: 800,
    color: "#1e1b4b",
  },
  employerRef: {
    fontSize: "12px",
    color: "#475569",
  },
  completionNote: {
    fontSize: "12px",
    fontWeight: 700,
    color: "#0f766e",
  },
  statusBadge: {
    padding: "4px 11px",
    borderRadius: "99px",
    fontSize: "11px",
    fontWeight: 800,
    textTransform: "capitalize",
    whiteSpace: "nowrap",
  },
  badgeAccepted: {
    background: "#ccfbf1",
    color: "#0f766e",
  },
  badgeCompleted: {
    background: "#dcfce7",
    color: "#166534",
  },
  badgeSaved: {
    background: "#e0e7ff",
    color: "#3730a3",
  },
  badgePending: {
    background: "#fef3c7",
    color: "#b45309",
  },
  badgeDeclined: {
    background: "#fee2e2",
    color: "#b91c1c",
  },
  workerDetailGroups: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  groupHeading: {
    color: "#1e1b4b",
    fontSize: "14px",
    fontWeight: 800,
    marginBottom: "6px",
  },
  miniJobRow: {
    background: "#eef2ff",
    padding: "9px 12px",
    borderRadius: "10px",
    fontSize: "13px",
    color: "#1e1b4b",
    marginBottom: "6px",
  },
  centerText: {
    textAlign: "center",
    color: "#475569",
    padding: "36px",
  },
  emptyState: {
    background: "#ffffff",
    border: "2px dashed #cbd5e1",
    borderRadius: "16px",
    padding: "34px 20px",
    textAlign: "center",
    color: "#475569",
  },
  errorMessage: {
    background: "#fee2e2",
    borderLeft: "4px solid #dc2626",
    color: "#991b1b",
    padding: "12px 16px",
    borderRadius: "10px",
    fontWeight: 600,
    marginBottom: "18px",
  },
};

export default AdminDashboard;
