import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { UserPlus, Briefcase, CheckCircle2 } from "lucide-react";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { register } = useAuth();

  const roleParam = searchParams.get("role");
  const redirectParam = searchParams.get("redirect");
  const isEmployerOnly = roleParam === "employer";
  const isWorkerOnly = roleParam === "worker" && Boolean(redirectParam);
  const isLockedRole = isEmployerOnly || isWorkerOnly;

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    area: "",
    role: roleParam === "employer" ? "employer" : "worker",
  });

  useEffect(() => {
    if (roleParam === "employer" || roleParam === "worker") {
      setFormData((prev) => ({ ...prev, role: roleParam }));
    }
  }, [roleParam]);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const submitPayload = {
      ...formData,
      role: isEmployerOnly
        ? "employer"
        : isWorkerOnly
          ? "worker"
          : formData.role,
    };

    try {
      setLoading(true);

      await register(submitPayload);

      if (redirectParam) {
        navigate(redirectParam);
      } else if (submitPayload.role === "employer") {
        navigate("/employer");
      } else {
        navigate("/worker");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Registration failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const loginHref = isEmployerOnly
    ? `/login?role=employer&redirect=${encodeURIComponent(redirectParam || "/post-job")}`
    : isWorkerOnly
      ? `/login?role=worker&redirect=${encodeURIComponent(redirectParam || "/worker")}`
      : "/login";

  return (
    <>
      <Navbar />

      <main style={styles.page}>
        <div style={styles.splitCard}>
          <div style={styles.sidePanel}>
            <span style={styles.sideBadge}>
              {isEmployerOnly
                ? "EMPLOYER ACCOUNT"
                : isWorkerOnly
                  ? "WORKER ACCOUNT"
                  : "JOIN WORKNEAR"}
            </span>
            <h1 style={styles.sideTitle}>
              {isEmployerOnly
                ? "Create your Employer account to post a job."
                : isWorkerOnly
                  ? "Create your Worker account to find jobs."
                  : "Create your account in one minute."}
            </h1>
            <p style={styles.sideText}>
              {isEmployerOnly
                ? "Only one step: register your shop, business, or household details and start posting daily work vacancies immediately."
                : isWorkerOnly
                  ? "Only one step: register your details and start browsing and applying for nearby daily work immediately."
                  : "Register as a local worker to apply for nearby daily work, or as an employer to post vacancies and hire workers."}
            </p>
            <ul style={styles.sideList}>
              <li style={styles.sideListItem}>
                <CheckCircle2 size={16} color="#ffc145" />
                <span>Direct local connections</span>
              </li>
              <li style={styles.sideListItem}>
                <CheckCircle2 size={16} color="#ffc145" />
                <span>Automatic vacancy tracking</span>
              </li>
              <li style={styles.sideListItem}>
                <CheckCircle2 size={16} color="#ffc145" />
                <span>Privacy-first contact sharing</span>
              </li>
            </ul>
          </div>

          <div style={styles.card}>
            <div style={styles.icon}>
              {isEmployerOnly ? <Briefcase size={28} /> : <UserPlus size={28} />}
            </div>

            <h2 style={styles.heading}>
              {isEmployerOnly
                ? "Create Employer Account"
                : isWorkerOnly
                  ? "Create Worker Account"
                  : "Create Your Account"}
            </h2>
            <p style={styles.subtitle}>
              {isEmployerOnly
                ? "Fill in your details below to proceed to Post a Job."
                : isWorkerOnly
                  ? "Fill in your details below to proceed to Find a Job."
                  : "Join WorkNear and discover local opportunities."}
            </p>

            {error && <div style={styles.error}>{error}</div>}

            <form onSubmit={handleSubmit}>
              <div style={styles.gridTwo}>
                <div style={styles.field}>
                  <label style={styles.label}>Full Name *</label>
                  <input
                    style={styles.input}
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div style={styles.field}>
                  <label style={styles.label}>Email Address *</label>
                  <input
                    style={styles.input}
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div style={styles.gridTwo}>
                <div style={styles.field}>
                  <label style={styles.label}>Phone Number *</label>
                  <input
                    style={styles.input}
                    type="tel"
                    name="phone"
                    placeholder="Enter your phone number"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div style={styles.field}>
                  <label style={styles.label}>Your Area / Locality *</label>
                  <input
                    style={styles.input}
                    type="text"
                    name="area"
                    placeholder="Example: Vijayanagar, Mysuru"
                    value={formData.area}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Password *</label>
                <input
                  style={styles.input}
                  type="password"
                  name="password"
                  placeholder="Create a password (min 6 characters)"
                  value={formData.password}
                  onChange={handleChange}
                  minLength={6}
                  required
                />
              </div>

              {isLockedRole ? (
                <div style={styles.lockedRole}>
                  {isEmployerOnly ? (
                    <>
                      <Briefcase size={18} />
                      <span>Account Type: Employer (Ready to Post Jobs)</span>
                    </>
                  ) : (
                    <>
                      <UserPlus size={18} />
                      <span>Account Type: Worker (Ready to Find Jobs)</span>
                    </>
                  )}
                </div>
              ) : (
                <div style={styles.field}>
                  <label style={styles.label}>Register As *</label>

                  <div style={styles.roles}>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          role: "worker",
                        })
                      }
                      style={{
                        ...styles.roleButton,
                        ...(formData.role === "worker"
                          ? styles.selectedRole
                          : {}),
                      }}
                    >
                      <UserPlus size={18} />
                      Worker
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          role: "employer",
                        })
                      }
                      style={{
                        ...styles.roleButton,
                        ...(formData.role === "employer"
                          ? styles.selectedRole
                          : {}),
                      }}
                    >
                      <Briefcase size={18} />
                      Employer
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="btn-3d-indigo"
                style={styles.submit}
                disabled={loading}
              >
                {loading
                  ? "Creating Account..."
                  : isEmployerOnly
                    ? "Create Employer Account & Continue"
                    : isWorkerOnly
                      ? "Create Worker Account & Continue"
                      : "Create Account"}
              </button>
            </form>

            <p style={styles.loginText}>
              Already have an account?{" "}
              <Link to={loginHref} style={styles.link}>
                {isEmployerOnly
                  ? "Employer Login"
                  : isWorkerOnly
                    ? "Worker Login"
                    : "Login"}
              </Link>
            </p>
          </div>
        </div>
      </main>
    </>
  );
}

const styles = {
  page: {
    width: "100%",
    minHeight: "calc(100vh - 72px)",
    padding: "28px clamp(18px, 3vw, 44px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  splitCard: {
    width: "100%",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    background: "rgba(255, 255, 255, 0.96)",
    borderRadius: "24px",
    border: "1.5px solid #d8dff8",
    overflow: "hidden",
    boxShadow:
      "0 24px 48px -14px rgba(15, 23, 42, 0.25), 0 8px 0 #cbd5e1",
  },
  sidePanel: {
    background:
      "radial-gradient(circle at 85% 15%, rgba(251, 191, 36, 0.32) 0%, transparent 45%), linear-gradient(145deg, #0f172a 0%, #3730a3 60%, #0d9488 100%)",
    color: "#ffffff",
    padding: "clamp(28px, 4vw, 48px)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
  },
  sideBadge: {
    display: "inline-block",
    width: "fit-content",
    background: "rgba(255, 193, 69, 0.18)",
    color: "#ffc145",
    border: "1px solid rgba(255, 193, 69, 0.45)",
    padding: "5px 12px",
    borderRadius: "99px",
    fontSize: "11px",
    fontWeight: 800,
    letterSpacing: "1.4px",
    marginBottom: "18px",
  },
  sideTitle: {
    fontSize: "clamp(24px, 2.8vw, 34px)",
    lineHeight: 1.2,
    fontWeight: 800,
    marginBottom: "14px",
  },
  sideText: {
    color: "#e9e3ff",
    fontSize: "15px",
    lineHeight: 1.7,
    marginBottom: "22px",
  },
  sideList: {
    listStyle: "none",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  sideListItem: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    fontSize: "14px",
    fontWeight: 600,
    color: "#ffffff",
  },
  card: {
    padding: "clamp(26px, 3.5vw, 44px)",
  },
  icon: {
    width: "52px",
    height: "52px",
    background: "#f2effa",
    color: "#2b1b4b",
    borderRadius: "13px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "14px",
  },
  heading: {
    color: "#2b1b4b",
    fontSize: "25px",
    fontWeight: 800,
    marginBottom: "6px",
  },
  subtitle: {
    color: "#6b5f8a",
    fontSize: "14px",
    marginBottom: "20px",
  },
  gridTwo: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
    gap: "16px",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    marginBottom: "14px",
  },
  label: {
    color: "#2b1b4b",
    fontWeight: 700,
    fontSize: "13px",
  },
  input: {
    width: "100%",
    padding: "11px 13px",
    border: "2px solid #d9d2ec",
    borderRadius: "10px",
    outline: "none",
    fontSize: "14px",
    color: "#2b1b4b",
    background: "#ffffff",
  },
  lockedRole: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    background: "#e2f7f4",
    border: "1.5px solid #0e8f86",
    color: "#0a6b64",
    padding: "12px 14px",
    borderRadius: "10px",
    fontSize: "14px",
    fontWeight: 700,
    marginTop: "6px",
  },
  roles: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "12px",
  },
  roleButton: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    padding: "12px",
    border: "2px solid #d9d2ec",
    background: "#ffffff",
    color: "#6b5f8a",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: 700,
  },
  selectedRole: {
    background: "#2b1b4b",
    borderColor: "#2b1b4b",
    color: "#ffffff",
  },
  submit: {
    width: "100%",
    marginTop: "20px",
    padding: "13px",
    fontSize: "15px",
    cursor: "pointer",
  },
  error: {
    background: "#fde8e2",
    borderLeft: "4px solid #e4572e",
    color: "#a63a1b",
    padding: "12px",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: 600,
    marginBottom: "15px",
  },
  loginText: {
    textAlign: "center",
    marginTop: "18px",
    color: "#6b5f8a",
    fontSize: "14px",
  },
  link: {
    color: "#0e8f86",
    fontWeight: 700,
    textDecoration: "underline",
  },
};

export default Register;
