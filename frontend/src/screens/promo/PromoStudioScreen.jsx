// screens/promo/PromoStudioScreen.jsx — Promo Studio (IDEA-056, DEC-081).
// Copilote IA marketing & communication, réservé DJ Pro + admin :
// Outreach (pitchs labels/médias + mini-CRM + envoi via SMTP personnel),
// Plan de com réseaux (IA), Followers (historique + prédictions), Réglages.
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import {
  RiRocket2Line,
  RiMailSendLine,
  RiCalendarTodoLine,
  RiLineChartLine,
  RiSettings4Line,
  RiSparkling2Line,
  RiFileCopyLine,
  RiVipCrownLine,
  RiDeleteBinLine,
  RiRefreshLine,
  RiContactsBook2Line,
} from "react-icons/ri";
import Button from "../../components/common/Button/Button";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import Sparkline from "../../components/Admin/Sparkline";
import { CreditsBar } from "../../components/credits/CreditsPanel";
import usePageTitle from "../../hooks/usePageTitle";
import {
  useGetPromoTargetsQuery,
  useUpdateMyPromoTargetMutation,
  useSendPromoFollowUpMutation,
  useDuplicatePromoCampaignMutation,
  useCreatePromoSmartlinkMutation,
  useGetPromoStatsQuery,
  useGetPromoTemplatesQuery,
  useCreatePromoTemplateMutation,
  useDeletePromoTemplateMutation,
  useImportMyPromoTargetsMutation,
  useSetPromoSocialGoalMutation,
  useCreateMyPromoTargetMutation,
  useDeleteMyPromoTargetMutation,
  useGetPromoCampaignsQuery,
  useCreatePromoCampaignMutation,
  useAddPromoCampaignItemsMutation,
  useUpdatePromoCampaignItemMutation,
  useGeneratePromoPitchMutation,
  useSendPromoPitchMutation,
  useGetPromoPlansQuery,
  useGeneratePromoPlanMutation,
  useDeletePromoPlanMutation,
  useGetPromoSocialQuery,
  useAddPromoSocialAccountMutation,
  useDeletePromoSocialAccountMutation,
  useAddPromoSnapshotsMutation,
  useRefreshPromoYoutubeMutation,
  useGetPromoSmtpQuery,
  useSetPromoReportPrefMutation,
  useSavePromoSmtpMutation,
  useTestPromoSmtpMutation,
  useDeletePromoSmtpMutation,
} from "../../slices/promoApiSlice";
import "./PromoStudio.scss";

const TABS = [
  { key: "outreach", Icon: RiMailSendLine },
  { key: "directory", Icon: RiContactsBook2Line },
  { key: "plan", Icon: RiCalendarTodoLine },
  { key: "social", Icon: RiLineChartLine },
  { key: "settings", Icon: RiSettings4Line },
];
const NETWORKS = ["instagram", "tiktok", "youtube", "soundcloud", "facebook", "x", "twitch"];
const STATUSES = ["todo", "sent", "replied", "rejected", "signed"];
const GOALS = ["release", "booking", "press", "playlist"];
const TARGET_TYPES = ["label", "media", "radio", "blog", "curator", "platform", "venue", "agency"];

const PromoStudioScreen = () => {
  const { t, i18n } = useTranslation();
  usePageTitle("Promo Studio");
  const lang = (i18n.resolvedLanguage || "fr").slice(0, 2);
  const { userInfo } = useSelector((state) => state.auth);

  const hasAccess =
    ["admin", "superadmin"].includes(userInfo?.role) ||
    (userInfo?.subscription?.status === "active" && userInfo?.subscription?.plan === "dj_pro");

  const [tab, setTab] = useState("outreach");
  const [feedback, setFeedback] = useState(null);

  const say = (ok, text) => setFeedback({ ok, text });
  const runMutation = async (promise, successText) => {
    setFeedback(null);
    try {
      const res = await promise.unwrap();
      say(true, successText || res?.message || "OK");
      return res;
    } catch (err) {
      say(false, err?.data?.message || t("auth.errors.generic"));
      return null;
    }
  };

  // ===== Portes =====
  if (!userInfo || !hasAccess) {
    return (
      <div className="dl-promo container">
        <header className="dl-promo__head">
          <h1><RiRocket2Line aria-hidden="true" /> Promo Studio</h1>
          <p>{t("promo.subtitle")}</p>
        </header>
        <div className="dl-promo__gate">
          <ul className="dl-feature__checklist">
            {[1, 2, 3, 4].map((n) => (<li key={n}>✓ {t(`promo.gate.f${n}`)}</li>))}
          </ul>
          {!userInfo ? (
            <p className="dl-auth__success">
              {t("booking.loginGate")} <Link to="/login">{t("auth.header.login")}</Link>
            </p>
          ) : (
            <>
              <p className="dl-pill dl-pill--violet dl-promo__gate-pill">
                <RiVipCrownLine aria-hidden="true" /> {t("promo.proOnly")}
              </p>
              <div className="dl-tool__row">
                <Button variant="primary" to="/pricing">{t("community.seePlans")}</Button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="dl-promo container">
      <header className="dl-promo__head">
        <h1><RiRocket2Line aria-hidden="true" /> Promo Studio</h1>
        <p>{t("promo.subtitle")}</p>
      </header>

      <div className="dl-promo__tabs">
        {TABS.map(({ key, Icon }) => (
          <button
            key={key}
            type="button"
            className={`dl-blog__filter${tab === key ? " is-active" : ""}`}
            onClick={() => { setTab(key); setFeedback(null); }}
          >
            <Icon aria-hidden="true" /> {t(`promo.tabs.${key}`)}
          </button>
        ))}
      </div>

      {feedback && (
        <p className={feedback.ok ? "dl-auth__success" : "dl-admin-page__error"}>{feedback.text}</p>
      )}

      {tab === "outreach" && <OutreachTab t={t} lang={lang} runMutation={runMutation} say={say} />}
      {tab === "directory" && <DirectoryTab t={t} runMutation={runMutation} />}
      {tab === "plan" && <PlanTab t={t} lang={lang} runMutation={runMutation} />}
      {tab === "social" && <SocialTab t={t} runMutation={runMutation} />}
      {tab === "settings" && <SettingsTab t={t} runMutation={runMutation} />}
    </div>
  );
};

// ============================ OUTREACH ============================
const DAY_MS = 24 * 60 * 60 * 1000;

const OutreachTab = ({ t, lang, runMutation, say }) => {
  const { data: campaignData, isLoading } = useGetPromoCampaignsQuery();
  const campaigns = campaignData?.campaigns;
  const lastContact = campaignData?.lastContactByTarget || {};
  const { data: stats } = useGetPromoStatsQuery();
  const { data: templates } = useGetPromoTemplatesQuery();
  const [createTemplate] = useCreatePromoTemplateMutation();
  const [deleteTemplate] = useDeletePromoTemplateMutation();
  const [importTargets, { isLoading: importing }] = useImportMyPromoTargetsMutation();
  const [pitchLang, setPitchLang] = useState("auto"); // auto = selon le pays de la cible
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState("");

  // ⚠ anti-doublon : cible contactée il y a moins de 6 semaines.
  const recentlyContacted = (targetId) => {
    const last = lastContact[String(targetId)];
    return last && Date.now() - new Date(last).getTime() < 42 * DAY_MS ? new Date(last) : null;
  };
  const [activeId, setActiveId] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: "", goal: "release", title: "", type: "single", date: "", links: "", description: "" });
  const [targetSearch, setTargetSearch] = useState("");
  const [picked, setPicked] = useState([]);
  const [openPitch, setOpenPitch] = useState(null); // itemId déplié
  const [pitchDraft, setPitchDraft] = useState(null); // édition du pitch ouvert
  const [showMyTarget, setShowMyTarget] = useState(false);
  const [myTarget, setMyTarget] = useState({ name: "", type: "venue", contactEmail: "", website: "", notes: "" });

  const { data: targets } = useGetPromoTargetsQuery({ q: targetSearch });
  const [createMyTarget, { isLoading: creatingTarget }] = useCreateMyPromoTargetMutation();
  const [deleteMyTarget] = useDeleteMyPromoTargetMutation();
  const [createCampaign, { isLoading: creating }] = useCreatePromoCampaignMutation();
  const [addItems] = useAddPromoCampaignItemsMutation();
  const [updateItem] = useUpdatePromoCampaignItemMutation();
  const [generatePitch, { isLoading: generating }] = useGeneratePromoPitchMutation();
  const [sendPitch, { isLoading: sending }] = useSendPromoPitchMutation();
  const [sendFollowUp, { isLoading: sendingFollowUp }] = useSendPromoFollowUpMutation();
  const [duplicateCampaign] = useDuplicatePromoCampaignMutation();
  const [createSmartlink, { isLoading: linking }] = useCreatePromoSmartlinkMutation();
  const [statusFilter, setStatusFilter] = useState("");
  const [viewMode, setViewMode] = useState("list"); // list | kanban
  const [logDraft, setLogDraft] = useState({}); // itemId -> texte de note

  const campaign = useMemo(
    () => (campaigns || []).find((c) => c._id === activeId) || (campaigns || [])[0] || null,
    [campaigns, activeId]
  );
  const inCampaign = new Set((campaign?.items || []).map((item) => String(item.target?._id)));

  const submitCreate = async (e) => {
    e.preventDefault();
    const res = await runMutation(
      createCampaign({
        name: form.name,
        goal: form.goal,
        release: { title: form.title, type: form.type, date: form.date || undefined, links: form.links, description: form.description },
      }),
      t("promo.outreach.created")
    );
    if (res) { setShowCreate(false); setActiveId(res._id); }
  };

  const submitMyTarget = async (e) => {
    e.preventDefault();
    const res = await runMutation(createMyTarget(myTarget), t("promo.myTargets.created"));
    if (res) {
      setMyTarget({ name: "", type: "venue", contactEmail: "", website: "", notes: "" });
      setShowMyTarget(false);
    }
  };

  const copy = (text) => navigator.clipboard?.writeText(text).catch(() => {});

  if (isLoading) return <WaveLoader />;

  return (
    <div className="dl-promo__panel">
      <CreditsBar action="promo_pitch" />

      {/* ===== Vos chiffres réels d'outreach ===== */}
      {stats && stats.sent > 0 && (
        <div className="dl-stat-grid">
          <div className="dl-stat">
            <span className="dl-stat__value">{stats.sent}</span>
            <span className="dl-stat__label">{t("promo.stats.sent")}</span>
          </div>
          <div className="dl-stat">
            <span className="dl-stat__value">{stats.replies}</span>
            <span className="dl-stat__label">{t("promo.stats.replies")}</span>
          </div>
          <div className="dl-stat">
            <span className="dl-stat__value">{stats.responseRate !== null ? `${stats.responseRate}%` : "—"}</span>
            <span className="dl-stat__label">{t("promo.stats.rate")}</span>
          </div>
          <div className="dl-stat">
            <span className={`dl-stat__value${stats.signed > 0 ? " is-ok" : ""}`}>{stats.signed}</span>
            <span className="dl-stat__label">{t("promo.stats.signed")}</span>
          </div>
        </div>
      )}

      {/* Où ça répond le mieux : taux par type de cible */}
      {stats && Object.keys(stats.byType || {}).length > 1 && (
        <details>
          <summary className="dl-tool__hint">📊 {t("promo.stats.byTypeTitle")}</summary>
          <div className="dl-tool__row" style={{ marginTop: 8 }}>
            {Object.entries(stats.byType)
              .sort((a, b) => (b[1].rate || 0) - (a[1].rate || 0))
              .map(([type, bucket]) => (
                <span key={type} className="dl-pill">
                  {t(`promo.targetTypes.${type}`)} : {bucket.rate !== null ? `${bucket.rate}%` : "—"} ({bucket.replies}/{bucket.sent})
                </span>
              ))}
          </div>
        </details>
      )}

      {/* ===== Plaquette PDF + langue des pitchs ===== */}
      <div className="dl-tool__row">
        <a className="dl-pill" href={`/api/promo/onesheet.pdf?lang=${lang}`}>
          📄 {t("promo.onesheet")}
        </a>
        <span className="dl-tool__hint">{t("promo.outreach.pitchLang")} :</span>
        {["auto", "fr", "en"].map((value) => (
          <button
            key={value}
            type="button"
            className={`dl-pill${pitchLang === value ? " dl-pill--ok" : ""}`}
            onClick={() => setPitchLang(value)}
          >
            {t(`promo.outreach.langs.${value}`)}
          </button>
        ))}
      </div>

      {/* 💾 Mes modèles de pitch (gestion) */}
      {(templates || []).length > 0 && (
        <details>
          <summary className="dl-tool__hint">💾 {t("promo.templates.manage", { count: templates.length })}</summary>
          <div className="dl-tool__row" style={{ marginTop: 8 }}>
            {templates.map((template) => (
              <span key={template._id} className="dl-pill">
                {template.name}{" "}
                <button
                  type="button"
                  className="dl-promo__target-del"
                  style={{ position: "static" }}
                  aria-label={t("admin.users.delete")}
                  onClick={() => {
                    if (window.confirm(t("promo.templates.confirmDelete", { name: template.name }))) {
                      runMutation(deleteTemplate(template._id));
                    }
                  }}
                >
                  ✕
                </button>
              </span>
            ))}
          </div>
        </details>
      )}

      {/* Sélecteur / création de campagne */}
      <div className="dl-tool__row">
        {(campaigns || []).map((c) => (
          <button
            key={c._id}
            type="button"
            className={`dl-pill${campaign?._id === c._id ? " dl-pill--ok" : ""}`}
            onClick={() => setActiveId(c._id)}
          >
            {c.name}
          </button>
        ))}
        <Button variant="secondary" onClick={() => setShowCreate(!showCreate)}>
          + {t("promo.outreach.newCampaign")}
        </Button>
      </div>

      {showCreate && (
        <form className="dl-admin-form" onSubmit={submitCreate}>
          {/* Objectif : l'IA adapte complètement le pitch (son, booking, presse, playlist) */}
          <div className="dl-tool__row" role="group" aria-label={t("promo.outreach.goal")}>
            {GOALS.map((goal) => (
              <button
                key={goal}
                type="button"
                className={`dl-pill${form.goal === goal ? " dl-pill--ok" : ""}`}
                onClick={() => setForm({ ...form, goal })}
              >
                {t(`promo.goals.${goal}`)}
              </button>
            ))}
          </div>
          <p className="dl-tool__hint">{t(`promo.goalHints.${form.goal}`)}</p>
          <div className="dl-admin-form__row">
            <input type="text" placeholder={t("promo.outreach.campaignName")} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required maxLength={120} style={{ flexGrow: 2 }} />
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {["single", "ep", "album", "mix", "remix", "autre"].map((type) => (
                <option key={type} value={type}>{t(`promo.outreach.types.${type}`)}</option>
              ))}
            </select>
            <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} aria-label={t("promo.outreach.releaseDate")} />
          </div>
          <input type="text" placeholder={t("promo.outreach.releaseTitle")} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} maxLength={160} />
          <input type="text" placeholder={t("promo.outreach.links")} value={form.links} onChange={(e) => setForm({ ...form, links: e.target.value })} maxLength={600} />
          <textarea rows={2} placeholder={t("promo.outreach.description")} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={1500} />
          <div className="dl-admin-form__row">
            <Button variant="primary" type="submit" disabled={creating}>{t("admin.articles.save")}</Button>
            <Button variant="ghost" onClick={() => setShowCreate(false)}>{t("admin.articles.cancel")}</Button>
          </div>
        </form>
      )}

      {!campaign && !showCreate && <p className="dl-tool__hint">{t("promo.outreach.empty")}</p>}

      {campaign && (
        <>
          {/* Ajout de cibles (annuaire global + MES cibles privées) */}
          <h2 className="dl-promo__subtitle">{t("promo.outreach.addTargets")}</h2>
          <div className="dl-tool__row">
            <input
              type="search"
              placeholder={t("promo.outreach.searchTargets")}
              value={targetSearch}
              onChange={(e) => setTargetSearch(e.target.value)}
              style={{ maxWidth: 320 }}
            />
            <Button variant="ghost" onClick={() => { setShowMyTarget(!showMyTarget); setShowImport(false); }}>
              🔒 + {t("promo.myTargets.add")}
            </Button>
            <Button variant="ghost" onClick={() => { setShowImport(!showImport); setShowMyTarget(false); }}>
              📥 {t("promo.import.button")}
            </Button>
            {picked.length > 0 && (
              <Button
                variant="primary"
                onClick={async () => {
                  await runMutation(addItems({ id: campaign._id, targetIds: picked }), t("promo.outreach.targetsAdded"));
                  setPicked([]);
                }}
              >
                + {picked.length}
              </Button>
            )}
          </div>
          {/* Formulaire cible personnelle (privée — visible par moi et l'admin) */}
          {showMyTarget && (
            <form className="dl-admin-form" onSubmit={submitMyTarget}>
              <p className="dl-tool__hint">{t("promo.myTargets.hint")}</p>
              <div className="dl-admin-form__row">
                <input type="text" placeholder={t("promo.admin.name")} value={myTarget.name} onChange={(e) => setMyTarget({ ...myTarget, name: e.target.value })} required maxLength={120} style={{ flexGrow: 2 }} />
                <select value={myTarget.type} onChange={(e) => setMyTarget({ ...myTarget, type: e.target.value })}>
                  {TARGET_TYPES.map((type) => (<option key={type} value={type}>{t(`promo.targetTypes.${type}`)}</option>))}
                </select>
              </div>
              <div className="dl-admin-form__row">
                <input type="email" placeholder={t("promo.admin.contactEmail")} value={myTarget.contactEmail} onChange={(e) => setMyTarget({ ...myTarget, contactEmail: e.target.value })} />
                <input type="url" placeholder={t("promo.admin.website")} value={myTarget.website} onChange={(e) => setMyTarget({ ...myTarget, website: e.target.value })} />
              </div>
              <input type="text" placeholder={t("promo.admin.notes")} value={myTarget.notes} onChange={(e) => setMyTarget({ ...myTarget, notes: e.target.value })} maxLength={500} />
              <div className="dl-admin-form__row">
                <Button variant="primary" type="submit" disabled={creatingTarget}>{t("admin.articles.save")}</Button>
                <Button variant="ghost" onClick={() => setShowMyTarget(false)}>{t("admin.articles.cancel")}</Button>
              </div>
            </form>
          )}

          {/* Import CSV de cibles privées : nom;type;email;site;pays;notes */}
          {showImport && (
            <form
              className="dl-admin-form"
              onSubmit={async (e) => {
                e.preventDefault();
                const rows = importText
                  .split("\n")
                  .map((line) => line.split(";").map((cell) => cell.trim()))
                  .filter((cells) => cells[0])
                  .map(([name, type, contactEmail, website, country, notes]) => ({
                    name,
                    type: TARGET_TYPES.includes((type || "").toLowerCase()) ? type.toLowerCase() : "venue",
                    contactEmail: contactEmail || "",
                    website: website || "",
                    country: country || "",
                    notes: notes || "",
                  }));
                const res = await runMutation(importTargets(rows));
                if (res) { setImportText(""); setShowImport(false); }
              }}
            >
              <p className="dl-tool__hint">{t("promo.import.hint")}</p>
              <textarea
                rows={6}
                placeholder={"Le Oasis Club;venue;contact@oasis.nc;https://oasis.nc;Nouvelle-Calédonie;Résident recherché\n…"}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                required
              />
              <div className="dl-admin-form__row">
                <Button variant="primary" type="submit" disabled={importing}>
                  {t("promo.import.run")}
                </Button>
                <Button variant="ghost" onClick={() => setShowImport(false)}>{t("admin.articles.cancel")}</Button>
              </div>
            </form>
          )}

          <div className="dl-promo__targets">
            {(targets || [])
              .filter((target) => !inCampaign.has(String(target._id)))
              .slice(0, 16)
              .map((target) => (
                <div
                  key={target._id}
                  role="button"
                  tabIndex={0}
                  className={`dl-promo__target${picked.includes(target._id) ? " is-picked" : ""}`}
                  onClick={() =>
                    setPicked((p) => (p.includes(target._id) ? p.filter((id) => id !== target._id) : [...p, target._id]))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setPicked((p) => (p.includes(target._id) ? p.filter((id) => id !== target._id) : [...p, target._id]));
                    }
                  }}
                >
                  <strong>{target.isMine ? "🔒 " : ""}{target.name}</strong>
                  <span>{t(`promo.targetTypes.${target.type}`)}{target.country ? ` · ${target.country}` : ""}</span>
                  {recentlyContacted(target._id) && (
                    <span className="dl-promo__warn">
                      ⚠ {t("promo.outreach.recentContact", { date: recentlyContacted(target._id).toLocaleDateString() })}
                    </span>
                  )}
                  {target.isMine && (
                    <button
                      type="button"
                      className="dl-promo__target-del"
                      aria-label={t("admin.users.delete")}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm(t("promo.myTargets.confirmDelete", { name: target.name }))) {
                          runMutation(deleteMyTarget(target._id));
                        }
                      }}
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
          </div>

          {/* Mini-CRM */}
          <h2 className="dl-promo__subtitle">
            {t("promo.outreach.pipeline", { count: campaign.items.length })}{" "}
            <span className="dl-pill dl-pill--violet">{t(`promo.goals.${campaign.goal || "release"}`)}</span>
          </h2>

          {/* Filtres par statut + actions de campagne */}
          <div className="dl-tool__row">
            <button type="button" className={`dl-pill${statusFilter === "" ? " dl-pill--ok" : ""}`} onClick={() => setStatusFilter("")}>
              {t("promo.outreach.allStatuses")} ({campaign.items.length})
            </button>
            {STATUSES.map((status) => {
              const count = campaign.items.filter((item) => item.status === status).length;
              return count > 0 ? (
                <button key={status} type="button" className={`dl-pill${statusFilter === status ? " dl-pill--ok" : ""}`} onClick={() => setStatusFilter(statusFilter === status ? "" : status)}>
                  {t(`promo.statuses.${status}`)} ({count})
                </button>
              ) : null;
            })}
            <span className="dl-resources__spacer" style={{ flexGrow: 1 }} />
            <button type="button" className={`dl-pill${viewMode === "kanban" ? " dl-pill--ok" : ""}`} onClick={() => setViewMode(viewMode === "kanban" ? "list" : "kanban")}>
              ▦ {t("promo.outreach.kanban")}
            </button>
            <button
              type="button"
              className="dl-pill dl-pill--violet"
              disabled={linking}
              onClick={async () => {
                const res = await runMutation(createSmartlink(campaign._id));
                if (res?.url) {
                  copy(res.url);
                  say(true, t("promo.release.created", { url: res.url, clicks: res.clicks }));
                }
              }}
            >
              🔗 {campaign.smartlink?.slug ? t("promo.release.copy", { clicks: campaign.smartlink.clicks || 0 }) : t("promo.release.create")}
            </button>
            <a className="dl-pill" href={`/api/promo/campaigns/${campaign._id}/export.csv`}>
              ⬇ {t("promo.outreach.exportCsv")}
            </a>
            <button
              type="button"
              className="dl-pill"
              onClick={() => {
                if (window.confirm(t("promo.outreach.confirmDuplicate", { name: campaign.name }))) {
                  runMutation(duplicateCampaign(campaign._id), t("promo.outreach.duplicated"));
                }
              }}
            >
              ⧉ {t("promo.outreach.duplicate")}
            </button>
          </div>

          {/* ===== Vue KANBAN : le pipeline en colonnes ===== */}
          {viewMode === "kanban" && (
            <div className="dl-promo__kanban">
              {STATUSES.map((status) => {
                const column = campaign.items.filter((item) => item.status === status);
                return (
                  <div key={status} className={`dl-promo__kanban-col is-${status}`}>
                    <h3>{t(`promo.statuses.${status}`)} <em>{column.length}</em></h3>
                    {column.map((item) => (
                      <div key={item._id} className="dl-promo__kanban-card">
                        <strong>{item.target?.name || "—"}</strong>
                        <span>
                          {item.target ? t(`promo.targetTypes.${item.target.type}`) : ""}
                          {item.pitch?.body ? " · ✉" : ""}
                          {item.sentAt ? ` · ${new Date(item.sentAt).toLocaleDateString()}` : ""}
                        </span>
                        <select
                          value={item.status}
                          aria-label={t("promo.outreach.status")}
                          onChange={(e) => runMutation(updateItem({ id: campaign._id, itemId: item._id, status: e.target.value }))}
                        >
                          {STATUSES.map((s) => (<option key={s} value={s}>{t(`promo.statuses.${s}`)}</option>))}
                        </select>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          )}

          {viewMode === "list" && (
          <div className="dl-promo__items">
            {campaign.items.filter((item) => !statusFilter || item.status === statusFilter).map((item) => (
              <div key={item._id} className="dl-promo__item">
                <div className="dl-promo__item-head">
                  <div>
                    <strong>{item.target?.name || "—"}</strong>
                    <span className="dl-tool__hint"> {item.target ? t(`promo.targetTypes.${item.target.type}`) : ""}</span>
                  </div>
                  <select
                    value={item.status}
                    onChange={(e) => runMutation(updateItem({ id: campaign._id, itemId: item._id, status: e.target.value }))}
                    aria-label={t("promo.outreach.status")}
                    className={`dl-promo__status is-${item.status}`}
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>{t(`promo.statuses.${status}`)}</option>
                    ))}
                  </select>
                </div>
                {/* ⏰ Relance due : envoyé il y a 10+ jours, toujours sans réponse */}
                {item.status === "sent" && item.sentAt && !item.followUpSentAt &&
                  Date.now() - new Date(item.sentAt).getTime() > 10 * DAY_MS && (
                    <div className="dl-tool__row">
                      <p className="dl-promo__due">⏰ {t("promo.outreach.followUpDue")}</p>
                      {item.pitch?.followUp && item.target?.contactEmail && (
                        <Button
                          variant="secondary"
                          disabled={sendingFollowUp}
                          onClick={() => runMutation(sendFollowUp({ id: campaign._id, itemId: item._id }), t("promo.outreach.followUpSent"))}
                        >
                          <RiMailSendLine aria-hidden="true" /> {t("promo.outreach.sendFollowUp")}
                        </Button>
                      )}
                    </div>
                  )}
                {item.followUpSentAt && (
                  <p className="dl-tool__hint">
                    ↪ {t("promo.outreach.followUpSentAt", { date: new Date(item.followUpSentAt).toLocaleDateString() })}
                  </p>
                )}
                {item.status === "todo" && recentlyContacted(item.target?._id) && (
                  <p className="dl-promo__warn">
                    ⚠ {t("promo.outreach.recentContact", { date: recentlyContacted(item.target._id).toLocaleDateString() })}
                  </p>
                )}
                <div className="dl-tool__row">
                  <Button
                    variant="secondary"
                    disabled={generating}
                    onClick={() => runMutation(generatePitch({ id: campaign._id, itemId: item._id, language: pitchLang }), t("promo.outreach.generated"))}
                  >
                    <RiSparkling2Line aria-hidden="true" /> {item.pitch?.body ? t("promo.outreach.regenerate") : t("promo.outreach.generate")}
                  </Button>
                  {!item.pitch?.body && (templates || []).length > 0 && (
                    <select
                      className="dl-promo__status"
                      value=""
                      aria-label={t("promo.templates.apply")}
                      onChange={(e) => {
                        const template = (templates || []).find((tpl) => tpl._id === e.target.value);
                        if (template) {
                          runMutation(
                            updateItem({
                              id: campaign._id,
                              itemId: item._id,
                              pitch: { subject: template.subject, body: template.body, followUp: template.followUp },
                            }),
                            t("promo.templates.applied")
                          );
                        }
                      }}
                    >
                      <option value="">💾 {t("promo.templates.apply")}</option>
                      {(templates || []).map((template) => (
                        <option key={template._id} value={template._id}>{template.name}</option>
                      ))}
                    </select>
                  )}
                  {item.pitch?.body && (
                    <Button
                      variant="ghost"
                      onClick={() => {
                        if (openPitch === item._id) {
                          setOpenPitch(null);
                        } else {
                          setOpenPitch(item._id);
                          setPitchDraft({
                            subject: item.pitch.subject || "",
                            body: item.pitch.body || "",
                            followUp: item.pitch.followUp || "",
                          });
                        }
                      }}
                    >
                      {openPitch === item._id ? t("promo.outreach.hidePitch") : t("promo.outreach.viewPitch")}
                    </Button>
                  )}
                  {item.pitch?.body && item.target?.contactEmail && (
                    <>
                      <Button variant="primary" disabled={sending} onClick={() => runMutation(sendPitch({ id: campaign._id, itemId: item._id }), t("promo.outreach.sentOk"))}>
                        <RiMailSendLine aria-hidden="true" /> {t("promo.outreach.send")}
                      </Button>
                      <a
                        className="dl-pill"
                        href={`mailto:${item.target.contactEmail}?subject=${encodeURIComponent(item.pitch.subject || "")}&body=${encodeURIComponent(item.pitch.body || "")}`}
                      >
                        ✉ {t("promo.outreach.mailto")}
                      </a>
                    </>
                  )}
                  {item.target?.submitUrl && !item.target?.contactEmail && (
                    <a className="dl-pill" href={item.target.submitUrl} target="_blank" rel="noreferrer noopener">
                      ↗ {t("promo.outreach.submitPage")}
                    </a>
                  )}
                  {item.sentAt && <span className="dl-tool__hint">{t("promo.outreach.sentAt", { date: new Date(item.sentAt).toLocaleDateString() })}</span>}
                </div>
                {openPitch === item._id && item.pitch?.body && pitchDraft && (
                  <div className="dl-promo__pitch">
                    {/* Pitch ÉDITABLE : l'IA prépare, le DJ garde la main sur chaque mot. */}
                    <div className="dl-promo__pitch-row">
                      <input
                        type="text"
                        value={pitchDraft.subject}
                        onChange={(e) => setPitchDraft({ ...pitchDraft, subject: e.target.value })}
                        maxLength={200}
                        aria-label={t("promo.outreach.subjectLabel")}
                      />
                      <button type="button" className="dl-pill" onClick={() => copy(pitchDraft.subject)}><RiFileCopyLine aria-hidden="true" /></button>
                    </div>
                    {/* A/B : variantes d'objet proposées par l'IA — un clic remplace. */}
                    {item.pitch.subjectAlts?.length > 0 && (
                      <div className="dl-tool__row">
                        <span className="dl-tool__hint">{t("promo.outreach.subjectAlts")} :</span>
                        {item.pitch.subjectAlts.map((alt, index) => (
                          <button
                            key={index}
                            type="button"
                            className="dl-pill"
                            title={alt}
                            onClick={() => setPitchDraft({ ...pitchDraft, subject: alt })}
                          >
                            {String.fromCharCode(66 + index)} · {alt.slice(0, 48)}{alt.length > 48 ? "…" : ""}
                          </button>
                        ))}
                      </div>
                    )}
                    <textarea
                      rows={10}
                      value={pitchDraft.body}
                      onChange={(e) => setPitchDraft({ ...pitchDraft, body: e.target.value })}
                      maxLength={6000}
                      aria-label={t("promo.outreach.bodyLabel")}
                    />
                    <div className="dl-tool__row">
                      <Button
                        variant="secondary"
                        onClick={() =>
                          runMutation(
                            updateItem({ id: campaign._id, itemId: item._id, pitch: pitchDraft }),
                            t("promo.outreach.pitchSaved")
                          )
                        }
                      >
                        {t("promo.outreach.savePitch")}
                      </Button>
                      <button type="button" className="dl-pill" onClick={() => copy(pitchDraft.body)}><RiFileCopyLine aria-hidden="true" /> {t("promo.outreach.copyBody")}</button>
                      <button
                        type="button"
                        className="dl-pill"
                        onClick={() => {
                          const name = window.prompt(t("promo.templates.namePrompt"), "");
                          if (name?.trim()) {
                            runMutation(
                              createTemplate({ name: name.trim(), ...pitchDraft }),
                              t("promo.templates.saved")
                            );
                          }
                        }}
                      >
                        💾 {t("promo.templates.save")}
                      </button>
                    </div>
                    <details>
                      <summary>{t("promo.outreach.followUp")}</summary>
                      <textarea
                        rows={5}
                        value={pitchDraft.followUp}
                        onChange={(e) => setPitchDraft({ ...pitchDraft, followUp: e.target.value })}
                        maxLength={3000}
                        aria-label={t("promo.outreach.followUp")}
                      />
                      <button type="button" className="dl-pill" onClick={() => copy(pitchDraft.followUp)}><RiFileCopyLine aria-hidden="true" /></button>
                    </details>
                  </div>
                )}

                {/* 🗒 Historique horodaté de la relation (notes + événements) */}
                <details className="dl-promo__log">
                  <summary className="dl-tool__hint">
                    🗒 {t("promo.outreach.history", { count: (item.log || []).length })}
                  </summary>
                  <ul>
                    {[...(item.log || [])].reverse().map((entry, index) => (
                      <li key={index}>
                        <time>{new Date(entry.at).toLocaleDateString()} {new Date(entry.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</time>
                        <span>{entry.text}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="dl-tool__row">
                    <input
                      type="text"
                      placeholder={t("promo.outreach.addNote")}
                      value={logDraft[item._id] ?? ""}
                      maxLength={300}
                      onChange={(e) => setLogDraft({ ...logDraft, [item._id]: e.target.value })}
                    />
                    <Button
                      variant="secondary"
                      disabled={!(logDraft[item._id] || "").trim()}
                      onClick={async () => {
                        const res = await runMutation(
                          updateItem({ id: campaign._id, itemId: item._id, addLog: logDraft[item._id] })
                        );
                        if (res) setLogDraft({ ...logDraft, [item._id]: "" });
                      }}
                    >
                      + {t("promo.outreach.addNoteBtn")}
                    </Button>
                  </div>
                </details>
              </div>
            ))}
          </div>
          )}
          <p className="dl-tool__hint">{t("promo.outreach.sendNote")}</p>
        </>
      )}
    </div>
  );
};

// ============================ MON ANNUAIRE ============================
// Gestion complète des cibles : les MIENNES (🔒 CRUD complet, import CSV)
// et l'annuaire global DeckLab (lecture).
const EMPTY_MY_TARGET = { name: "", type: "venue", contactEmail: "", website: "", country: "", styles: "", notes: "" };

const DirectoryTab = ({ t, runMutation }) => {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const { data: targets, isLoading } = useGetPromoTargetsQuery({ q: search, type: typeFilter });
  const [createMyTarget, { isLoading: creating }] = useCreateMyPromoTargetMutation();
  const [updateMyTarget, { isLoading: updating }] = useUpdateMyPromoTargetMutation();
  const [deleteMyTarget] = useDeleteMyPromoTargetMutation();
  const [importTargets, { isLoading: importing }] = useImportMyPromoTargetsMutation();
  const [form, setForm] = useState(null); // null | {…} | {id, …}
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState("");

  const mine = (targets || []).filter((target) => target.isMine);
  const global = (targets || []).filter((target) => !target.isMine);

  const submit = async (e) => {
    e.preventDefault();
    const res = form.id
      ? await runMutation(updateMyTarget(form), t("promo.myTargets.updated"))
      : await runMutation(createMyTarget(form), t("promo.myTargets.created"));
    if (res) setForm(null);
  };

  const submitImport = async (e) => {
    e.preventDefault();
    const rows = importText
      .split("\n")
      .map((line) => line.split(";").map((cell) => cell.trim()))
      .filter((cells) => cells[0])
      .map(([name, type, contactEmail, website, country, notes]) => ({
        name,
        type: TARGET_TYPES.includes((type || "").toLowerCase()) ? type.toLowerCase() : "venue",
        contactEmail: contactEmail || "",
        website: website || "",
        country: country || "",
        notes: notes || "",
      }));
    const res = await runMutation(importTargets(rows));
    if (res) { setImportText(""); setShowImport(false); }
  };

  if (isLoading) return <WaveLoader />;

  return (
    <div className="dl-promo__panel">
      {/* ===== Filtres ===== */}
      <div className="dl-tool__row">
        <input
          type="search"
          placeholder={t("promo.outreach.searchTargets")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: 300 }}
        />
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} aria-label="Type">
          <option value="">{t("promo.directory.allTypes")}</option>
          {TARGET_TYPES.map((type) => (
            <option key={type} value={type}>{t(`promo.targetTypes.${type}`)}</option>
          ))}
        </select>
        <Button variant="primary" onClick={() => { setForm({ ...EMPTY_MY_TARGET }); setShowImport(false); }}>
          🔒 + {t("promo.myTargets.add")}
        </Button>
        <Button variant="ghost" onClick={() => { setShowImport(!showImport); setForm(null); }}>
          📥 {t("promo.import.button")}
        </Button>
      </div>

      {/* ===== Formulaire créer/modifier MA cible ===== */}
      {form && (
        <form className="dl-admin-form" onSubmit={submit}>
          <p className="dl-tool__hint">{t("promo.myTargets.hint")}</p>
          <div className="dl-admin-form__row">
            <input type="text" placeholder={t("promo.admin.name")} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required maxLength={120} style={{ flexGrow: 2 }} />
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {TARGET_TYPES.map((type) => (<option key={type} value={type}>{t(`promo.targetTypes.${type}`)}</option>))}
            </select>
            <input type="text" placeholder={t("promo.admin.country")} value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} maxLength={60} />
          </div>
          <div className="dl-admin-form__row">
            <input type="email" placeholder={t("promo.admin.contactEmail")} value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} />
            <input type="url" placeholder={t("promo.admin.website")} value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
          </div>
          <input type="text" placeholder={t("promo.admin.styles")} value={form.styles} onChange={(e) => setForm({ ...form, styles: e.target.value })} />
          <input type="text" placeholder={t("promo.admin.notes")} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} maxLength={500} />
          <div className="dl-admin-form__row">
            <Button variant="primary" type="submit" disabled={creating || updating}>{t("admin.articles.save")}</Button>
            <Button variant="ghost" onClick={() => setForm(null)}>{t("admin.articles.cancel")}</Button>
          </div>
        </form>
      )}

      {/* ===== Import CSV ===== */}
      {showImport && (
        <form className="dl-admin-form" onSubmit={submitImport}>
          <p className="dl-tool__hint">{t("promo.import.hint")}</p>
          <textarea rows={6} placeholder={"Le Oasis Club;venue;contact@oasis.nc;https://oasis.nc;Nouvelle-Calédonie;Résident recherché"} value={importText} onChange={(e) => setImportText(e.target.value)} required />
          <div className="dl-admin-form__row">
            <Button variant="primary" type="submit" disabled={importing}>{t("promo.import.run")}</Button>
            <Button variant="ghost" onClick={() => setShowImport(false)}>{t("admin.articles.cancel")}</Button>
          </div>
        </form>
      )}

      {/* ===== MES cibles (privées) ===== */}
      <h2 className="dl-promo__subtitle">🔒 {t("promo.directory.mine", { count: mine.length })}</h2>
      {mine.length === 0 && <p className="dl-tool__hint">{t("promo.directory.mineEmpty")}</p>}
      {mine.length > 0 && (
        <div className="dl-admin-page__table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t("promo.admin.name")}</th>
                <th>Type</th>
                <th>Contact</th>
                <th>{t("promo.admin.country")}</th>
                <th>{t("admin.users.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {mine.map((target) => (
                <tr key={target._id}>
                  <td>
                    {target.website ? (
                      <a href={target.website} target="_blank" rel="noreferrer noopener">{target.name}</a>
                    ) : target.name}
                  </td>
                  <td>{t(`promo.targetTypes.${target.type}`)}</td>
                  <td>{target.contactEmail || (target.submitUrl ? "↗" : "—")}</td>
                  <td>{target.country || "—"}</td>
                  <td>
                    <button type="button" className="dl-pill" onClick={() => { setShowImport(false); setForm({
                      id: target._id,
                      name: target.name,
                      type: target.type,
                      contactEmail: target.contactEmail || "",
                      website: target.website || "",
                      country: target.country || "",
                      styles: (target.styles || []).join(", "),
                      notes: target.notes || "",
                    }); }}>
                      {t("admin.articles.edit")}
                    </button>{" "}
                    <button type="button" className="dl-pill dl-pill--off" onClick={() => {
                      if (window.confirm(t("promo.myTargets.confirmDelete", { name: target.name }))) {
                        runMutation(deleteMyTarget(target._id));
                      }
                    }}>
                      {t("admin.users.delete")}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ===== Annuaire global DeckLab (lecture) ===== */}
      <h2 className="dl-promo__subtitle">{t("promo.directory.global", { count: global.length })}</h2>
      <div className="dl-promo__targets">
        {global.map((target) => (
          <div key={target._id} className="dl-promo__target" style={{ cursor: "default" }}>
            <strong>{target.name}</strong>
            <span>{t(`promo.targetTypes.${target.type}`)}{target.country ? ` · ${target.country}` : ""}</span>
            {target.styles?.length > 0 && <span>{target.styles.slice(0, 3).join(", ")}</span>}
            {target.notes && <span className="dl-tool__hint">{target.notes}</span>}
            {(target.website || target.submitUrl) && (
              <a href={target.submitUrl || target.website} target="_blank" rel="noreferrer noopener" className="dl-pill" onClick={(e) => e.stopPropagation()}>
                ↗ {target.submitUrl ? t("promo.outreach.submitPage") : t("promo.admin.website")}
              </a>
            )}
          </div>
        ))}
      </div>
      <p className="dl-tool__hint">{t("promo.directory.globalNote")}</p>
    </div>
  );
};

// ============================ PLAN DE COM ============================
const PlanTab = ({ t, lang, runMutation }) => {
  const { data: plans, isLoading } = useGetPromoPlansQuery();
  const [generatePlan, { isLoading: generating }] = useGeneratePromoPlanMutation();
  const [deletePlan] = useDeletePromoPlanMutation();
  const [networks, setNetworks] = useState(["instagram", "tiktok"]);
  const [weeks, setWeeks] = useState(4);
  const [context, setContext] = useState("");
  const [openPlan, setOpenPlan] = useState(null);

  const toggleNetwork = (network) =>
    setNetworks((list) => (list.includes(network) ? list.filter((n) => n !== network) : [...list, network].slice(0, 5)));

  if (isLoading) return <WaveLoader />;

  return (
    <div className="dl-promo__panel">
      <CreditsBar action="promo_plan" />
      <div className="dl-tool__row" role="group" aria-label={t("promo.plan.networks")}>
        {NETWORKS.map((network) => (
          <button key={network} type="button" className={`dl-pill${networks.includes(network) ? " dl-pill--ok" : ""}`} onClick={() => toggleNetwork(network)}>
            {t(`promo.networks.${network}`)}
          </button>
        ))}
      </div>
      <div className="dl-tool__row">
        <div className="dl-tool__field">
          <label htmlFor="promo-weeks">{t("promo.plan.weeks")}</label>
          <select id="promo-weeks" value={weeks} onChange={(e) => setWeeks(Number(e.target.value))}>
            {[2, 4, 6, 8, 12].map((n) => (<option key={n} value={n}>{n}</option>))}
          </select>
        </div>
        <div className="dl-tool__field" style={{ flexGrow: 3 }}>
          <label htmlFor="promo-context">{t("promo.plan.context")}</label>
          <input id="promo-context" type="text" placeholder={t("promo.plan.contextPlaceholder")} value={context} onChange={(e) => setContext(e.target.value)} maxLength={1000} />
        </div>
      </div>
      <Button
        variant="primary"
        disabled={generating || !networks.length}
        onClick={() => runMutation(generatePlan({ networks, weeks, context, language: lang }), t("promo.plan.generated"))}
      >
        <RiSparkling2Line aria-hidden="true" /> {generating ? t("setbuilder.building") : t("promo.plan.generate")}
      </Button>

      {(plans || []).map((plan) => (
        <div key={plan._id} className="dl-promo__plan">
          <div className="dl-promo__item-head">
            <strong>{plan.title}</strong>
            <div className="dl-tool__row">
              <button type="button" className="dl-pill" onClick={() => setOpenPlan(openPlan === plan._id ? null : plan._id)}>
                {openPlan === plan._id ? t("promo.outreach.hidePitch") : t("promo.plan.view")}
              </button>
              <button type="button" className="dl-pill dl-pill--off" onClick={() => { if (window.confirm(t("promo.plan.confirmDelete"))) runMutation(deletePlan(plan._id)); }}>
                <RiDeleteBinLine aria-hidden="true" />
              </button>
            </div>
          </div>
          {openPlan === plan._id && plan.content && (
            <div className="dl-promo__plan-body">
              <p>{plan.content.overview}</p>
              {(plan.content.weeks || []).map((week) => (
                <div key={week.week} className="dl-promo__week">
                  <h3>{t("promo.plan.week", { n: week.week })} — {week.theme}</h3>
                  <ul>
                    {(week.posts || []).map((post, index) => (
                      <li key={index}>
                        <strong>{t(`promo.networks.${post.network}`, post.network)} · {post.day}</strong> — {post.idea}
                        <em> ({post.format}{post.hashtags?.length ? ` · ${post.hashtags.join(" ")}` : ""})</em>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              {plan.content.tips?.length > 0 && (
                <ul className="dl-promo__tips">
                  {plan.content.tips.map((tip, index) => (<li key={index}>💡 {tip}</li>))}
                </ul>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

// ============================ FOLLOWERS ============================
const SocialTab = ({ t, runMutation }) => {
  const { data: accounts, isLoading } = useGetPromoSocialQuery();
  const [addAccount] = useAddPromoSocialAccountMutation();
  const [deleteAccount] = useDeletePromoSocialAccountMutation();
  const [addSnapshots, { isLoading: saving }] = useAddPromoSnapshotsMutation();
  const [refreshYoutube, { isLoading: refreshing }] = useRefreshPromoYoutubeMutation();
  const [setGoal] = useSetPromoSocialGoalMutation();
  const [form, setForm] = useState({ platform: "instagram", handle: "", youtubeChannelId: "" });
  const [entries, setEntries] = useState({}); // accountId -> followers saisis
  const [goalDraft, setGoalDraft] = useState({}); // accountId -> {followers, byDate}

  if (isLoading) return <WaveLoader />;

  const submitAccount = async (e) => {
    e.preventDefault();
    const res = await runMutation(addAccount(form), t("promo.social.accountAdded"));
    if (res) setForm({ platform: "instagram", handle: "", youtubeChannelId: "" });
  };

  const saveEntries = () => {
    const payload = Object.entries(entries)
      .filter(([, v]) => v !== "" && Number(v) >= 0)
      .map(([accountId, followers]) => ({ accountId, followers: Number(followers) }));
    if (!payload.length) return;
    runMutation(addSnapshots(payload), t("promo.social.saved"));
    setEntries({});
  };

  const hasYoutube = (accounts || []).some((a) => a.platform === "youtube" && a.youtubeChannelId);

  return (
    <div className="dl-promo__panel">
      <form className="dl-admin-form" onSubmit={submitAccount}>
        <div className="dl-admin-form__row">
          <select value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })} aria-label={t("promo.social.platform")}>
            {NETWORKS.map((network) => (<option key={network} value={network}>{t(`promo.networks.${network}`)}</option>))}
          </select>
          <input type="text" placeholder={t("promo.social.handle")} value={form.handle} onChange={(e) => setForm({ ...form, handle: e.target.value })} required maxLength={100} />
          {form.platform === "youtube" && (
            <input type="text" placeholder={t("promo.social.channelId")} value={form.youtubeChannelId} onChange={(e) => setForm({ ...form, youtubeChannelId: e.target.value })} maxLength={60} />
          )}
          <Button variant="secondary" type="submit">+ {t("promo.social.addAccount")}</Button>
        </div>
      </form>

      {(accounts || []).length === 0 && <p className="dl-tool__hint">{t("promo.social.empty")}</p>}

      <div className="dl-promo__accounts">
        {(accounts || []).map((account) => (
          <div key={account._id} className="dl-promo__account">
            <div className="dl-promo__item-head">
              <strong>{t(`promo.networks.${account.platform}`)} · @{account.handle}</strong>
              <button type="button" className="dl-pill dl-pill--off" onClick={() => { if (window.confirm(t("promo.social.confirmDelete"))) runMutation(deleteAccount(account._id)); }}>
                <RiDeleteBinLine aria-hidden="true" />
              </button>
            </div>
            <div className="dl-promo__account-body">
              <span className="dl-promo__followers">
                {account.latest ? account.latest.followers.toLocaleString("fr-FR") : "—"}
                <em>{t("promo.social.followers")}</em>
              </span>
              {account.series.length > 1 && <Sparkline data={account.series.map((s) => s.followers)} color="#a24bff" />}
              {account.prediction ? (
                <p className="dl-tool__hint">
                  {t("promo.social.prediction", {
                    perWeek: account.prediction.perWeek >= 0 ? `+${account.prediction.perWeek}` : account.prediction.perWeek,
                    in4w: account.prediction.in4w.toLocaleString("fr-FR"),
                  })}{" "}
                  <span className="dl-promo__confidence">({t(`promo.social.confidence.${account.prediction.confidence}`)})</span>
                </p>
              ) : (
                <p className="dl-tool__hint">{t("promo.social.needMore")}</p>
              )}

              {/* 🎯 Objectif chiffré + verdict de trajectoire */}
              {account.goal?.followers && (
                <p className={account.goalVerdict?.onTrack ? "dl-auth__success" : "dl-promo__warn"}>
                  🎯 {t("promo.goal.line", {
                    target: account.goal.followers.toLocaleString("fr-FR"),
                    date: new Date(account.goal.byDate).toLocaleDateString(),
                  })}{" "}
                  {account.goalVerdict &&
                    (account.goalVerdict.onTrack
                      ? t("promo.goal.onTrack", { projected: account.goalVerdict.projected.toLocaleString("fr-FR") })
                      : t("promo.goal.offTrack", { gap: Math.abs(account.goalVerdict.gap).toLocaleString("fr-FR") }))}
                </p>
              )}
              <details>
                <summary className="dl-tool__hint">🎯 {t("promo.goal.set")}</summary>
                <div className="dl-tool__row" style={{ marginTop: 8 }}>
                  <input
                    type="number"
                    min="1"
                    placeholder={t("promo.goal.followers")}
                    value={goalDraft[account._id]?.followers ?? account.goal?.followers ?? ""}
                    onChange={(e) =>
                      setGoalDraft({ ...goalDraft, [account._id]: { ...goalDraft[account._id], followers: e.target.value } })
                    }
                    style={{ maxWidth: 140 }}
                  />
                  <input
                    type="date"
                    value={goalDraft[account._id]?.byDate ?? (account.goal?.byDate ? String(account.goal.byDate).slice(0, 10) : "")}
                    onChange={(e) =>
                      setGoalDraft({ ...goalDraft, [account._id]: { ...goalDraft[account._id], byDate: e.target.value } })
                    }
                    aria-label={t("promo.goal.byDate")}
                  />
                  <Button
                    variant="secondary"
                    onClick={() =>
                      runMutation(
                        setGoal({
                          id: account._id,
                          followers: goalDraft[account._id]?.followers ?? account.goal?.followers,
                          byDate: goalDraft[account._id]?.byDate ?? account.goal?.byDate,
                        }),
                        t("promo.goal.saved")
                      )
                    }
                  >
                    {t("admin.articles.save")}
                  </Button>
                  {account.goal?.followers && (
                    <Button variant="ghost" onClick={() => runMutation(setGoal({ id: account._id }), t("promo.goal.cleared"))}>
                      {t("admin.users.delete")}
                    </Button>
                  )}
                </div>
              </details>

              <input
                type="number"
                min="0"
                placeholder={t("promo.social.entryPlaceholder")}
                value={entries[account._id] ?? ""}
                onChange={(e) => setEntries({ ...entries, [account._id]: e.target.value })}
              />
            </div>
          </div>
        ))}
      </div>

      {(accounts || []).length > 0 && (
        <div className="dl-tool__row">
          <Button variant="primary" onClick={saveEntries} disabled={saving}>{t("promo.social.saveEntries")}</Button>
          {hasYoutube && (
            <Button variant="secondary" disabled={refreshing} onClick={() => runMutation(refreshYoutube())}>
              <RiRefreshLine aria-hidden="true" /> {t("promo.social.refreshYoutube")}
            </Button>
          )}
        </div>
      )}
      <p className="dl-tool__hint">{t("promo.social.hint")}</p>
    </div>
  );
};

// ============================ RÉGLAGES SMTP ============================
const SettingsTab = ({ t, runMutation }) => {
  const { data: settings, isLoading } = useGetPromoSmtpQuery();
  const smtp = settings?.smtp;
  const [saveSmtp, { isLoading: saving }] = useSavePromoSmtpMutation();
  const [testSmtp, { isLoading: testing }] = useTestPromoSmtpMutation();
  const [deleteSmtp] = useDeletePromoSmtpMutation();
  const [setReportPref] = useSetPromoReportPrefMutation();
  const [form, setForm] = useState(null);

  if (isLoading) return <WaveLoader />;
  const current = form || {
    host: smtp?.host || "",
    port: smtp?.port || 587,
    secure: smtp?.secure || false,
    username: smtp?.username || "",
    password: "",
    fromEmail: smtp?.fromEmail || "",
    fromName: smtp?.fromName || "",
  };
  const set = (field) => (e) =>
    setForm({ ...current, [field]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  return (
    <div className="dl-promo__panel">
      {/* 📬 Rapport hebdomadaire par e-mail */}
      <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
        <input
          type="checkbox"
          checked={settings?.weeklyReport !== false}
          onChange={(e) => runMutation(setReportPref(e.target.checked), t("promo.report.saved"))}
          style={{ width: "auto" }}
        />
        <span>📬 {t("promo.report.toggle")}</span>
      </label>
      <p className="dl-tool__hint">{t("promo.report.hint")}</p>

      <p className="dl-tool__hint">{t("promo.smtp.intro")}</p>
      {smtp?.verifiedAt && (
        <p className="dl-auth__success">✓ {t("promo.smtp.verified", { date: new Date(smtp.verifiedAt).toLocaleString() })}</p>
      )}
      <form
        className="dl-admin-form"
        onSubmit={(e) => {
          e.preventDefault();
          runMutation(saveSmtp(current));
          setForm(null);
        }}
      >
        <div className="dl-admin-form__row">
          <input type="text" placeholder={t("promo.smtp.host")} value={current.host} onChange={set("host")} required style={{ flexGrow: 2 }} />
          <input type="number" placeholder="587" value={current.port} onChange={set("port")} min={1} max={65535} style={{ maxWidth: 110 }} aria-label={t("promo.smtp.port")} />
          <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input type="checkbox" checked={current.secure} onChange={set("secure")} style={{ width: "auto" }} /> SSL
          </label>
        </div>
        <div className="dl-admin-form__row">
          <input type="text" placeholder={t("promo.smtp.username")} value={current.username} onChange={set("username")} required autoComplete="off" />
          <input type="password" placeholder={smtp?.hasPassword ? t("promo.smtp.passwordKept") : t("promo.smtp.password")} value={current.password} onChange={set("password")} autoComplete="new-password" />
        </div>
        <div className="dl-admin-form__row">
          <input type="email" placeholder={t("promo.smtp.fromEmail")} value={current.fromEmail} onChange={set("fromEmail")} />
          <input type="text" placeholder={t("promo.smtp.fromName")} value={current.fromName} onChange={set("fromName")} maxLength={80} />
        </div>
        <div className="dl-admin-form__row">
          <Button variant="primary" type="submit" disabled={saving}>{t("admin.articles.save")}</Button>
          {smtp?.hasPassword && (
            <Button variant="secondary" disabled={testing} onClick={() => runMutation(testSmtp())}>
              {testing ? "…" : t("promo.smtp.test")}
            </Button>
          )}
          {smtp && (
            <Button variant="ghost" onClick={() => { if (window.confirm(t("promo.smtp.confirmDelete"))) runMutation(deleteSmtp()); }}>
              {t("admin.users.delete")}
            </Button>
          )}
        </div>
      </form>
      <p className="dl-tool__hint">{t("promo.smtp.security")}</p>
    </div>
  );
};

export default PromoStudioScreen;
