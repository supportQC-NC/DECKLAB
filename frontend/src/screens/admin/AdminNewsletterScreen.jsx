// screens/admin/AdminNewsletterScreen.jsx — centre newsletter (DEC-042/052) :
// éditeur VISUEL de campagne (aucun code requis), e-mail de test à soi-même,
// historique des campagnes, gestion des abonnés.
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { apiSlice } from "../../slices/apiSlice";
import {
  useGetNewsletterSubscribersQuery,
  useDeleteNewsletterSubscriberMutation,
  useSendNewsletterCampaignMutation,
} from "../../slices/newsletterApiSlice";
import RichEmailEditor, { wrapEmailHtml } from "../../components/Admin/RichEmailEditor";
import Button from "../../components/common/Button/Button";

const extraApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCampaigns: builder.query({
      query: () => "/api/admin/newsletter/campaigns",
      providesTags: ["Newsletter"],
    }),
    sendNewsletterTest: builder.mutation({
      query: (body) => ({ url: "/api/admin/newsletter/test", method: "POST", body }),
    }),
  }),
  overrideExisting: false,
});
const { useGetCampaignsQuery, useSendNewsletterTestMutation } = extraApi;

const AdminNewsletterScreen = () => {
  const { t, i18n } = useTranslation();
  const [tab, setTab] = useState("campaign");

  // ----- Campagne -----
  const [subject, setSubject] = useState("");
  const [html, setHtml] = useState("");
  const [notice, setNotice] = useState(null);
  const [error, setError] = useState(null);
  const [sendCampaign, { isLoading: sending }] = useSendNewsletterCampaignMutation();
  const [sendTest, { isLoading: testing }] = useSendNewsletterTestMutation();

  // ----- Abonnés -----
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const { data: subs, isLoading: loadingSubs } = useGetNewsletterSubscribersQuery(
    { page, search },
    { skip: tab !== "subscribers" }
  );
  const [deleteSubscriber] = useDeleteNewsletterSubscriberMutation();

  // ----- Historique -----
  const { data: campaigns, isLoading: loadingCampaigns } = useGetCampaignsQuery(
    undefined,
    { skip: tab !== "history" }
  );

  const fmtDate = (iso) =>
    new Date(iso).toLocaleString(i18n.resolvedLanguage === "en" ? "en-GB" : "fr-FR");

  const finalHtml = () => wrapEmailHtml(html);

  const doTest = async () => {
    setError(null);
    setNotice(null);
    try {
      const res = await sendTest({ subject, html: finalHtml() }).unwrap();
      setNotice(res.message);
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const doSend = async () => {
    setError(null);
    setNotice(null);
    if (!window.confirm(t("newsletter.admin.confirmSend", { count: "" }))) return;
    try {
      const res = await sendCampaign({ subject, html: finalHtml() }).unwrap();
      setNotice(res.message);
      setSubject("");
      setHtml("");
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const TABS = [
    { key: "campaign", label: t("newsletter.admin.tabCampaign") },
    { key: "history", label: t("newsletter.admin.tabHistory") },
    { key: "subscribers", label: t("newsletter.admin.tabSubscribers") },
  ];

  return (
    <div className="dl-admin-page">
      <h1 className="dl-admin-page__title">{t("admin.nav.newsletter")}</h1>

      <div className="dl-admin-page__toolbar">
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            className={`dl-blog__filter${tab === key ? " is-active" : ""}`}
            onClick={() => setTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {notice && <p className="dl-auth__success">{notice}</p>}
      {error && <p className="dl-admin-page__error">{error}</p>}

      {/* ===== Onglet Campagne : éditeur visuel ===== */}
      {tab === "campaign" && (
        <div style={{ display: "grid", gap: 14 }}>
          <div className="dl-tool__field">
            <label htmlFor="nl-subject">{t("newsletter.admin.subject")}</label>
            <input
              id="nl-subject"
              type="text"
              maxLength={150}
              placeholder={t("newsletter.admin.subjectPlaceholder")}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>

          <RichEmailEditor value={html} onChange={setHtml} />

          <div className="dl-tool__row">
            <Button
              variant="secondary"
              onClick={doTest}
              disabled={testing || subject.length < 3 || html.length < 20}
            >
              {testing ? t("admin.loading") : t("newsletter.admin.sendTest")}
            </Button>
            <Button
              variant="primary"
              onClick={doSend}
              disabled={sending || subject.length < 3 || html.length < 20}
            >
              {sending ? t("admin.loading") : t("newsletter.admin.send")}
            </Button>
          </div>
          <p className="dl-tool__hint">{t("newsletter.admin.flowHint")}</p>
        </div>
      )}

      {/* ===== Onglet Historique ===== */}
      {tab === "history" && (
        <>
          {loadingCampaigns && <WaveLoader />}
          {campaigns && (
            <div className="dl-admin-page__table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>{t("admin.logs.date")}</th>
                    <th>{t("newsletter.admin.subject")}</th>
                    <th>{t("newsletter.admin.sentCount")}</th>
                    <th>{t("newsletter.admin.by")}</th>
                    <th>{t("newsletter.admin.state")}</th>
                  </tr>
                </thead>
                <tbody>
                  {campaigns.length === 0 && (
                    <tr><td colSpan={5}>{t("newsletter.admin.noCampaigns")}</td></tr>
                  )}
                  {campaigns.map((campaign) => (
                    <tr key={campaign._id}>
                      <td>{fmtDate(campaign.createdAt)}</td>
                      <td>{campaign.subject}</td>
                      <td>{campaign.sent}/{campaign.recipients}</td>
                      <td>{campaign.createdBy?.name}</td>
                      <td>
                        <span className={`dl-pill${campaign.status === "done" ? " dl-pill--ok" : ""}`}>
                          {t(`newsletter.admin.statuses.${campaign.status}`)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* ===== Onglet Abonnés ===== */}
      {tab === "subscribers" && (
        <>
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
            {subs && (
              <span className="dl-pill">{t("newsletter.admin.total", { count: subs.total })}</span>
            )}
          </div>
          {loadingSubs && <WaveLoader />}
          {subs && (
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
                    {subs.subscribers.length === 0 && (
                      <tr><td colSpan={5}>{t("newsletter.admin.empty")}</td></tr>
                    )}
                    {subs.subscribers.map((subscriber) => (
                      <tr key={subscriber._id}>
                        <td>{subscriber.email}</td>
                        <td>{subscriber.locale?.toUpperCase()}</td>
                        <td>{subscriber.source}</td>
                        <td>{fmtDate(subscriber.createdAt)}</td>
                        <td>
                          <button
                            type="button"
                            className="dl-pill"
                            onClick={() => deleteSubscriber(subscriber._id)}
                          >
                            {t("newsletter.admin.remove")}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {subs.pages > 1 && (
                <div className="dl-admin-page__toolbar">
                  <button type="button" className="dl-pill" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>←</button>
                  <span>{subs.page} / {subs.pages}</span>
                  <button type="button" className="dl-pill" disabled={page >= subs.pages} onClick={() => setPage((p) => p + 1)}>→</button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
};

export default AdminNewsletterScreen;
