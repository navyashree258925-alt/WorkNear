import { Link } from "react-router-dom";
import {
  MapPin,
  Briefcase,
  Users,
  CheckCircle,
  ArrowRight,
  ShieldCheck,
  CalendarCheck,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Tilt3DCard from "../components/Tilt3DCard";
import Hero3DScene from "../components/Hero3DScene";
import { useAuth } from "../context/AuthContext";

function Home() {
  const { user, isAuthenticated } = useAuth();

  const findJobTarget =
    isAuthenticated && user?.role === "worker"
      ? "/worker"
      : "/login?role=worker&redirect=/worker";

  const postJobTarget =
    isAuthenticated && user?.role === "employer"
      ? "/post-job"
      : "/login?role=employer&redirect=/post-job";

  return (
    <>
      <Navbar />

      <main style={styles.page}>
        <section style={styles.heroWrap}>
          <div style={styles.hero}>
            <div style={styles.heroContent}>
              <span style={styles.tag}>YOUR NEIGHBORHOOD, YOUR OPPORTUNITY</span>

              <h1 style={styles.heading}>
                Daily work and daily workers,
                <br />
                <span style={styles.highlight}>in the same neighbourhood.</span>
              </h1>

              <p style={styles.description}>
                WorkNear connects local workers with nearby shops, businesses
                and households looking for daily workers. Find opportunities,
                apply easily, and fill vacancies fast.
              </p>

              <div style={styles.actions}>
                <Link
                  to={
                    isAuthenticated
                      ? user?.role === "admin"
                        ? "/admin"
                        : user?.role === "employer"
                          ? "/employer"
                          : "/worker"
                      : "/register"
                  }
                  className="btn-3d-gold"
                  style={styles.primaryButton}
                >
                  {isAuthenticated ? "Go to Dashboard" : "Get Started"}{" "}
                  <ArrowRight size={18} />
                </Link>

                {(!isAuthenticated || user?.role === "worker") && (
                  <Link
                    to={findJobTarget}
                    className="btn-3d-white"
                    style={styles.secondaryButton}
                  >
                    Find a Job
                  </Link>
                )}

                {(!isAuthenticated || user?.role === "employer") && (
                  <Link
                    to={postJobTarget}
                    className="btn-3d-glass"
                    style={styles.ghostButton}
                  >
                    Post a Job
                  </Link>
                )}
              </div>
            </div>

            <Hero3DScene variant="home" />
          </div>
        </section>

        <section id="about" style={styles.section}>
          <div style={styles.sectionHead}>
            <h2 style={styles.sectionTitle}>Why WorkNear?</h2>
            <p style={styles.sectionDescription}>
              Built for small shops, households, and local daily workers.
            </p>
          </div>

          <div style={styles.featureGrid}>
            <Tilt3DCard style={styles.featureCard}>
              <div className="tilt-pop" style={styles.featureIcon}>
                <Users size={26} />
              </div>
              <h3 className="tilt-pop" style={styles.cardTitle}>
                Fixed Vacancies
              </h3>
              <p style={styles.cardText}>
                Each job has a set number of vacancies and closes automatically
                when all spots are filled.
              </p>
            </Tilt3DCard>

            <Tilt3DCard style={styles.featureCard}>
              <div className="tilt-pop" style={styles.featureIconSky}>
                <CalendarCheck size={26} />
              </div>
              <h3 className="tilt-pop" style={styles.cardTitle}>
                No Double-Booking
              </h3>
              <p style={styles.cardText}>
                A worker cannot be accepted for two different jobs on the same
                work date.
              </p>
            </Tilt3DCard>

            <Tilt3DCard style={styles.featureCard}>
              <div className="tilt-pop" style={styles.featureIconTeal}>
                <ShieldCheck size={26} />
              </div>
              <h3 className="tilt-pop" style={styles.cardTitle}>
                Privacy First
              </h3>
              <p style={styles.cardText}>
                Exact work address and employer phone number stay hidden until a
                worker is accepted.
              </p>
            </Tilt3DCard>
          </div>
        </section>

        <section style={styles.sectionAlt}>
          <div style={styles.sectionHead}>
            <h2 style={styles.sectionTitle}>How WorkNear Works</h2>
            <p style={styles.sectionDescription}>
              A simple three-step flow to connect employers and local workers.
            </p>
          </div>

          <div style={styles.featureGrid}>
            <Tilt3DCard style={styles.featureCard}>
              <div className="tilt-pop" style={styles.stepIcon}>
                <Briefcase size={26} />
              </div>
              <h3 className="tilt-pop" style={styles.cardTitle}>
                1. Post
              </h3>
              <p style={styles.cardText}>
                Employers post daily work with locality, timing, pay, and
                vacancies.
              </p>
            </Tilt3DCard>

            <Tilt3DCard style={styles.featureCard}>
              <div className="tilt-pop" style={styles.stepIcon}>
                <MapPin size={26} />
              </div>
              <h3 className="tilt-pop" style={styles.cardTitle}>
                2. Apply
              </h3>
              <p style={styles.cardText}>
                Workers browse nearby jobs by category or locality and apply in
                one click.
              </p>
            </Tilt3DCard>

            <Tilt3DCard style={styles.featureCard}>
              <div className="tilt-pop" style={styles.stepIcon}>
                <CheckCircle size={26} />
              </div>
              <h3 className="tilt-pop" style={styles.cardTitle}>
                3. Accept
              </h3>
              <p style={styles.cardText}>
                Employers accept workers, unlocking exact address and contact
                details.
              </p>
            </Tilt3DCard>
          </div>
        </section>

        <section style={styles.bannerWrap}>
          <div style={styles.bottomBanner}>
            <h2 style={styles.bannerHeading}>Start finding opportunities today.</h2>
            <p style={styles.bannerSub}>
              Join WorkNear and connect with employers and workers in your area.
            </p>
            <div style={styles.bannerActions}>
              <Link
                to="/register"
                className="btn-3d-gold"
                style={styles.bannerButton}
              >
                Create Your Account
              </Link>
              <Link
                to={postJobTarget}
                className="btn-3d-glass"
                style={styles.bannerSecondary}
              >
                Post a Job as Employer
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer style={styles.footer}>
        <h3>WorkNear</h3>
        <p>Connecting local workers with nearby opportunities.</p>
        <p style={{ opacity: 0.75, fontSize: "13px" }}>
          © 2026 WorkNear. All rights reserved.
        </p>
      </footer>
    </>
  );
}

const styles = {
  page: {
    width: "100%",
    minHeight: "calc(100vh - 74px)",
  },
  heroWrap: {
    width: "100%",
    padding: "28px clamp(18px, 3vw, 44px) 18px",
  },
  hero: {
    width: "100%",
    padding: "clamp(32px, 5vw, 58px) clamp(24px, 4vw, 52px)",
    borderRadius: "26px",
    border: "1px solid rgba(255, 255, 255, 0.22)",
    background:
      "radial-gradient(circle at 88% 12%, rgba(251, 191, 36, 0.34) 0%, transparent 40%), radial-gradient(circle at 12% 90%, rgba(20, 184, 166, 0.28) 0%, transparent 42%), linear-gradient(135deg, #0f172a 0%, #312e81 52%, #0d9488 100%)",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "36px",
    flexWrap: "wrap",
    boxShadow:
      "0 24px 48px -14px rgba(15, 23, 42, 0.5), 0 8px 0 #1e1b4b, inset 0 1px 1px rgba(255, 255, 255, 0.28)",
  },
  heroContent: {
    flex: "1 1 480px",
  },
  tag: {
    display: "inline-block",
    background: "rgba(253, 230, 138, 0.16)",
    border: "1px solid rgba(253, 230, 138, 0.45)",
    color: "#fde68a",
    padding: "5px 13px",
    borderRadius: "99px",
    fontSize: "11px",
    fontWeight: 800,
    letterSpacing: "1.6px",
  },
  heading: {
    color: "#ffffff",
    fontSize: "clamp(32px, 4.5vw, 52px)",
    lineHeight: 1.12,
    margin: "16px 0",
    fontWeight: 900,
    textShadow: "0 4px 16px rgba(15, 23, 42, 0.35)",
  },
  highlight: {
    color: "#fde68a",
  },
  description: {
    color: "#e0e7ff",
    fontSize: "16px",
    lineHeight: 1.75,
    maxWidth: "60ch",
  },
  actions: {
    display: "flex",
    gap: "14px",
    flexWrap: "wrap",
    marginTop: "28px",
  },
  primaryButton: {
    padding: "13px 24px",
    fontSize: "15px",
  },
  secondaryButton: {
    padding: "13px 24px",
    fontSize: "15px",
  },
  ghostButton: {
    padding: "12px 24px",
    fontSize: "15px",
  },
  section: {
    width: "100%",
    padding: "36px clamp(18px, 3vw, 44px) 16px",
  },
  sectionAlt: {
    width: "100%",
    padding: "28px clamp(18px, 3vw, 44px) 36px",
  },
  sectionHead: {
    marginBottom: "22px",
  },
  sectionTitle: {
    color: "#1e1b4b",
    fontSize: "28px",
    fontWeight: 900,
  },
  sectionDescription: {
    color: "#475569",
    marginTop: "6px",
    fontSize: "15px",
  },
  featureGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "22px",
  },
  featureCard: {
    background: "linear-gradient(180deg, #ffffff 0%, #f8faff 100%)",
    padding: "28px 24px",
    borderRadius: "20px",
    border: "1.5px solid #d8dff8",
    boxShadow:
      "0 18px 34px -12px rgba(30, 27, 75, 0.16), 0 6px 0 #cbd5e1, inset 0 1px 0 rgba(255, 255, 255, 0.95)",
  },
  featureIcon: {
    width: "56px",
    height: "56px",
    marginBottom: "16px",
    borderRadius: "15px",
    background: "linear-gradient(145deg, #6366f1, #4338ca)",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 10px 20px -4px rgba(67, 56, 202, 0.45)",
  },
  featureIconSky: {
    width: "56px",
    height: "56px",
    marginBottom: "16px",
    borderRadius: "15px",
    background: "linear-gradient(145deg, #38bdf8, #0284c7)",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 10px 20px -4px rgba(2, 132, 199, 0.45)",
  },
  featureIconTeal: {
    width: "56px",
    height: "56px",
    marginBottom: "16px",
    borderRadius: "15px",
    background: "linear-gradient(145deg, #2dd4bf, #0d9488)",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 10px 20px -4px rgba(13, 148, 136, 0.45)",
  },
  stepIcon: {
    width: "56px",
    height: "56px",
    marginBottom: "16px",
    borderRadius: "15px",
    background: "linear-gradient(145deg, #14b8a6, #0f766e)",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 10px 20px -4px rgba(13, 148, 136, 0.4)",
  },
  cardTitle: {
    color: "#1e1b4b",
    fontSize: "19px",
    fontWeight: 800,
    marginBottom: "8px",
  },
  cardText: {
    color: "#475569",
    fontSize: "14px",
    lineHeight: 1.65,
  },
  bannerWrap: {
    width: "100%",
    padding: "12px clamp(18px, 3vw, 44px) 48px",
  },
  bottomBanner: {
    width: "100%",
    padding: "46px 24px",
    textAlign: "center",
    borderRadius: "24px",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    background:
      "linear-gradient(135deg, #0f172a 0%, #312e81 55%, #4338ca 100%)",
    color: "#ffffff",
    boxShadow:
      "0 20px 40px -14px rgba(15, 23, 42, 0.48), 0 7px 0 #1e1b4b",
  },
  bannerHeading: {
    fontSize: "28px",
    fontWeight: 900,
    marginBottom: "8px",
  },
  bannerSub: {
    color: "#e0e7ff",
    fontSize: "15px",
  },
  bannerActions: {
    display: "flex",
    justifyContent: "center",
    gap: "14px",
    flexWrap: "wrap",
    marginTop: "24px",
  },
  bannerButton: {
    padding: "13px 24px",
  },
  bannerSecondary: {
    padding: "12px 24px",
  },
  footer: {
    width: "100%",
    background: "#0f172a",
    color: "#e0e7ff",
    textAlign: "center",
    padding: "28px 20px",
    lineHeight: 1.8,
  },
};

export default Home;
