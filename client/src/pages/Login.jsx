import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { LogIn, Mail, Lock, Briefcase, UserCheck, Shield } from "lucide-react";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, logout } = useAuth();

  const roleParam = searchParams.get("role");
  const redirectParam = searchParams.get("redirect");
  const isEmployerFlow = roleParam === "employer";
  const isWorkerFlow = roleParam === "worker";
  const isAdminFlow = roleParam === "admin";
  const isLockedFlow = isEmployerFlow || isWorkerFlow || isAdminFlow;

  const [selectedRole, setSelectedRole] = useState(
    roleParam === "employer"
      ? "employer"
      : roleParam === "admin"
        ? "admin"
        : "worker",
  );

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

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

    try {
      setLoading(true);

      const user = await login(formData.email, formData.password);

      if (isEmployerFlow && user.role !== "employer") {
        logout();
        setError(
          "This account is registered as a Worker. Please sign in with an Employer account or create an Employer account to post a job.",
        );
        return;
      }

      if (isWorkerFlow && user.role !== "worker") {
        logout();
        setError(
          "This account is registered as an Employer. Please sign in with a Worker account or create a Worker account to find jobs.",
        );
        return;
      }

      if (isAdminFlow && user.role !== "admin") {
        logout();
        setError("This account does not have Admin access.");
        return;
      }

      if (redirectParam) {
        navigate(redirectParam);
      } else if (user.role === "admin") {
        navigate("/admin");
      } else if (user.role === "employer") {
        navigate("/employer");
      } else {
        navigate("/worker");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Login failed. Please check your email and password.",
      );
    } finally {
      setLoading(false);
    }
  };

  const registerHref = isEmployerFlow
    ? `/register?role=employer&redirect=${encodeURIComponent(redirectParam || "/post-job")}`
    : isWorkerFlow
      ? `/register?role=worker&redirect=${encodeURIComponent(redirectParam || "/worker")}`
      : `/register?role=${selectedRole}`;

  const flowCopy = isEmployerFlow
    ? {
        badge: "EMPLOYER PORTAL",
        sideTitle: "Post a job and hire local workers fast.",
        sideText:
          "Sign in with your employer account to publish job vacancies, review applicants, and unlock worker contacts.",
        heading: "Employer Login",
        subtitle: "Employer account required to post jobs.",
        lockedText: "Logging in as Employer only (Post a Job)",
        submitText: "Login as Employer",
        registerPrompt: "New employer? ",
        registerLabel: "Create Employer Account",
      }
    : isWorkerFlow
      ? {
          badge: "WORKER PORTAL",
          sideTitle: "Find daily local work in your neighbourhood.",
          sideText:
            "Sign in with your worker account to browse nearby jobs, apply in one click, and track your applications.",
          heading: "Worker Login",
          subtitle: "Worker account required to find and apply for jobs.",
          lockedText: "Logging in as Worker only (Find a Job)",
          submitText: "Login as Worker",
          registerPrompt: "New worker? ",
          registerLabel: "Create Worker Account",
        }
      : isAdminFlow
        ? {
            badge: "ADMIN PORTAL",
            sideTitle: "Oversee employers and workers across WorkNear.",
            sideText:
              "Sign in with your administrator account to monitor employers, posted jobs, applications, saved jobs, and completed work.",
            heading: "Admin Login",
            subtitle: "Administrator credentials required.",
            lockedText: "Logging in as Admin only",
            submitText: "Login as Admin",
            registerPrompt: "",
            registerLabel: "",
          }
        : {
            badge: "WORKNEAR ACCESS",
            sideTitle: "Welcome back to WorkNear.",
            sideText:
              "Sign in to browse daily local work, track your applications, or manage job postings.",
            heading: "Log in to your account",
            subtitle: "Choose your role and enter your credentials.",
            submitText:
              selectedRole === "admin" ? "Login as Admin" : "Login",
            registerPrompt: "Don't have an account? ",
            registerLabel: "Register Now",
          };

  return (
    <>
      <Navbar />

      <main style={styles.page}>
        <div style={styles.splitCard}>
          <div style={styles.sidePanel}>
            <span style={styles.sideBadge}>{flowCopy.badge}</span>
            <h1 style={styles.sideTitle}>{flowCopy.sideTitle}</h1>
            <p style={styles.sideText}>{flowCopy.sideText}</p>
          </div>

          <div style={styles.card}>
            <div style={styles.icon}>
              {isEmployerFlow ? (
                <Briefcase size={28} />
              ) : isWorkerFlow ? (
                <UserCheck size={28} />
              ) : isAdminFlow || selectedRole === "admin" ? (
                <Shield size={28} />
              ) : (
                <LogIn size={28} />
              )}
            </div>

            <h2 style={styles.heading}>{flowCopy.heading}</h2>

            <p style={styles.subtitle}>{flowCopy.subtitle}</p>

            {isLockedFlow ? (
              <div style={styles.lockedRole}>
                {isEmployerFlow ? (
                  <Briefcase size={18} />
                ) : isAdminFlow ? (
                  <Shield size={18} />
                ) : (
                  <UserCheck size={18} />
                )}
                <span>{flowCopy.lockedText}</span>
              </div>
            ) : (
              <div style={styles.roles}>
                <button
                  type="button"
                  onClick={() => setSelectedRole("worker")}
                  style={{
                    ...styles.roleButton,
                    ...(selectedRole === "worker" ? styles.selectedRole : {}),
                  }}
                >
                  <UserCheck size={18} />
                  Worker
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedRole("employer")}
                  style={{
                    ...styles.roleButton,
                    ...(selectedRole === "employer" ? styles.selectedRole : {}),
                  }}
                >
                  <Briefcase size={18} />
                  Employer
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedRole("admin")}
                  style={{
                    ...styles.roleButton,
                    ...(selectedRole === "admin" ? styles.selectedRole : {}),
                  }}
                >
                  <Shield size={18} />
                  Admin
                </button>
              </div>
            )}

            {error && <div style={styles.error}>{error}</div>}

            <form onSubmit={handleSubmit}>
              <label style={styles.label}>Email Address</label>

              <div style={styles.inputWrapper}>
                <Mail size={18} color="#0e8f86" />
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  style={styles.input}
                  required
                />
              </div>

              <label style={styles.label}>Password</label>

              <div style={styles.inputWrapper}>
                <Lock size={18} color="#0e8f86" />
                <input
                  type="password"
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  style={styles.input}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn-3d-indigo"
                style={styles.button}
                disabled={loading}
              >
                {loading ? "Logging in..." : flowCopy.submitText}
              </button>
            </form>

            {isAdminFlow || selectedRole === "admin" ? (
              <p style={styles.registerText}>
                Admin accounts are managed by the system.
              </p>
            ) : (
              <p style={styles.registerText}>
                {flowCopy.registerPrompt}
                <Link to={registerHref} style={styles.link}>
                  {flowCopy.registerLabel}
                </Link>
              </p>
            )}

            <Link to="/" style={styles.homeLink}>
              Back to Home
            </Link>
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
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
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
    padding: "clamp(28px, 4vw, 52px)",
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
    fontSize: "clamp(26px, 3vw, 36px)",
    lineHeight: 1.18,
    fontWeight: 800,
    marginBottom: "14px",
  },
  sideText: {
    color: "#e9e3ff",
    fontSize: "15px",
    lineHeight: 1.7,
    maxWidth: "46ch",
  },
  card: {
    padding: "clamp(28px, 4vw, 48px)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
  },
  icon: {
    width: "54px",
    height: "54px",
    background: "#f2effa",
    color: "#2b1b4b",
    borderRadius: "13px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "16px",
  },
  heading: {
    color: "#2b1b4b",
    fontSize: "26px",
    fontWeight: 800,
    marginBottom: "6px",
  },
  subtitle: {
    color: "#6b5f8a",
    fontSize: "14px",
    marginBottom: "20px",
  },
  lockedRole: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    background: "#e2f7f4",
    border: "1.5px solid #0e8f86",
    color: "#0a6b64",
    padding: "11px 14px",
    borderRadius: "10px",
    fontSize: "14px",
    fontWeight: 700,
    marginBottom: "16px",
  },
  roles: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "10px",
    marginBottom: "18px",
  },
  roleButton: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    padding: "11px",
    border: "2px solid #d9d2ec",
    background: "#ffffff",
    color: "#6b5f8a",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: 700,
    fontSize: "14px",
  },
  selectedRole: {
    background: "#2b1b4b",
    borderColor: "#2b1b4b",
    color: "#ffffff",
  },
  label: {
    display: "block",
    color: "#2b1b4b",
    fontWeight: 700,
    fontSize: "13px",
    margin: "14px 0 7px",
  },
  inputWrapper: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    border: "2px solid #d9d2ec",
    borderRadius: "10px",
    padding: "0 13px",
    background: "#ffffff",
  },
  input: {
    flex: 1,
    width: "100%",
    border: "none",
    outline: "none",
    padding: "12px 0",
    fontSize: "14px",
    background: "transparent",
    color: "#2b1b4b",
  },
  button: {
    width: "100%",
    marginTop: "24px",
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
    marginBottom: "14px",
  },
  registerText: {
    textAlign: "center",
    color: "#6b5f8a",
    fontSize: "14px",
    marginTop: "20px",
  },
  link: {
    color: "#0e8f86",
    fontWeight: 700,
    textDecoration: "underline",
  },
  homeLink: {
    display: "block",
    textAlign: "center",
    marginTop: "14px",
    color: "#6b5f8a",
    fontSize: "13px",
    fontWeight: 600,
  },
};

export default Login;
