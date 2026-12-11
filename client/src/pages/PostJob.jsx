import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Briefcase,
  MapPin,
  CalendarDays,
  Clock,
  IndianRupee,
  Users,
  LayoutDashboard,
  ListChecks,
  PlusCircle,
  UserCheck,
} from "lucide-react";

import API from "../api/axios";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

function PostJob() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    locality: "",
    exactAddress: "",
    contactPhone: user?.phone || "",
    workDate: "",
    startTime: "",
    endTime: "",
    payAmount: "",
    totalVacancies: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (Number(formData.payAmount) <= 0) {
      setError("Please enter a valid payment amount.");
      return;
    }

    if (Number(formData.totalVacancies) <= 0) {
      setError("Please enter at least one vacancy.");
      return;
    }

    if (
      formData.startTime &&
      formData.endTime &&
      formData.endTime <= formData.startTime
    ) {
      setError("End time must be after start time.");
      return;
    }

    try {
      setLoading(true);

      await API.post("/jobs", {
        ...formData,
        payAmount: Number(formData.payAmount),
        totalVacancies: Number(formData.totalVacancies),
      });

      navigate("/employer?tab=jobs&posted=1");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to post the job. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <div className="shell">
        <aside className="side">
          <p className="side-title">Employer Panel</p>

          <Link to="/employer" className="side-btn">
            <LayoutDashboard size={17} />
            Overview
          </Link>

          <Link to="/post-job" className="side-btn active">
            <PlusCircle size={17} />
            Post a Job
          </Link>

          <Link to="/employer?tab=jobs" className="side-btn">
            <ListChecks size={17} />
            My Jobs
          </Link>

          <Link to="/employer?tab=applicants" className="side-btn">
            <UserCheck size={17} />
            Applicants
          </Link>
        </aside>

        <main className="content">
          <section style={styles.heroHeader}>
            <div style={styles.heroIcon}>
              <Briefcase size={28} color="#2b1b4b" />
            </div>
            <div>
              <p style={styles.eyebrow}>EMPLOYER WORKSPACE</p>
              <h1 style={styles.heading}>Post a New Job</h1>
              <p style={styles.subtitle}>
                Add work details, locality, start & end time, pay, and
                vacancies to find local workers quickly.
              </p>
            </div>
          </section>

          <form onSubmit={handleSubmit} style={styles.form}>
            {error && <div style={styles.error}>{error}</div>}

            <div style={styles.sectionBlock}>
              <h2 style={styles.sectionHeading}>1. Job Information</h2>

              <div style={styles.twoColGrid}>
                <div style={styles.field}>
                  <label style={styles.label}>
                    <Briefcase size={15} color="#0e8f86" />
                    <span>Job Title *</span>
                  </label>
                  <input
                    type="text"
                    name="title"
                    placeholder="Example: Shop Assistant"
                    value={formData.title}
                    onChange={handleChange}
                    style={styles.input}
                    required
                  />
                </div>

                <div style={styles.field}>
                  <label style={styles.label}>
                    <ListChecks size={15} color="#0e8f86" />
                    <span>Job Category *</span>
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    style={styles.input}
                    required
                  >
                    <option value="">Select a category</option>
                    <option value="Shop Work">Shop Work</option>
                    <option value="Household Work">Household Work</option>
                    <option value="Cooking">Cooking</option>
                    <option value="Cleaning">Cleaning</option>
                    <option value="Delivery">Delivery</option>
                    <option value="Construction">Construction</option>
                    <option value="Gardening">Gardening</option>
                    <option value="Event Work">Event Work</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div style={styles.field}>
                <label style={styles.label}>
                  <span>Job Description *</span>
                </label>
                <textarea
                  name="description"
                  placeholder="Describe the work, tools needed, and responsibilities..."
                  value={formData.description}
                  onChange={handleChange}
                  style={styles.textarea}
                  rows={3}
                  required
                />
              </div>
            </div>

            <div style={styles.sectionBlock}>
              <h2 style={styles.sectionHeading}>2. Work Location & Contact</h2>

              <div style={styles.twoColGrid}>
                <div style={styles.field}>
                  <label style={styles.label}>
                    <MapPin size={15} color="#0e8f86" />
                    <span>Locality / Area *</span>
                  </label>
                  <input
                    type="text"
                    name="locality"
                    placeholder="Example: Vijayanagar"
                    value={formData.locality}
                    onChange={handleChange}
                    style={styles.input}
                    required
                  />
                </div>

                <div style={styles.field}>
                  <label style={styles.label}>
                    <span>Contact Phone Number *</span>
                  </label>
                  <input
                    type="tel"
                    name="contactPhone"
                    placeholder="10-digit phone number"
                    value={formData.contactPhone}
                    onChange={handleChange}
                    style={styles.input}
                    pattern="[0-9]{10}"
                    maxLength={10}
                    required
                  />
                </div>
              </div>

              <div style={styles.field}>
                <label style={styles.label}>
                  <span>Complete Work Address (Private) *</span>
                </label>
                <textarea
                  name="exactAddress"
                  placeholder="Enter the complete door/street address where the work is located"
                  value={formData.exactAddress}
                  onChange={handleChange}
                  style={styles.textarea}
                  rows={2}
                  required
                />
              </div>
            </div>

            <div style={styles.sectionBlockLast}>
              <h2 style={styles.sectionHeading}>3. Schedule, Pay & Vacancies</h2>

              <div style={styles.twoColGrid}>
                <div style={styles.field}>
                  <label style={styles.label}>
                    <Clock size={15} color="#0e8f86" />
                    <span>Start Time *</span>
                  </label>
                  <input
                    type="time"
                    name="startTime"
                    value={formData.startTime}
                    onChange={handleChange}
                    style={styles.input}
                    required
                  />
                </div>

                <div style={styles.field}>
                  <label style={styles.label}>
                    <Clock size={15} color="#0e8f86" />
                    <span>End Time *</span>
                  </label>
                  <input
                    type="time"
                    name="endTime"
                    value={formData.endTime}
                    onChange={handleChange}
                    style={styles.input}
                    required
                  />
                </div>
              </div>

              <div style={styles.threeColGrid}>
                <div style={styles.field}>
                  <label style={styles.label}>
                    <CalendarDays size={15} color="#0e8f86" />
                    <span>Work Date *</span>
                  </label>
                  <input
                    type="date"
                    name="workDate"
                    value={formData.workDate}
                    onChange={handleChange}
                    min={new Date().toLocaleDateString("en-CA")}
                    style={styles.input}
                    required
                  />
                </div>

                <div style={styles.field}>
                  <label style={styles.label}>
                    <IndianRupee size={15} color="#0e8f86" />
                    <span>Payment per Worker (₹) *</span>
                  </label>
                  <input
                    type="number"
                    name="payAmount"
                    placeholder="Example: 500"
                    value={formData.payAmount}
                    onChange={handleChange}
                    min="1"
                    style={styles.input}
                    required
                  />
                </div>

                <div style={styles.field}>
                  <label style={styles.label}>
                    <Users size={15} color="#0e8f86" />
                    <span>Number of Vacancies *</span>
                  </label>
                  <input
                    type="number"
                    name="totalVacancies"
                    placeholder="Example: 5"
                    value={formData.totalVacancies}
                    onChange={handleChange}
                    min="1"
                    style={styles.input}
                    required
                  />
                </div>
              </div>
            </div>

            <div style={styles.notice}>
              <MapPin
                size={18}
                color="#2b1b4b"
                style={{ flexShrink: 0, marginTop: "2px" }}
              />
              <p>
                <strong>Privacy First:</strong> Your exact address and contact
                phone are hidden from public listings and shared only with
                workers whose applications you accept.
              </p>
            </div>

            <div style={styles.actions}>
              <button
                type="button"
                onClick={() => navigate("/employer")}
                style={styles.cancelButton}
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading}
                style={styles.submitButton}
              >
                {loading ? "Posting Job..." : "Post Job"}
              </button>
            </div>
          </form>
        </main>
      </div>
    </>
  );
}

const styles = {
  heroHeader: {
    background:
      "radial-gradient(circle at 92% 10%, rgba(255, 193, 69, 0.35) 0%, transparent 40%), linear-gradient(135deg, #0e8f86 0%, #0a5f68 68%, #2b1b4b 100%)",
    color: "#ffffff",
    borderRadius: "18px",
    padding: "24px 28px",
    display: "flex",
    alignItems: "center",
    gap: "18px",
    marginBottom: "22px",
    boxShadow: "0 8px 24px rgba(43, 27, 75, 0.12)",
  },
  heroIcon: {
    width: "58px",
    height: "58px",
    borderRadius: "14px",
    background: "#ffc145",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  eyebrow: {
    color: "#ffc145",
    fontSize: "11px",
    fontWeight: 800,
    letterSpacing: "1.5px",
    marginBottom: "4px",
  },
  heading: {
    color: "#ffffff",
    fontSize: "26px",
    fontWeight: 800,
    marginBottom: "4px",
  },
  subtitle: {
    color: "#d8fffb",
    fontSize: "14px",
  },
  form: {
    width: "100%",
    background: "#ffffff",
    padding: "28px",
    borderRadius: "16px",
    border: "1px solid #d9d2ec",
    boxShadow: "0 8px 24px rgba(43, 27, 75, 0.08)",
  },
  sectionBlock: {
    paddingBottom: "18px",
    marginBottom: "22px",
    borderBottom: "1px solid #ece7fa",
  },
  sectionBlockLast: {
    marginBottom: "12px",
  },
  sectionHeading: {
    color: "#2b1b4b",
    fontSize: "17px",
    fontWeight: 800,
    marginBottom: "16px",
  },
  twoColGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "16px 22px",
    alignItems: "start",
    marginBottom: "16px",
  },
  threeColGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "16px 22px",
    alignItems: "start",
    marginBottom: "8px",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
    width: "100%",
  },
  label: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    minHeight: "22px",
    color: "#2b1b4b",
    fontSize: "13px",
    fontWeight: 700,
  },
  input: {
    width: "100%",
    height: "46px",
    padding: "0 13px",
    border: "2px solid #d9d2ec",
    borderRadius: "10px",
    fontSize: "14px",
    color: "#2b1b4b",
    background: "#ffffff",
  },
  textarea: {
    width: "100%",
    padding: "11px 13px",
    border: "2px solid #d9d2ec",
    borderRadius: "10px",
    fontSize: "14px",
    color: "#2b1b4b",
    resize: "vertical",
    fontFamily: "inherit",
    background: "#ffffff",
  },
  notice: {
    display: "flex",
    alignItems: "flex-start",
    gap: "10px",
    padding: "13px 16px",
    background: "#fff1c9",
    borderLeft: "4px solid #ffc145",
    color: "#2b1b4b",
    borderRadius: "8px",
    fontSize: "13px",
    lineHeight: 1.5,
    marginTop: "14px",
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "12px",
    marginTop: "22px",
  },
  cancelButton: {
    padding: "12px 22px",
    background: "#ffffff",
    color: "#2b1b4b",
    border: "2px solid #d9d2ec",
    borderRadius: "10px",
    fontWeight: 700,
    cursor: "pointer",
  },
  submitButton: {
    padding: "12px 28px",
    background: "#2b1b4b",
    color: "#ffffff",
    border: "none",
    borderRadius: "10px",
    fontWeight: 700,
    cursor: "pointer",
  },
  error: {
    background: "#fde8e2",
    borderLeft: "4px solid #e4572e",
    color: "#a63a1b",
    padding: "13px",
    borderRadius: "8px",
    marginBottom: "18px",
    fontSize: "14px",
    fontWeight: 600,
  },
};

export default PostJob;
