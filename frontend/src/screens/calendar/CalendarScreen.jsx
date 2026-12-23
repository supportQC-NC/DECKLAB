// screens/calendar/CalendarScreen.jsx — agenda du DJ (IDEA-042) :
// vue mensuelle maison (zéro dépendance), prestations confirmées (booking)
// et offres de mes établissements (pro), indisponibilités cliquables,
// export iCal (abonnement Google/Apple Calendar).
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { RiCalendarEventLine, RiArrowLeftSLine, RiArrowRightSLine, RiDownloadLine } from "react-icons/ri";
import { apiSlice } from "../../slices/apiSlice";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import usePageTitle from "../../hooks/usePageTitle";
import "./Calendar.scss";

const calendarApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getMyCalendar: builder.query({
      query: () => "/api/gigs/calendar/mine",
      providesTags: ["Calendar"],
    }),
    toggleUnavailable: builder.mutation({
      query: (date) => ({
        url: "/api/gigs/calendar/unavailable",
        method: "PUT",
        body: { date },
      }),
      invalidatesTags: ["Calendar"],
    }),
  }),
  overrideExisting: false,
});
const { useGetMyCalendarQuery, useToggleUnavailableMutation } = calendarApi;

const dayKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;

const CalendarScreen = () => {
  const { t, i18n } = useTranslation();
  usePageTitle(t("calendar.title"));
  const locale = (i18n.resolvedLanguage || "fr").startsWith("fr") ? "fr-FR" : "en-GB";
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const { data, isLoading } = useGetMyCalendarQuery();
  const [toggleUnavailable] = useToggleUnavailableMutation();

  if (isLoading) return <div className="dl-cal container"><WaveLoader /></div>;

  const events = data?.events || [];
  const unavailable = new Set(data?.unavailableDates || []);
  const eventsByDay = new Map();
  for (const event of events) {
    const key = dayKey(new Date(event.date));
    eventsByDay.set(key, [...(eventsByDay.get(key) || []), event]);
  }

  // Grille du mois : lundi en premier.
  const firstWeekday = (cursor.getDay() + 6) % 7;
  const daysInMonth = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
  const cells = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) =>
      new Date(cursor.getFullYear(), cursor.getMonth(), i + 1)
    ),
  ];
  const todayKey = dayKey(new Date());
  const monthLabel = cursor.toLocaleDateString(locale, { month: "long", year: "numeric" });
  const weekDays = Array.from({ length: 7 }, (_, i) =>
    new Date(2024, 0, i + 1).toLocaleDateString(locale, { weekday: "short" })
  );

  return (
    <div className="dl-cal container">
      <header className="dl-cal__head">
        <h1>
          <RiCalendarEventLine aria-hidden="true" /> {t("calendar.title")}
        </h1>
        <div className="dl-cal__controls">
          <button
            type="button"
            aria-label="←"
            onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
          >
            <RiArrowLeftSLine />
          </button>
          <strong>{monthLabel}</strong>
          <button
            type="button"
            aria-label="→"
            onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
          >
            <RiArrowRightSLine />
          </button>
          <a className="dl-pill" href="/api/gigs/calendar/export.ics" download>
            <RiDownloadLine aria-hidden="true" /> {t("calendar.export")}
          </a>
        </div>
      </header>

      <p className="dl-tool__hint">{t("calendar.hint")}</p>

      <div className="dl-cal__grid" role="grid">
        {weekDays.map((day) => (
          <span key={day} className="dl-cal__weekday">{day}</span>
        ))}
        {cells.map((date, index) => {
          if (!date) return <span key={`empty-${index}`} className="dl-cal__cell is-empty" />;
          const key = dayKey(date);
          const dayEvents = eventsByDay.get(key) || [];
          const isOff = unavailable.has(key);
          return (
            <button
              key={key}
              type="button"
              className={`dl-cal__cell${key === todayKey ? " is-today" : ""}${
                isOff ? " is-off" : ""
              }${dayEvents.length ? " has-events" : ""}`}
              title={isOff ? t("calendar.unavailable") : t("calendar.toggleHint")}
              onClick={() => {
                if (dayEvents.length === 0) toggleUnavailable(key);
              }}
            >
              <span className="dl-cal__daynum">{date.getDate()}</span>
              {isOff && dayEvents.length === 0 && (
                <em className="dl-cal__off">{t("calendar.off")}</em>
              )}
              {dayEvents.map((event) => (
                <em key={event.id} className={`dl-cal__event dl-cal__event--${event.kind}`}>
                  {event.startTime && `${event.startTime} · `}
                  {event.title}
                </em>
              ))}
            </button>
          );
        })}
      </div>

      <div className="dl-cal__legend">
        <span><i className="dl-cal__dot dl-cal__dot--booking" /> {t("calendar.legendBooking")}</span>
        <span><i className="dl-cal__dot dl-cal__dot--proGig" /> {t("calendar.legendPro")}</span>
        <span><i className="dl-cal__dot dl-cal__dot--off" /> {t("calendar.unavailable")}</span>
      </div>
    </div>
  );
};

export default CalendarScreen;
