// screens/equipment/EquipmentDetailScreen.jsx — fiche matériel (§4.7, DEC-084)
// + avis communautaires (DEC-086) : note moyenne, dépôt/mise à jour, retrait.
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import ReactMarkdown from "react-markdown";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import usePageTitle from "../../hooks/usePageTitle";
import Button from "../../components/common/Button/Button";
import {
  useGetEquipmentItemQuery,
  useGetEquipmentReviewsQuery,
  useUpsertEquipmentReviewMutation,
  useDeleteEquipmentReviewMutation,
} from "../../slices/equipmentApiSlice";
import "./Equipment.scss";

const starsFor = (n) => "★".repeat(Math.round(n)) + "☆".repeat(5 - Math.round(n));

const EquipmentDetailScreen = () => {
  const { t } = useTranslation();
  const { slug } = useParams();
  const { userInfo } = useSelector((state) => state.auth);
  const { data: item, isLoading, error } = useGetEquipmentItemQuery(slug);
  const { data: reviewsData } = useGetEquipmentReviewsQuery(slug);
  const [upsertReview, { isLoading: savingReview }] = useUpsertEquipmentReviewMutation();
  const [deleteReview] = useDeleteEquipmentReviewMutation();
  usePageTitle(item ? `${item.brand} ${item.name}` : t("equipment.title"));

  const isAdmin = ["admin", "superadmin"].includes(userInfo?.role);
  const [reviewForm, setReviewForm] = useState(null); // {rating, comment, owned}
  const [reviewError, setReviewError] = useState(null);

  const submitReview = async (e) => {
    e.preventDefault();
    setReviewError(null);
    try {
      await upsertReview({ slug, ...reviewForm }).unwrap();
      setReviewForm(null);
    } catch (err) {
      setReviewError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const removeReview = async (review, asAdmin) => {
    const reason = asAdmin ? window.prompt(t("equipment.reviews.removePrompt")) : "";
    if (asAdmin && reason === null) return;
    await deleteReview({ id: review._id, reason });
  };

  if (isLoading) return <div className="dl-equipment container"><WaveLoader /></div>;
  if (error) {
    return (
      <div className="dl-equipment container">
        <p className="dl-admin-page__error">{error?.data?.message || t("auth.errors.generic")}</p>
        <Link to="/equipment" className="dl-dash__more">← {t("equipment.back")}</Link>
      </div>
    );
  }
  if (!item) return null;

  return (
    <div className="dl-equipment container">
      <nav className="dl-equipment__crumb">
        <Link to="/equipment">{t("equipment.title")}</Link> ›{" "}
        <span>{t(`equipment.categories.${item.category}`)}</span>
      </nav>

      <div className="dl-equipment__detail">
        <div className="dl-equipment__visual">
          {item.photo ? (
            <img src={item.photo} alt={`${item.brand} ${item.name}`} />
          ) : (
            <div className="dl-equipment__placeholder dl-equipment__placeholder--lg" aria-hidden="true">🎛</div>
          )}
        </div>

        <div className="dl-equipment__info">
          <span className="dl-equipment__brand">{item.brand}</span>
          <h1>{item.name}</h1>
          <div className="dl-tool__row">
            <em className="dl-pill">{t(`equipment.categories.${item.category}`)}</em>
            <em className="dl-pill">{t(`equipment.levels.${item.level || "intermediate"}`)}</em>
            {item.priceEur > 0 && (
              <em className="dl-pill dl-pill--violet">{t("equipment.priceAbout", { price: item.priceEur })}</em>
            )}
          </div>

          {item.description && (
            <div className="dl-equipment__desc">
              <ReactMarkdown>{item.description}</ReactMarkdown>
            </div>
          )}

          {item.specs?.length > 0 && (
            <>
              <h2>{t("equipment.specs")}</h2>
              <table className="dl-equipment__specs">
                <tbody>
                  {item.specs.map((spec) => (
                    <tr key={spec.label}>
                      <td>{spec.label}</td>
                      <td>{spec.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          <div className="dl-tool__row">
            {item.officialUrl && (
              <Button variant="secondary" href={item.officialUrl} target="_blank" rel="noopener noreferrer">
                {t("equipment.official")} ↗
              </Button>
            )}
            {item.docUrl && (
              <Button variant="ghost" href={item.docUrl} target="_blank" rel="noopener noreferrer">
                {t("equipment.docs")} ↗
              </Button>
            )}
          </div>
          <p className="dl-tool__hint">{t("equipment.disclaimer")}</p>
        </div>
      </div>

      {/* ===== Avis communautaires (DEC-086) ===== */}
      <section className="dl-equipment__reviews">
        <h2 className="dl-pro__subtitle">
          {t("equipment.reviews.title")}
          {item.ratingStats?.count > 0 && (
            <span className="dl-equipment__rating">
              {" "}
              {starsFor(item.ratingStats.avg)} {item.ratingStats.avg}/5 ·{" "}
              {t("equipment.reviews.count", { count: item.ratingStats.count })}
            </span>
          )}
        </h2>

        {userInfo ? (
          reviewForm ? (
            <form className="dl-admin-form" onSubmit={submitReview}>
              <div className="dl-admin-form__row">
                <select
                  value={reviewForm.rating}
                  onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                  aria-label={t("equipment.reviews.rating")}
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>{starsFor(n)} ({n}/5)</option>
                  ))}
                </select>
                <label className="dl-tool__row" style={{ gap: 8 }}>
                  <input
                    type="checkbox"
                    checked={reviewForm.owned}
                    onChange={(e) => setReviewForm({ ...reviewForm, owned: e.target.checked })}
                  />
                  <span>{t("equipment.reviews.owned")}</span>
                </label>
              </div>
              <textarea
                rows={3}
                minLength={20}
                maxLength={1000}
                required
                placeholder={t("equipment.reviews.commentPh")}
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              />
              {reviewError && <p className="dl-admin-page__error">{reviewError}</p>}
              <div className="dl-admin-form__row">
                <Button variant="primary" type="submit" disabled={savingReview}>
                  {t("equipment.reviews.publish")}
                </Button>
                <Button variant="ghost" onClick={() => setReviewForm(null)}>
                  {t("admin.articles.cancel")}
                </Button>
              </div>
            </form>
          ) : (
            <div className="dl-tool__row">
              <Button
                variant="secondary"
                onClick={() =>
                  setReviewForm({
                    rating: reviewsData?.mine?.rating || 5,
                    comment: reviewsData?.mine?.comment || "",
                    owned: reviewsData?.mine?.owned || false,
                  })
                }
              >
                {reviewsData?.mine ? t("equipment.reviews.editMine") : t("equipment.reviews.write")}
              </Button>
            </div>
          )
        ) : (
          <p className="dl-tool__hint">{t("equipment.reviews.loginFirst")}</p>
        )}

        {(reviewsData?.reviews || []).length === 0 ? (
          <p className="dl-tool__hint">{t("equipment.reviews.empty")}</p>
        ) : (
          <div className="dl-equipment__review-list">
            {reviewsData.reviews.map((review) => (
              <article key={review._id} className="dl-equipment__review">
                <header>
                  <strong>{review.author?.profile?.artistName || review.author?.name || "DJ"}</strong>
                  <span className="dl-equipment__rating">{starsFor(review.rating)}</span>
                  {review.owned && <em className="dl-pill dl-pill--ok">{t("equipment.reviews.owner")}</em>}
                </header>
                <p>{review.comment}</p>
                <footer className="dl-tool__hint">
                  {new Date(review.createdAt).toLocaleDateString()}
                  {(String(review.author?._id) === String(userInfo?._id) || isAdmin) && (
                    <>
                      {" · "}
                      <button
                        type="button"
                        className="dl-pill dl-pill--off"
                        onClick={() =>
                          removeReview(review, isAdmin && String(review.author?._id) !== String(userInfo?._id))
                        }
                      >
                        {t("equipment.reviews.remove")}
                      </button>
                    </>
                  )}
                </footer>
              </article>
            ))}
          </div>
        )}
      </section>

      {item.related?.length > 0 && (
        <>
          <h2 className="dl-pro__subtitle">{t("equipment.related")}</h2>
          <div className="dl-equipment__grid">
            {item.related.map((rel) => (
              <Link key={rel.slug} to={`/equipment/${rel.slug}`} className="dl-equipment__card">
                {rel.photo ? (
                  <img src={rel.photo} alt={rel.name} loading="lazy" />
                ) : (
                  <div className="dl-equipment__placeholder" aria-hidden="true">🎛</div>
                )}
                <span className="dl-equipment__brand">{rel.brand}</span>
                <strong>{rel.name}</strong>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default EquipmentDetailScreen;
