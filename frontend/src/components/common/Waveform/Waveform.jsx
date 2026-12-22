// components/common/Waveform/Waveform.jsx
// Waveform signature de la charte « Néon Club » : barres violettes animées
// avec halo. Animation coupée si l'utilisateur préfère réduire les mouvements.
import { useEffect, useRef } from "react";
import "./Waveform.scss";

const Waveform = ({ height = 110 }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame;
    let t = 0;

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      const n = Math.max(24, Math.floor(canvas.width / (8 * dpr)));
      const mid = canvas.height / 2;
      const w = canvas.width / n;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.shadowColor = "rgba(162, 75, 255, 0.9)";
      ctx.shadowBlur = 10 * dpr;

      for (let i = 0; i < n; i++) {
        const env = Math.sin((i / n) * Math.PI);
        const h = mid * env * (0.3 + 0.7 * Math.abs(Math.sin(i * 0.57 + t)));
        ctx.fillStyle = i % 7 === 0 ? "#E879F9" : "#A24BFF";
        ctx.fillRect(i * w + w * 0.25, mid - h, w * 0.5, h * 2);
      }

      t += 0.012;
      if (!reduced) frame = requestAnimationFrame(draw);
    };

    draw();
    window.addEventListener("resize", draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", draw);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="dl-waveform"
      style={{ height }}
      aria-hidden="true"
    />
  );
};

export default Waveform;
