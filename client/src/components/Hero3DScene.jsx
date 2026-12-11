import { Briefcase, Shield, CheckCircle2, MapPin, Users } from "lucide-react";

function Hero3DScene({ variant = "home" }) {
  const isAdmin = variant === "admin";

  return (
    <div
      className="scene-3d-stage"
      style={isAdmin ? styles.stageCompact : styles.stage}
    >
      {/* Glowing 3D ambient halo */}
      <div style={styles.glowOrb} />

      {/* Orbiting 3D ring */}
      <div className="orbit-3d-ring" style={styles.orbitRing} />
      <div className="orbit-3d-ring-alt" style={styles.orbitRingAlt} />

      {/* Real 6-face rotating CSS 3D Cube */}
      <div className="cube-3d-wrap">
        <div
          className="cube-3d"
          style={isAdmin ? styles.cubeCompact : styles.cube}
        >
          <div className="cube-face cube-front" style={styles.faceFront}>
            {isAdmin ? (
              <Shield size={42} color="#1e1b4b" />
            ) : (
              <Briefcase size={46} color="#1e1b4b" />
            )}
          </div>
          <div className="cube-face cube-back" style={styles.faceBack}>
            <Users size={40} color="#ffffff" />
          </div>
          <div className="cube-face cube-right" style={styles.faceRight}>
            <MapPin size={40} color="#ffffff" />
          </div>
          <div className="cube-face cube-left" style={styles.faceLeft}>
            <CheckCircle2 size={40} color="#1e1b4b" />
          </div>
          <div className="cube-face cube-top" style={styles.faceTop} />
          <div className="cube-face cube-bottom" style={styles.faceBottom} />
        </div>
      </div>

      {/* Floating 3D glassmorphic status chips */}
      {!isAdmin && (
        <>
          <div className="float-3d-chip" style={styles.chipTop}>
            <MapPin size={16} color="#06b6d4" />
            <span>Nearby Local Jobs</span>
          </div>

          <div className="float-3d-chip-delay" style={styles.chipBottom}>
            <CheckCircle2 size={17} color="#10b981" />
            <span>Verified Daily Work</span>
          </div>
        </>
      )}
    </div>
  );
}

const faceBase = {
  position: "absolute",
  inset: 0,
  borderRadius: "20px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  border: "2px solid rgba(255, 255, 255, 0.55)",
  backfaceVisibility: "visible",
};

const styles = {
  stage: {
    flex: "0 1 350px",
    minHeight: "290px",
    borderRadius: "26px",
    background:
      "linear-gradient(155deg, rgba(255,255,255,0.16) 0%, rgba(15,23,42,0.28) 100%)",
    border: "1px solid rgba(255, 255, 255, 0.28)",
    boxShadow:
      "0 24px 48px -12px rgba(15, 23, 42, 0.5), inset 0 1px 1px rgba(255,255,255,0.45)",
    backdropFilter: "blur(12px)",
    position: "relative",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    perspective: "900px",
    overflow: "hidden",
  },
  stageCompact: {
    width: "120px",
    height: "120px",
    position: "relative",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    perspective: "700px",
    flexShrink: 0,
  },
  glowOrb: {
    position: "absolute",
    width: "180px",
    height: "180px",
    borderRadius: "50%",
    background:
      "radial-gradient(circle, rgba(251,191,36,0.42) 0%, rgba(99,102,241,0.28) 55%, transparent 72%)",
    filter: "blur(10px)",
    pointerEvents: "none",
  },
  orbitRing: {
    position: "absolute",
    width: "215px",
    height: "215px",
    borderRadius: "50%",
    border: "2px dashed rgba(255, 255, 255, 0.32)",
    pointerEvents: "none",
  },
  orbitRingAlt: {
    position: "absolute",
    width: "175px",
    height: "175px",
    borderRadius: "50%",
    border: "1.5px solid rgba(56, 189, 248, 0.45)",
    pointerEvents: "none",
  },
  cube: {
    width: "108px",
    height: "108px",
  },
  cubeCompact: {
    width: "76px",
    height: "76px",
  },
  faceFront: {
    ...faceBase,
    background:
      "linear-gradient(145deg, rgba(253, 230, 138, 0.96), rgba(245, 158, 11, 0.94))",
    boxShadow: "inset 0 0 24px rgba(255,255,255,0.4)",
  },
  faceBack: {
    ...faceBase,
    background:
      "linear-gradient(145deg, rgba(99, 102, 241, 0.92), rgba(67, 56, 202, 0.94))",
  },
  faceRight: {
    ...faceBase,
    background:
      "linear-gradient(145deg, rgba(20, 184, 166, 0.92), rgba(13, 148, 136, 0.94))",
  },
  faceLeft: {
    ...faceBase,
    background:
      "linear-gradient(145deg, rgba(167, 243, 208, 0.92), rgba(52, 211, 153, 0.94))",
  },
  faceTop: {
    ...faceBase,
    background:
      "linear-gradient(145deg, rgba(199, 210, 254, 0.92), rgba(129, 140, 248, 0.92))",
  },
  faceBottom: {
    ...faceBase,
    background:
      "linear-gradient(145deg, rgba(30, 27, 75, 0.92), rgba(49, 46, 129, 0.92))",
  },
  chipTop: {
    position: "absolute",
    top: "18px",
    left: "18px",
    background: "rgba(255, 255, 255, 0.94)",
    color: "#1e1b4b",
    padding: "9px 14px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "12px",
    fontWeight: 800,
    boxShadow:
      "0 12px 24px rgba(15, 23, 42, 0.25), 0 4px 0 #cbd5e1",
  },
  chipBottom: {
    position: "absolute",
    bottom: "18px",
    right: "18px",
    background: "rgba(255, 255, 255, 0.95)",
    color: "#1e1b4b",
    padding: "10px 14px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "12px",
    fontWeight: 800,
    boxShadow:
      "0 12px 24px rgba(15, 23, 42, 0.25), 0 4px 0 #cbd5e1",
  },
};

export default Hero3DScene;
