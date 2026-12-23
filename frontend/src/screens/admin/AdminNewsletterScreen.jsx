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

// ===== Modèles de campagne prêts à l'emploi =====
// Le header (logo + barre néon) et le footer (baseline + désinscription) sont
// TOUJOURS ajoutés automatiquement — ces modèles ne contiennent que le corps.
const CTA = (label) =>
  `<p style="text-align:center;margin:22px 0;"><a href="https://" style="display:inline-block;background:#8b2ff5;color:#ffffff;font-weight:bold;text-decoration:none;padding:14px 34px;border-radius:12px;">${label}</a></p>`;

const CAMPAIGN_TEMPLATES = [
  {
    key: "announcement",
    emoji: "📣",
    html:
      `<h2>📣 Votre annonce ici</h2>` +
      `<p>Un paragraphe qui explique la nouveauté en deux ou trois phrases. Allez à l'essentiel : qu'est-ce qui change, et qu'est-ce que ça apporte à vos lecteurs ?</p>` +
      CTA("Découvrir") +
      `<p style="color:#8d84a8;font-size:13px;">PS : un petit mot plus personnel en fin d'e-mail fonctionne toujours bien.</p>`,
  },
  {
    key: "digest",
    emoji: "🗞️",
    html:
      `<h2>🗞️ Les nouveautés du mois</h2>` +
      `<p>Petit tour de ce qui a bougé sur DeckLab ce mois-ci :</p>` +
      `<h3 style="color:#f4effb;margin:18px 0 6px;">🎓 Côté formations</h3>` +
      `<p>Décrivez le nouveau cours ou la mise à jour.</p>` +
      `<h3 style="color:#f4effb;margin:18px 0 6px;">🛠️ Côté outils</h3>` +
      `<p>Décrivez le nouvel outil.</p>` +
      `<h3 style="color:#f4effb;margin:18px 0 6px;">🏆 Concours du mois</h3>` +
      `<p>Thème, dates, comment participer.</p>` +
      `<hr/>` +
      CTA("Tout voir sur DeckLab"),
  },
  {
    key: "promo",
    emoji: "🎁",
    html:
      `<h2 style="text-align:center;">🎁 Offre spéciale</h2>` +
      `<p style="text-align:center;">Décrivez l'offre en une phrase percutante.</p>` +
      `<p style="text-align:center;background:#171129;border:1px dashed #a24bff;border-radius:12px;padding:16px;font-size:18px;"><strong style="color:#e879f9;letter-spacing:2px;">CODE : PROMO20</strong><br/><span style="font-size:13px;color:#8d84a8;">-20 % sur votre premier mois</span></p>` +
      CTA("J'en profite") +
      `<p style="text-align:center;color:#8d84a8;font-size:12px;">Offre valable jusqu'au JJ/MM. Conditions sur le site.</p>`,
  },
  {
    key: "event",
    emoji: "🗓️",
    html:
      `<h2>🗓️ Nom de l'événement</h2>` +
      `<p><strong>📍 Lieu</strong> — <strong>🕘 Date et heure</strong></p>` +
      `<p>Présentez l'événement : line-up, ambiance, pourquoi il ne faut pas le rater.</p>` +
      `<ul><li>Point fort n°1</li><li>Point fort n°2</li><li>Point fort n°3</li></ul>` +
      CTA("Je participe"),
  },
];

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

          {/* ===== Modèles : header/footer automatiques, corps prérempli ===== */}
          <div className="dl-tool__field">
            <label>{t("newsletter.templates.title")}</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {CAMPAIGN_TEMPLATES.map((template) => (
                <button
                  key={template.key}
                  type="button"
                  className="dl-pill"
                  style={{ cursor: "pointer" }}
                  onClick={() => {
                    if (html.length > 20 && !window.confirm(t("newsletter.templates.confirmReplace"))) {
                      return;
                    }
                    setHtml(template.html);
                  }}
                >
                  {template.emoji} {t(`newsletter.templates.${template.key}`)}
                </button>
              ))}
            </div>
            <p className="dl-tool__hint">{t("newsletter.templates.hint")}</p>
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
