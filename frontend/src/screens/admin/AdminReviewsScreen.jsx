// screens/admin/AdminReviewsScreen.jsx — gestion des avis professionnels
// (DEC-034) : liste filtrée, retrait motivé, rétablissement. Journalisé.
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  useGetAdminReviewsQuery,
  useModerateReviewMutation,
} from "../../slices/reviewsApiSlice";
import Stars from "../../components/reviews/Stars";

const AdminReviewsScreen = () => {
  const { t, i18n } = useTranslation();
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState(null);

  const { data, isLoading } = useGetAdminReviewsQuery({ page, status, search });
  const [moderateReview] = useModerateReviewMutation();

  const act = async (review, action) => {
    setError(null);
    let reason;
    if (action === "remove") {
      // eslint-disable-next-line no-alert
      reason = window.prompt(t("reviews.admin.reasonPrompt"));
      if (reason === null) return;
    }
    try {
      await moderateReview({ id: review._id, action, reason }).unwrap();
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const fmtDate = (iso) =>
    new Date(iso).toLocaleDateString(
      i18n.resolvedLanguage === "en" ? "en-GB" : "fr-FR"
    );

  return (
    <div className="dl-admin-page">
      <h1 className="dl-admin-page__title">{t("admin.nav.reviews")}</h1>

      <div className="dl-admin-page__toolbar">
        <input
          type="text"
          placeholder={t("reviews.admin.searchVenue")}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">{t("venues.admin.allClaims")}</option>
          <option value="published">{t("reviews.admin.published")}</option>
          <option value="removed">{t("reviews.admin.removed")}</option>
        </select>
      </div>

      {error && <p className="dl-admin-page__error">{error}</p>}
      {isLoading && <WaveLoader />}

      {data && (
        <>
          <div className="dl-admin-page__table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t("admin.logs.date")}</th>
                  <th>{t("reviews.admin.venue")}</th>
                  <th>{t("reviews.admin.author")}</th>
                  <th>{t("reviews.rating")}</th>
                  <th>{t("reviews.comment")}</th>
                  <th>{t("reviews.payment.status")}</th>
                  <th>{t("admin.users.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {data.reviews.length === 0 && (
                  <tr>
                    <td colSpan={7}>{t("reviews.admin.empty")}</td>
                  </tr>
                )}
                {data.reviews.map((review) => (
                  <tr key={review._id}>
                    <td>{fmtDate(review.createdAt)}</td>
                    <td>
                      {review.venue?.name}
                      <br />
                      <small>
                        {review.venue?.city}, {review.venue?.country}
                      </small>
                    </td>
                    <td>
                      {review.author?.name}
                      <br />
                      <small>{review.author?.email}</small>
                      {review.verified && (
                        <>
                          <br />
                          <span className="dl-pill dl-pill--ok">
                            {t("reviews.verified")}
                          </span>
                        </>
                      )}
                    </td>
                    <td>
                      <Stars value={review.rating} />
                    </td>
                    <td style={{ whiteSpace: "normal", maxWidth: 320 }}>
                      {review.comment}
                      {review.proofFile && (
                        <>
                          <br />
                          <small>{t("reviews.admin.proofAt")} {review.proofFile}</small>
                        </>
                      )}
                      {review.status === "removed" && (
                        <>
                          <br />
                          <small>
                            {t("reviews.admin.removedReason")} : {review.removedReason || "—"}
                          </small>
                        </>
                      )}
                    </td>
                    <td>{t(`reviews.payment.statuses.${review.payment?.status || "not_specified"}`)}</td>
                    <td>
                      {review.status === "published" ? (
                        <button
                          type="button"
                          className="dl-pill"
                          onClick={() => act(review, "remove")}
                        >
                          {t("reviews.admin.remove")}
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="dl-pill dl-pill--ok"
                          onClick={() => act(review, "restore")}
                        >
                          {t("reviews.admin.restore")}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {data.pages > 1 && (
            <div className="dl-admin-page__toolbar">
              <button
                type="button"
                className="dl-pill"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                ←
              </button>
              <span>
                {data.page} / {data.pages}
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
        </>
      )}
    </div>
  );
};

export default AdminReviewsScreen;
