import { Link, useNavigate } from "react-router-dom";
import { LogOut, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav style={styles.navbar}>
      <Link to="/" style={styles.logo}>
        WorkNear<span style={styles.dot}>.</span>
      </Link>

      <div style={styles.links}>
        <a href="/#about" style={styles.link}>
          About
        </a>

        {!isAuthenticated ? (
          <>
            <Link to="/login?role=worker&redirect=/worker" style={styles.link}>
              Find a Job
            </Link>

            <Link
              to="/login?role=employer&redirect=/post-job"
              style={styles.link}
            >
              Post a Job
            </Link>

            <Link
              to="/login?role=admin&redirect=/admin"
              style={styles.link}
            >
              Admin
            </Link>

            <Link to="/login" className="btn-3d-gold" style={styles.loginBtn}>
              Log in
            </Link>
          </>
        ) : (
          <>
            {user?.role === "worker" && (
              <>
                <Link to="/worker" style={styles.link}>
                  Find Jobs
                </Link>
                <Link to="/worker?tab=applications" style={styles.link}>
                  My Applications
                </Link>
              </>
            )}

            {user?.role === "employer" && (
              <>
                <Link to="/employer" style={styles.link}>
                  Dashboard
                </Link>

                <Link to="/post-job" style={styles.link}>
                  Post a Job
                </Link>
              </>
            )}

            {user?.role === "admin" && (
              <Link to="/admin" style={styles.link}>
                Admin Dashboard
              </Link>
            )}

            <span style={styles.user}>
              <User size={15} color="#ffc145" />
              {user?.name || "User"}
              <span style={styles.roleTag}>{user?.role}</span>
            </span>

            <button onClick={handleLogout} style={styles.logout}>
              <LogOut size={15} />
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

const styles = {
  navbar: {
    width: "100%",
    minHeight: "74px",
    padding: "12px clamp(18px, 3vw, 44px)",
    background:
      "linear-gradient(90deg, #0f172a 0%, #1e1b4b 52%, #312e81 100%)",
    borderBottom: "1px solid rgba(255, 255, 255, 0.14)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    flexWrap: "wrap",
    position: "sticky",
    top: 0,
    zIndex: 30,
    boxShadow:
      "0 12px 28px -8px rgba(15, 23, 42, 0.55), 0 3px 0 rgba(67, 56, 202, 0.45)",
  },

  logo: {
    display: "flex",
    alignItems: "center",
    color: "#ffffff",
    fontSize: "26px",
    fontWeight: 900,
    textDecoration: "none",
    letterSpacing: "-0.7px",
  },

  dot: {
    color: "#fbbf24",
    fontSize: "34px",
    lineHeight: 0.9,
    marginLeft: "1px",
    textShadow: "0 0 12px rgba(251, 191, 36, 0.65)",
  },

  links: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    flexWrap: "wrap",
    gap: "24px",
  },

  link: {
    color: "#e9e3ff",
    fontSize: "15px",
    fontWeight: 600,
    textDecoration: "none",
  },

  loginBtn: {
    padding: "8px 18px",
    borderRadius: "10px",
    fontSize: "14px",
    fontWeight: 800,
    textDecoration: "none",
  },

  user: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    color: "#ffffff",
    fontSize: "14px",
    fontWeight: 600,
    background: "rgba(255, 255, 255, 0.1)",
    padding: "6px 12px",
    borderRadius: "99px",
  },

  roleTag: {
    background: "#0e8f86",
    color: "#ffffff",
    fontSize: "11px",
    fontWeight: 700,
    textTransform: "capitalize",
    padding: "2px 8px",
    borderRadius: "99px",
  },

  logout: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    border: "1.5px solid rgba(255, 255, 255, 0.45)",
    borderRadius: "9px",
    padding: "8px 14px",
    background: "transparent",
    color: "#ffffff",
    fontSize: "14px",
    fontWeight: 600,
    cursor: "pointer",
  },
};

export default Navbar;
