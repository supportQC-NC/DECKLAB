// screens/booking/BookingScreen.jsx — recherche d'offres de prestations (DEC-026).
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { RiMapPin2Line, RiCalendarEventLine, RiMoneyEuroCircleLine } from "react-icons/ri";
import { useGetGigsQuery } from "../../slices/bookingApiSlice";
import SectionTitle from "../../components/common/SectionTitle/SectionTitle";
import "../academy/Academy.scss";
import "../blog/Blog.scss";
import "./Booking.scss";

const LEVELS = ["beginner", "confirmed", "pro"];

const BookingScreen = () => {
  const { t, i18n } = useTranslation();
  const lang = (i18n.resolvedLanguage || "fr").startsWith("fr") ? "fr-FR" : "en-GB";
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [style, setStyle] = useState("");
  const [level, setLevel] = useState("");
  const { data, isLoading } = useGetGigsQuery({ page, search, style, level });

  return (
    <div className="dl-booking container">
      <SectionTitle
        eyebrow={t("booking.eyebrow")}
        title={t("booking.title")}
        desc={t("booking.desc")}
      />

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
      </div>

      {isLoading && <WaveLoader />}
      {data && data.gigs.length === 0 && (
        <p className="dl-blog__empty">{t("booking.empty")}</p>
      )}

      {data && data.gigs.length > 0 && (
        <>
          <div className="dl-booking__grid">
            {data.gigs.map((gig) => (
              <Link key={gig._id} to={`/booking/${gig._id}`} className="dl-booking__card">
                <span className="dl-blog__tag">{t(`booking.levels.${gig.level}`)}</span>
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
