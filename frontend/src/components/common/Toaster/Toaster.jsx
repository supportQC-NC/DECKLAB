// components/common/Toaster/Toaster.jsx — pile de toasts (DEC-029).
import { useEffect, useState } from "react";
import "./Toaster.scss";

let nextId = 1;

const Toaster = () => {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const onToast = (e) => {
      const id = nextId++;
      setToasts((list) => [...list, { id, ...e.detail }]);
      setTimeout(() => {
        setToasts((list) => list.filter((toastItem) => toastItem.id !== id));
      }, 4200);
    };
    window.addEventListener("dl-toast", onToast);
    return () => window.removeEventListener("dl-toast", onToast);
  }, []);

  return (
    <div className="dl-toaster" aria-live="polite">
      {toasts.map(({ id, message, type }) => (
        <div key={id} className={`dl-toaster__toast dl-toaster__toast--${type}`}>
          {type === "success" ? "✓" : type === "error" ? "✕" : "ℹ"} {message}
        </div>
      ))}
    </div>
  );
};

export default Toaster;
