// components/common/QrCode/QrCode.jsx — QR code SVG maison (DEC-053).
// Fond blanc + zone de silence obligatoires pour un scan fiable.
import { useMemo } from "react";
import { makeQrMatrix, qrToSvgPath } from "../../../utils/qrcode";
import "./QrCode.scss";

const QrCode = ({ value, size = 220, label }) => {
  const qr = useMemo(() => {
    const modules = makeQrMatrix(value);
    return modules ? qrToSvgPath(modules) : null;
  }, [value]);

  if (!qr) return null;

  return (
    <div className="dl-qr" style={{ width: size }}>
      <svg
        viewBox={`0 0 ${qr.viewSize} ${qr.viewSize}`}
        width={size}
        height={size}
        role="img"
        aria-label={label || value}
        shapeRendering="crispEdges"
      >
        <rect width={qr.viewSize} height={qr.viewSize} fill="#ffffff" />
        <path d={qr.path} fill="#06040b" />
      </svg>
    </div>
  );
};

export default QrCode;
