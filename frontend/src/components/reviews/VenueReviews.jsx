// components/reviews/VenueReviews.jsx — avis professionnels sur une fiche
// établissement (DEC-034, CLAUDE.md §5.5-5.7) : agrégats, liste, dépôt/édition,
// suivi de paiement, droit de réponse du pro, signalement.
import { useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { RiShieldCheckLine, RiEditLine, RiDeleteBin6Line } from "react-icons/ri";
import {
  useGetVenueReviewsQuery,
  useCreateReviewMutation,
  useUpdateReviewMutation,
  useDeleteReviewMutation,
  useReplyToReviewMutation,
} from "../../slices/reviewsApiSlice";
import Stars from "./Stars";
import ReportButton from "../common/ReportButton/ReportButton";
import Button from "../common/Button/Button";
import WaveLoader from "../common/WaveLoader/WaveLoader";
import "./Reviews.scss";

const CRITERIA = [
  "welcome", "commitments", "gear", "sound", "organization", "safety",
  "communication", "conditions", "contract", "fee", "paymentDelay",
];
const PAYMENT_STATUSES = ["not_specified", "as_agreed", "late", "partial", "unpaid", "dispute"];
const PAYMENT_PILL = {
  as_agreed: "ok",
  late: "warn",
  partial: "warn",
  unpaid: "bad",
  dispute: "bad",
};

const emptyForm = {
  gigDate: "",
  rating: 0,
  comment: "",
  paymentStatus: "not_specified",
  agreedDelayDays: "",
  paidAt: "",
  criteria: {},
};

const toForm = (review) => ({
  gigDate: review.gigDate ? review.gigDate.slice(0, 10) : "",
  rating: review.rating,
  comment: review.comment,
  paymentStatus: review.payment?.status || "not_specified",
  agreedDelayDays: review.payment?.agreedDelayDays ?? "",
  paidAt: review.payment?.paidAt ? review.payment.paidAt.slice(0, 10) : "",
  criteria: { ...review.criteria },
});

const ReviewForm = ({ initial, onSubmit, onCancel, isLoading, isEdit }) => {
  const { t } = useTranslation();
  const [form, setForm] = useState(initial);
  const [proof, setProof] = useState(null);
  const [showCriteria, setShowCriteria] = useState(false);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = (e) => {
    e.preventDefault();
    onSubmit(form, proof);
  };

  return (
    <form className="dl-reviews__form" onSubmit={submit}>
      <p className="dl-reviews__charter">{t("reviews.charter")}</p>

      <div className="dl-reviews__row">
        <label className="dl-reviews__field">
          {t("reviews.gigDate")}
          <input
            type="date"
            required
            max={new Date().toISOString().slice(0, 10)}
            value={form.gigDate}
            onChange={(e) => set("gigDate")(e.target.value)}
          />
        </label>
        <div className="dl-reviews__field">
          <span>{t("reviews.rating")}</span>
          <Stars value={form.rating} onChange={set("rating")} label={t("reviews.rating")} />
        </div>
      </div>

      <label className="dl-reviews__field">
        {t("reviews.comment")}
        <textarea
          rows={4}
          required
          minLength={30}
          maxLength={2000}
          placeholder={t("reviews.commentPlaceholder")}
          value={form.comment}
          onChange={(e) => set("comment")(e.target.value)}
        />
      </label>

      <div className="dl-reviews__row">
        <label className="dl-reviews__field">
          {t("reviews.payment.status")}
          <select
            value={form.paymentStatus}
            onChange={(e) => set("paymentStatus")(e.target.value)}
          >
            {PAYMENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {t(`reviews.payment.statuses.${s}`)}
              </option>
            ))}
          </select>
        </label>
        {form.paymentStatus !== "not_specified" && (
          <>
            <label className="dl-reviews__field">
              {t("reviews.payment.agreedDelay")}
              <input
                type="number"
                min="0"
                max="365"
                value={form.agreedDelayDays}
                onChange={(e) => set("agreedDelayDays")(e.target.value)}
              />
            </label>
            {["as_agreed", "late"].includes(form.paymentStatus) && (
              <label className="dl-reviews__field">
                {t("reviews.payment.paidAt")}
                <input
                  type="date"
                  value={form.paidAt}
                  onChange={(e) => set("paidAt")(e.target.value)}
                />
              </label>
            )}
          </>
        )}
      </div>

      <button
        type="button"
        className="dl-reviews__toggle"
        onClick={() => setShowCriteria((s) => !s)}
      >
        {showCriteria ? "−" : "+"} {t("reviews.criteriaToggle")}
      </button>
      {showCriteria && (
        <div className="dl-reviews__criteria-grid">
          {CRITERIA.map((c) => (
            <div key={c} className="dl-reviews__criterion">
              <span>{t(`reviews.criteria.${c}`)}</span>
              <Stars
                value={form.criteria[c] || 0}
                onChange={(v) =>
                  setForm((f) => ({ ...f, criteria: { ...f.criteria, [c]: v } }))
                }
                label={t(`reviews.criteria.${c}`)}
              />
            </div>
          ))}
        </div>
      )}

      {!isEdit && (
        <label className="dl-reviews__field">
          {t("reviews.proof")}
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.pdf"
            onChange={(e) => setProof(e.target.files?.[0] || null)}
          />
          <small>{t("reviews.proofHint")}</small>
        </label>
      )}

      <div className="dl-reviews__actions">
        <Button variant="primary" disabled={isLoading || !form.rating}>
          {isEdit ? t("reviews.saveEdit") : t("reviews.submit")}
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          {t("admin.articles.cancel")}
        </Button>
      </div>
    </form>
  );
};

const VenueReviews = ({ venueId }) => {
  const { t, i18n } = useTranslation();
  const { userInfo } = useSelector((state) => state.auth);
  const [page, setPage] = useState(1);
  const { data, isLoading } = useGetVenueReviewsQuery({ venueId, page });

  const [createReview, { isLoading: creating }] = useCreateReviewMutation();
  const [updateReview, { isLoading: updating }] = useUpdateReviewMutation();
  const [deleteReview] = useDeleteReviewMutation();
  const [replyToReview, { isLoading: replying }] = useReplyToReviewMutation();

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null); // review en cours d'édition
  const [replyFor, setReplyFor] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [error, setError] = useState(null);

  if (isLoading) return <WaveLoader />;
  if (!data || data.enabled === false) return null;

  const { stats, criteria, reviews, canReply, alreadyReviewed } = data;

  const fmtDate = (iso, opts) =>
    new Date(iso).toLocaleDateString(
      i18n.resolvedLanguage === "en" ? "en-GB" : "fr-FR",
      opts || { year: "numeric", month: "long" }
    );

  const buildPayload = (form) => ({
    gigDate: form.gigDate,
    rating: form.rating,
    comment: form.comment,
    criteria: form.criteria,
    payment: {
      status: form.paymentStatus,
      agreedDelayDays: form.agreedDelayDays === "" ? undefined : Number(form.agreedDelayDays),
      paidAt: form.paidAt || undefined,
    },
  });

  const submitCreate = async (form, proof) => {
    setError(null);
    const payload = buildPayload(form);
    const formData = new FormData();
    formData.append("gigDate", payload.gigDate);
    formData.append("rating", payload.rating);
    formData.append("comment", payload.comment);
    formData.append("criteria", JSON.stringify(payload.criteria));
    formData.append("payment", JSON.stringify(payload.payment));
    if (proof) formData.append("proof", proof);
    try {
      await createReview({ venueId, formData }).unwrap();
      setShowForm(false);
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const submitEdit = async (form) => {
    setError(null);
    try {
      await updateReview({ id: editing._id, data: buildPayload(form) }).unwrap();
      setEditing(null);
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const submitReply = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await replyToReview({ id: replyFor, text: replyText }).unwrap();
      setReplyFor(null);
      setReplyText("");
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  return (
    <section className="dl-reviews">
      <h3 className="dl-reviews__title">{t("reviews.title")}</h3>

      {stats.count > 0 ? (
        <div className="dl-reviews__stats">
          <div className="dl-reviews__avg">
            <strong>{stats.avg}</strong>
            <Stars value={stats.avg} />
            <span>{t("reviews.count", { count: stats.count })}</span>
          </div>
          {stats.paymentOkPct !== null && (
            <em
              className={`dl-pill dl-reviews__pay dl-reviews__pay--${
                stats.paymentOkPct >= 80 ? "ok" : stats.paymentOkPct >= 50 ? "warn" : "bad"
              }`}
            >
              {t("reviews.paymentOk", { pct: stats.paymentOkPct })}
            </em>
          )}
        </div>
      ) : (
        <p className="dl-reviews__empty">{t("reviews.empty")}</p>
      )}

      {Object.keys(criteria || {}).length > 0 && (
        <dl className="dl-reviews__criteria-avg">
          {Object.entries(criteria).map(([key, val]) => (
            <div key={key}>
              <dt>{t(`reviews.criteria.${key}`)}</dt>
              <dd>
                <Stars value={val.avg} /> {val.avg}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {error && <p className="dl-admin-page__error">{error}</p>}

      {!userInfo && (
        <p className="dl-reviews__login">
          <Link to="/login">{t("reviews.loginToReview")}</Link>
        </p>
      )}
      {userInfo && !canReply && !alreadyReviewed && !showForm && (
        <Button variant="secondary" onClick={() => setShowForm(true)}>
          {t("reviews.cta")}
        </Button>
      )}
      {showForm && (
        <ReviewForm
          initial={emptyForm}
          onSubmit={submitCreate}
          onCancel={() => setShowForm(false)}
          isLoading={creating}
        />
      )}

      <ul className="dl-reviews__list">
        {reviews.map((review) =>
          editing && editing._id === review._id ? (
            <li key={review._id} className="dl-reviews__item">
              <ReviewForm
                initial={toForm(review)}
                onSubmit={submitEdit}
                onCancel={() => setEditing(null)}
                isLoading={updating}
                isEdit
              />
            </li>
          ) : (
            <li key={review._id} className="dl-reviews__item">
              <header className="dl-reviews__item-head">
                <div>
                  <strong>{review.author?.name || t("reviews.anonymous")}</strong>
                  {review.verified && (
                    <em className="dl-pill dl-pill--ok dl-reviews__verified">
                      <RiShieldCheckLine aria-hidden="true" /> {t("reviews.verified")}
                    </em>
                  )}
                </div>
                <Stars value={review.rating} />
              </header>

              <p className="dl-reviews__meta">
                {t("reviews.gigOn", { date: fmtDate(review.gigDate) })}
                {review.edited && <> · {t("reviews.edited")}</>}
              </p>

              <p className="dl-reviews__comment">{review.comment}</p>

              {review.payment.status !== "not_specified" && (
                <em
                  className={`dl-pill dl-reviews__pay dl-reviews__pay--${
                    PAYMENT_PILL[review.payment.status] || "warn"
                  }`}
                >
                  {t(`reviews.payment.statuses.${review.payment.status}`)}
                </em>
              )}
              {review.hasProof && (
                <span className="dl-reviews__proof-flag">{t("reviews.proofProvided")}</span>
              )}

              {review.venueReply && (
                <blockquote className="dl-reviews__reply">
                  <strong>{t("reviews.venueReply")}</strong>
                  <p>{review.venueReply.text}</p>
                </blockquote>
              )}

              <footer className="dl-reviews__item-foot">
                {review.isMine && (
                  <>
                    <button type="button" className="dl-pill" onClick={() => setEditing(review)}>
                      <RiEditLine aria-hidden="true" /> {t("reviews.edit")}
                    </button>
                    <button
                      type="button"
                      className="dl-pill"
                      onClick={() => deleteReview(review._id)}
                    >
                      <RiDeleteBin6Line aria-hidden="true" /> {t("reviews.delete")}
                    </button>
                  </>
                )}
                {canReply && !review.venueReply && replyFor !== review._id && (
                  <button
                    type="button"
                    className="dl-pill"
                    onClick={() => setReplyFor(review._id)}
                  >
                    {t("reviews.reply")}
                  </button>
                )}
                <ReportButton targetType="review" targetId={review._id} />
              </footer>

              {replyFor === review._id && (
                <form className="dl-reviews__reply-form" onSubmit={submitReply}>
                  <textarea
                    rows={3}
                    required
                    minLength={10}
                    maxLength={2000}
                    placeholder={t("reviews.replyPlaceholder")}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                  />
                  <div className="dl-reviews__actions">
                    <Button variant="primary" disabled={replying}>
                      {t("reviews.sendReply")}
                    </Button>
                    <Button variant="ghost" onClick={() => setReplyFor(null)}>
                      {t("admin.articles.cancel")}
                    </Button>
                  </div>
                </form>
              )}
            </li>
          )
        )}
      </ul>

      {data.pages > 1 && (
        <div className="dl-reviews__pager">
          <button
            type="button"
            className="dl-pill"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            ←
          </button>
          <span>
            {page} / {data.pages}
          </span>
          <button
            type="button"
            className="dl-pill"
            disabled={page >= data.pages}
            onClick={() => setPage((p) => p + 1)}
          >
            →
          </button>
        </div>
      )}

      <p className="dl-reviews__transparency">
        {t("reviews.transparency", { count: stats.count })}
      </p>
    </section>
  );
};

export default VenueReviews;
