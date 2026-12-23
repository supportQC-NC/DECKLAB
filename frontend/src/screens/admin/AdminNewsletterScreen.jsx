// screens/admin/AdminNewsletterScreen.jsx — gestion de la newsletter (DEC-042) :
// abonnés (recherche, suppression), envoi de campagnes.
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  useGetNewsletterSubscribersQuery,
  useDeleteNewsletterSubscriberMutation,
  useSendNewsletterCampaignMutation,
} from "../../slices/newsletterApiSlice";
import Button from "../../components/common/Button/Button";

const AdminNewsletterScreen = () => {
  const { t, i18n } = useTranslation();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const { data, isLoading } = useGetNewsletterSubscribersQuery({ page, search });
  const [deleteSubscriber] = useDeleteNewsletterSubscriberMutation();
  const [sendCampaign, { isLoading: sending }] = useSendNewsletterCampaignMutation();

  const [subject, setSubject] = useState("");
  const [html, setHtml] = useState("");
  const [notice, setNotice] = useState(null);
  const [error, setError] = useState(null);

  const fmtDate = (iso) =>
    new Date(iso).toLocaleDateString(
      i18n.resolvedLanguage === "en" ? "en-GB" : "fr-FR"
    );

  const submitCampaign = async (e) => {
    e.preventDefault();
    setNotice(null);
    setError(null);
    if (!window.confirm(t("newsletter.admin.confirmSend", { count: data?.total || 0 }))) {
      return;
    }
    try {
      const res = await sendCampaign({ subject, html }).unwrap();
      setNotice(res.message);
      setSubject("");
      setHtml("");
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const remove = async (subscriber) => {
    setError(null);
    try {
      await deleteSubscriber(subscriber._id).unwrap();
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  return (
    <div className="dl-admin-page">
      <h1 className="dl-admin-page__title">{t("admin.nav.newsletter")}</h1>

      {notice && <p className="dl-auth__success">{notice}</p>}
      {error && <p className="dl-admin-page__error">{error}</p>}

      {/* ===== Campagne ===== */}
      <form onSubmit={submitCampaign} className="dl-admin-form" style={{ marginBottom: 28 }}>
        <h2 className="dl-pro__subtitle">{t("newsletter.admin.campaignTitle")}</h2>
        <input
          type="text"
          placeholder={t("newsletter.admin.subject")}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          required
          maxLength={150}
        />
        <textarea
          rows={8}
          placeholder={t("newsletter.admin.body")}
          value={html}
          onChange={(e) => setHtml(e.target.value)}
          required
        />
        <p className="dl-tool__hint">{t("newsletter.admin.bodyHint")}</p>
        <div>
          <Button variant="primary" type="submit" disabled={sending}>
            {sending ? t("admin.loading") : t("newsletter.admin.send")}
          </Button>
        </div>
      </form>

      {/* ===== Abonnés ===== */}
      <div className="dl-admin-page__toolbar">
        <input
          type="text"
          placeholder={t("newsletter.admin.search")}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        {data && (
          <span className="dl-pill">
            {t("newsletter.admin.total", { count: data.total })}
          </span>
        )}
      </div>

      {isLoading && <WaveLoader />}

      {data && (
        <>
          <div className="dl-admin-page__table-wrap">
            <table>
              <thead>
                <tr>
                  <th>E-mail</th>
                  <th>{t("newsletter.admin.locale")}</th>
                  <th>{t("newsletter.admin.source")}</th>
                  <th>{t("admin.logs.date")}</th>
                  <th>{t("admin.users.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {data.subscribers.length === 0 && (
                  <tr>
                    <td colSpan={5}>{t("newsletter.admin.empty")}</td>
                  </tr>
                )}
                {data.subscribers.map((subscriber) => (
                  <tr key={subscriber._id}>
                    <td>{subscriber.email}</td>
                    <td>{subscriber.locale?.toUpperCase()}</td>
                    <td>{subscriber.source}</td>
                    <td>{fmtDate(subscriber.createdAt)}</td>
                    <td>
                      <button
                        type="button"
                        className="dl-pill"
                        onClick={() => remove(subscriber)}
                      >
                        {t("newsletter.admin.remove")}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {data.pages > 1 && (
            <div className="dl-admin-page__toolbar">
              <button type="button" className="dl-pill" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>←</button>
              <span>{data.page} / {data.pages}</span>
              <button type="button" className="dl-pill" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)}>→</button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminNewsletterScreen;
