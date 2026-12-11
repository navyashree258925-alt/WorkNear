import { MapPin, CalendarDays, Clock, Users, Briefcase, Heart } from "lucide-react";

const CATEGORY_COLORS = {
  "Shop Work": "#0e8f86",
  "Household Work": "#7b4bd6",
  Cooking: "#a8582a",
  Cleaning: "#6f42c1",
  Delivery: "#2f6fdb",
  Construction: "#e4572e",
  Gardening: "#3a9d4a",
  "Event Work": "#d6457f",
  Other: "#2b1b4b",
};

function JobCard({
  job,
  onApply,
  showApply = true,
  isSaved = false,
  onToggleSave,
  children,
}) {
  if (!job) return null;

  const total = Math.max(1, Number(job.totalVacancies ?? job.vacancies ?? 1));
  const filled = Math.max(0, Number(job.filledVacancies ?? job.filled ?? 0));
  const remainingVacancies = Math.max(0, total - filled);
  const bannerColor = CATEGORY_COLORS[job.category] || "#0e8f86";
  const dotCount = Math.min(total, 10);

  const locality = job.locality || job.area || "Local area";
  const workDate = job.workDate || job.date || "";
  const payAmount = job.payAmount ?? job.pay ?? 0;
  const timing = job.endTime
    ? `${job.startTime || "--"} - ${job.endTime}`
    : job.startTime || "--";

  return (
    <article style={styles.card}>
      <div style={{ ...styles.banner, background: bannerColor }}>
        <div style={styles.bannerLeft}>
          <Briefcase size={16} color="#ffffff" />
          <span>{job.category || "General Work"}</span>
        </div>

        <div style={styles.bannerRight}>
          {onToggleSave && (
            <button
              type="button"
              onClick={() => onToggleSave(job)}
              title={isSaved ? "Saved for later" : "Save for later"}
              aria-label={isSaved ? "Remove from saved jobs" : "Save job for later"}
              style={{
                ...styles.heartBtn,
                background: isSaved ? "#ffffff" : "rgba(255, 255, 255, 0.22)",
              }}
            >
              <Heart
                size={15}
                color={isSaved ? "#e4572e" : "#ffffff"}
                fill={isSaved ? "#e4572e" : "none"}
              />
            </button>
          )}

          <div style={styles.payBadge}>
            ₹{payAmount}
            <small style={styles.payUnit}>/day</small>
          </div>
        </div>
      </div>

      <div style={styles.body}>
        <div style={styles.titleRow}>
          <h3 style={styles.title}>{job.title}</h3>
          <span
            style={{
              ...styles.statusTag,
              ...(job.status === "closed"
                ? styles.statusClosed
                : styles.statusOpen),
            }}
          >
            {job.status || "open"}
          </span>
        </div>

        <p style={styles.description}>{job.description}</p>

        <div style={styles.metaList}>
          <div style={styles.detail}>
            <MapPin size={15} color="#0e8f86" />
            <span>{locality}</span>
          </div>

          <div style={styles.detail}>
            <CalendarDays size={15} color="#0e8f86" />
            <span>{workDate}</span>
          </div>

          <div style={{ ...styles.detail, gridColumn: "1 / -1" }}>
            <Clock size={15} color="#0e8f86" />
            <span>{timing}</span>
          </div>
        </div>

        <div style={styles.slotsRow}>
          <div style={styles.dots}>
            {Array.from({ length: dotCount }).map((_, idx) => {
              const isFilled = idx < Math.min(filled, dotCount);
              return (
                <span
                  key={idx}
                  style={{
                    ...styles.dot,
                    background: isFilled ? "#0e8f86" : "transparent",
                  }}
                />
              );
            })}
          </div>
          <span style={styles.slotsText}>
            <Users size={14} color="#0a6b64" />
            {remainingVacancies} of {total} spots left
          </span>
        </div>

        {children ? (
          <div style={styles.footerSlot}>{children}</div>
        ) : (
          showApply && (
            <button
              type="button"
              style={{
                ...styles.button,
                opacity:
                  remainingVacancies === 0 || job.status === "closed" ? 0.55 : 1,
              }}
              disabled={remainingVacancies === 0 || job.status === "closed"}
              onClick={() => onApply?.(job)}
            >
              {remainingVacancies === 0 || job.status === "closed"
                ? "No Vacancies Left"
                : "Apply for Job"}
            </button>
          )
        )}
      </div>
    </article>
  );
}

const styles = {
  card: {
    background: "linear-gradient(180deg, #ffffff 0%, #f8faff 100%)",
    border: "1.5px solid #d8dff8",
    borderRadius: "18px",
    overflow: "hidden",
    boxShadow:
      "0 14px 28px -10px rgba(30, 27, 75, 0.16), 0 5px 0 #cbd5e1",
    display: "flex",
    flexDirection: "column",
  },
  banner: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "10px",
    padding: "12px 16px",
    color: "#ffffff",
    fontWeight: 700,
    fontSize: "13px",
  },
  bannerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  bannerRight: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  heartBtn: {
    width: "30px",
    height: "30px",
    borderRadius: "50%",
    border: "none",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },
  payBadge: {
    background: "#ffc145",
    color: "#2b1b4b",
    fontWeight: 800,
    fontSize: "14px",
    padding: "4px 11px",
    borderRadius: "99px",
    transform: "rotate(2deg)",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.14)",
  },
  payUnit: {
    fontWeight: 600,
    fontSize: "11px",
    marginLeft: "2px",
  },
  body: {
    padding: "18px",
    display: "flex",
    flexDirection: "column",
    flex: 1,
  },
  titleRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "10px",
    marginBottom: "8px",
  },
  title: {
    color: "#2b1b4b",
    fontSize: "18px",
    fontWeight: 800,
    lineHeight: 1.25,
  },
  statusTag: {
    fontSize: "11px",
    fontWeight: 800,
    textTransform: "uppercase",
    padding: "3px 9px",
    borderRadius: "99px",
    flexShrink: 0,
  },
  statusOpen: {
    background: "#c9f1ec",
    color: "#0a6b64",
  },
  statusClosed: {
    background: "#fbd9cf",
    color: "#a63a1b",
  },
  description: {
    color: "#6b5f8a",
    fontSize: "13px",
    lineHeight: 1.55,
    marginBottom: "14px",
  },
  metaList: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "8px 12px",
    marginBottom: "14px",
  },
  detail: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    color: "#2b1b4b",
    fontSize: "13px",
    fontWeight: 600,
  },
  slotsRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "10px",
    padding: "10px 12px",
    background: "#f6f3ff",
    borderRadius: "10px",
    marginBottom: "14px",
  },
  dots: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
  },
  dot: {
    width: "11px",
    height: "11px",
    borderRadius: "50%",
    border: "2px solid #0e8f86",
    display: "inline-block",
  },
  slotsText: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    fontSize: "12px",
    fontWeight: 700,
    color: "#0a6b64",
  },
  footerSlot: {
    marginTop: "auto",
  },
  button: {
    width: "100%",
    marginTop: "auto",
    padding: "11px 14px",
    border: "none",
    borderRadius: "10px",
    background: "#2b1b4b",
    color: "#ffffff",
    fontWeight: 700,
    fontSize: "14px",
    cursor: "pointer",
  },
};

export default JobCard;
