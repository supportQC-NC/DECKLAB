// screens/booking/BookingScreen.jsx — recherche d'offres de prestations
// (DEC-026) + recherches sauvegardées avec alertes (IDEA-046).
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import {
  RiMapPin2Line,
  RiCalendarEventLine,
  RiMoneyEuroCircleLine,
  RiNotification3Line,
} from "react-icons/ri";
import { useGetGigsQuery } from "../../slices/bookingApiSlice";
import { apiSlice } from "../../slices/apiSlice";
import { toast } from "../../components/common/Toaster/toast";
import SectionTitle from "../../components/common/SectionTitle/SectionTitle";
import "../academy/Academy.scss";
import "../blog/Blog.scss";
import "./Booking.scss";

// Recherches sauvegardées (IDEA-046).
const searchesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getSavedSearches: builder.query({
      query: () => "/api/gigs/searches",
      providesTags: ["SavedSearches"],
    }),
    saveGigSearch: builder.mutation({
      query: (body) => ({ url: "/api/gigs/searches", method: "POST", body }),
      invalidatesTags: ["SavedSearches"],
    }),
    deleteGigSearch: builder.mutation({
      query: (index) => ({ url: `/api/gigs/searches/${index}`, method: "DELETE" }),
      invalidatesTags: ["SavedSearches"],
    }),
  }),
  overrideExisting: false,
});
const {
  useGetSavedSearchesQuery,
  useSaveGigSearchMutation,
  useDeleteGigSearchMutation,
} = searchesApi;

const LEVELS = ["beginner", "confirmed", "pro"];

const BookingScreen = () => {
  const { t, i18n } = useTranslation();
  const lang = (i18n.resolvedLanguage || "fr").startsWith("fr") ? "fr-FR" : "en-GB";
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [style, setStyle] = useState("");
  const [level, setLevel] = useState("");
  const [onlySos, setOnlySos] = useState(false); // IDEA-032
  const [onlyOpenDecks, setOnlyOpenDecks] = useState(false); // IDEA-037
  const { data, isLoading } = useGetGigsQuery({
    page,
    search,
    style,
    level,
    sos: onlySos ? 1 : undefined,
    openDecks: onlyOpenDecks ? 1 : undefined,
  });

  const { userInfo } = useSelector((state) => state.auth);
  const { data: savedSearches } = useGetSavedSearchesQuery(undefined, {
    skip: !userInfo,
  });
  const [saveGigSearch, { isLoading: savingSearch }] = useSaveGigSearchMutation();
  const [deleteGigSearch] = useDeleteGigSearchMutation();
  const hasFilters = Boolean(search.trim() || style.trim() || level);

  return (
    <div className="dl-booking container">
      <SectionTitle
        eyebrow={t("booking.eyebrow")}
        title={t("booking.title")}
        desc={t("booking.desc")}
      />
      {data?.sosSaved > 0 && (
        <p className="dl-tool__hint" style={{ marginBottom: 14 }}>
          🆘 {t("booking.sosSaved", { count: data.sosSaved })}
        </p>
      )}

      <div className="dl-admin-page__toolbar" style={{ marginBottom: 26 }}>
        <input
          type="search"
          placeholder={t("booking.search")}
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
        <input
          type="text"
          placeholder={t("map.styleFilter")}
          value={style}
          onChange={(e) => { setStyle(e.target.value); setPage(1); }}
          style={{ maxWidth: 180 }}
        />
        <select value={level} onChange={(e) => { setLevel(e.target.value); setPage(1); }}>
          <option value="">{t("booking.allLevels")}</option>
          {LEVELS.map((lv) => (
            <option key={lv} value={lv}>{t(`booking.levels.${lv}`)}</option>
          ))}
        </select>
        <button
          type="button"
          className={`dl-blog__filter${onlySos ? " is-active" : ""}`}
          onClick={() => { setOnlySos(!onlySos); setPage(1); }}
        >
          🆘 {t("booking.sosBadge")}
        </button>
        <button
          type="button"
          className={`dl-blog__filter${onlyOpenDecks ? " is-active" : ""}`}
          onClick={() => { setOnlyOpenDecks(!onlyOpenDecks); setPage(1); }}
        >
          🎚 {t("booking.openDecksBadge")}
        </button>
        {userInfo && hasFilters && (
          <button
            type="button"
            className="dl-pill dl-pill--violet"
            style={{ cursor: "pointer" }}
            disabled={savingSearch}
            onClick={async () => {
              try {
                await saveGigSearch({ search, style, level }).unwrap();
                toast(t("booking.savedSearch.saved"));
              } catch (err) {
                toast(err?.data?.message || t("auth.errors.generic"));
              }
            }}
          >
            <RiNotification3Line aria-hidden="true" /> {t("booking.savedSearch.save")}
          </button>
        )}
      </div>

      {/* ===== Recherches sauvegardées : clic = appliquer, ✕ = retirer ===== */}
      {userInfo && savedSearches?.length > 0 && (
        <div className="dl-admin-page__toolbar" style={{ marginBottom: 20, gap: 8 }}>
          <span className="dl-academy__meta">{t("booking.savedSearch.title")}</span>
          {savedSearches.map((saved, index) => (
            <span key={index} className="dl-pill" style={{ display: "inline-flex", gap: 8, alignItems: "center" }}>
              <button
                type="button"
                style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", font: "inherit" }}
                onClick={() => {
                  setSearch(saved.search || "");
                  setStyle(saved.style || "");
                  setLevel(saved.level || "");
                  setPage(1);
                }}
              >
                🔔 {[saved.search, saved.style, saved.level && t(`booking.levels.${saved.level}`)]
                  .filter(Boolean)
                  .join(" · ") || "—"}
              </button>
              <button
                type="button"
                style={{ background: "none", border: "none", color: "#ff8aa8", cursor: "pointer" }}
                aria-label={t("admin.users.delete")}
                onClick={() => deleteGigSearch(index)}
              >
                ✕
              </button>
            </span>
          ))}
        </div>
      )}

      {isLoading && <WaveLoader />}
      {data && data.gigs.length === 0 && (
        <p className="dl-blog__empty">{t("booking.empty")}</p>
      )}

      {data && data.gigs.length > 0 && (
        <>
          <div className="dl-booking__grid">
            {/* Offres promues en tête de page, TOUJOURS badgées (§8, DEC-084). */}
            {[...data.gigs]
              .sort((a, b) => (b.sponsored ? 1 : 0) - (a.sponsored ? 1 : 0))
              .map((gig) => (
              <Link key={gig._id} to={`/booking/${gig._id}`} className="dl-booking__card">
                <span className="dl-blog__tag">
                  {gig.sponsored && (
                    <em className="dl-pill dl-pill--sponsored">{t("map.sponsored")}</em>
                  )}{" "}
                  {gig.isSos && <>🆘 {t("booking.sosBadge")} · </>}
                  {gig.isOpenDecks && <>🎚 {t("booking.openDecksBadge")} · </>}
                  {t(`booking.levels.${gig.level}`)}
                </span>
                <h2>{gig.title}</h2>
                <p className="dl-booking__meta">
                  <RiMapPin2Line aria-hidden="true" /> {gig.venue?.name} — {gig.venue?.city}, {gig.venue?.country}
                </p>
                <p className="dl-booking__meta">
                  <RiCalendarEventLine aria-hidden="true" />{" "}
                  {new Date(gig.date).toLocaleDateString(lang)}
                  {gig.startTime && ` · ${gig.startTime}`}
                  {gig.durationHours && ` · ${gig.durationHours} h`}
                </p>
                {gig.budget > 0 && (
                  <p className="dl-booking__meta">
                    <RiMoneyEuroCircleLine aria-hidden="true" /> {gig.budget} € {t("booking.indicative")}
                  </p>
                )}
                {gig.musicStyles?.length > 0 && (
                  <p className="dl-booking__styles">{gig.musicStyles.join(" · ")}</p>
                )}
              </Link>
            ))}
          </div>

          {data.pages > 1 && (
            <div className="dl-admin-page__pager" style={{ marginTop: 24 }}>
              <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>←</button>
              <span>{page} / {data.pages}</span>
              <button type="button" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)}>→</button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default BookingScreen;
