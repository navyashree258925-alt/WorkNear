import { useRef, useState } from "react";

function Tilt3DCard({
  as = "div",
  children,
  className = "",
  style = {},
  intensity = 11,
  onClick,
  type = "button",
  ...rest
}) {
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({
    rx: 0,
    ry: 0,
    gx: 50,
    gy: 50,
    hovered: false,
  });

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * intensity * 2;
    const rx = (0.5 - py) * intensity * 2;
    setTilt({
      rx,
      ry,
      gx: px * 100,
      gy: py * 100,
      hovered: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({
      rx: 0,
      ry: 0,
      gx: 50,
      gy: 50,
      hovered: false,
    });
  };

  const Tag = as === "button" ? "button" : "div";

  return (
    <Tag
      ref={cardRef}
      type={as === "button" ? type : undefined}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`tilt-3d-card ${className}`}
      style={{
        ...style,
        position: "relative",
        transformStyle: "preserve-3d",
        transform: tilt.hovered
          ? `perspective(1000px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateY(-4px) scale3d(1.015, 1.015, 1.015)`
          : "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px) scale3d(1, 1, 1)",
        transition: tilt.hovered
          ? "transform 0.08s ease-out, box-shadow 0.18s ease"
          : "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease",
      }}
      {...rest}
    >
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "inherit",
          pointerEvents: "none",
          opacity: tilt.hovered ? 1 : 0,
          transition: "opacity 0.22s ease",
          background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255, 255, 255, 0.42) 0%, rgba(255, 255, 255, 0.08) 42%, transparent 72%)`,
          zIndex: 2,
        }}
      />
      {children}
    </Tag>
  );
}

export default Tilt3DCard;
