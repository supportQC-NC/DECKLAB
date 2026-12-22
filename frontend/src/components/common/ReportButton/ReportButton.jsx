// components/common/ReportButton/ReportButton.jsx
// Bouton « Signaler » discret (connectés uniquement) — alimente la file
// de modération (DEC-019). Utilisé sur les articles ; les fiches et profils
// publics l'utiliseront à leur arrivée.
import { useState } from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { RiFlagLine } from "react-icons/ri";
import { useCreateReportMutation } from "../../../slices/moderationApiSlice";
import "./ReportButton.scss";

const CATEGORIES = ["spam", "inappropriate", "false_info", "harassment", "other"];

const ReportButton = ({ targetType, targetId }) => {
  const { t } = useTranslation();
  const { userInfo } = useSelector((state) => state.auth);
  const [createReport, { isLoading }] = useCreateReportMutation();

  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState("spam");
  const [message, setMessage] = useState("");
  const [feedback, setFeedback] = useState(null);

  if (!userInfo) return null; // signalement réservé aux comptes connectés

  const submit = async (e) => {
    e.preventDefault();
    try {
      const res = await createReport({ targetType, targetId, category, message }).unwrap();
      setFeedback(res.message);
      setOpen(false);
    } catch (err) {
      setFeedback(err?.data?.message || t("auth.errors.generic"));
    }
  };

  return (
    <div className="dl-report">
      {feedback ? (
        <span className="dl-report__feedback">{feedback}</span>
      ) : open ? (
        <form className="dl-report__form" onSubmit={submit}>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {t(`reports.categories.${c}`)}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder={t("reports.detail")}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={1000}
          />
          <button type="submit" className="dl-pill dl-pill--off" disabled={isLoading}>
            {t("reports.send")}
          </button>
          <button type="button" className="dl-pill" onClick={() => setOpen(false)}>
            {t("admin.articles.cancel")}
          </button>
        </form>
      ) : (
        <button type="button" className="dl-report__trigger" onClick={() => setOpen(true)}>
          <RiFlagLine aria-hidden="true" /> {t("reports.report")}
        </button>
      )}
    </div>
  );
};

export default ReportButton;
