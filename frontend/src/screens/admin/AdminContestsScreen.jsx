// screens/admin/AdminContestsScreen.jsx — gestion des concours de mix (DEC-050).
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { apiSlice } from "../../slices/apiSlice";
import Button from "../../components/common/Button/Button";

const adminContestApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAdminContests: builder.query({
      query: () => "/api/admin/contests",
      providesTags: ["Contest"],
    }),
    createContest: builder.mutation({
      query: (body) => ({ url: "/api/admin/contests", method: "POST", body }),
      invalidatesTags: ["Contest"],
    }),
    updateContest: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/api/admin/contests/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Contest"],
    }),
  }),
  overrideExisting: false,
});
const {
  useGetAdminContestsQuery,
  useCreateContestMutation,
  useUpdateContestMutation,
} = adminContestApi;

const STATUSES = ["draft", "open", "voting", "closed"];
// Couleur NETTE par statut : on voit l'état d'un coup d'œil.
const STATUS_PILL = {
  draft: "",
  open: "dl-pill--ok",
  voting: "dl-pill--violet",
  closed: "dl-pill--off",
};

const AdminContestsScreen = () => {
  const { t } = useTranslation();
  const { data: contests, isLoading } = useGetAdminContestsQuery();
  const [createContest, { isLoading: creating }] = useCreateContestMutation();
  const [updateContest] = useUpdateContestMutation();

  const [title, setTitle] = useState("");
  const [theme, setTheme] = useState("");
  const [monthKey, setMonthKey] = useState(new Date().toISOString().slice(0, 7));
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await createContest({ title, theme, monthKey }).unwrap();
      setTitle("");
      setTheme("");
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  return (
    <div className="dl-admin-page">
      <h1 className="dl-admin-page__title">{t("admin.nav.contests")}</h1>
      {error && <p className="dl-admin-page__error">{error}</p>}

      <form onSubmit={submit} className="dl-admin-form" style={{ marginBottom: 26 }}>
        <input
          type="text"
          placeholder={t("contest.admin.titlePlaceholder")}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          maxLength={140}
        />
        <textarea
          rows={4}
          placeholder={t("contest.admin.themePlaceholder")}
          value={theme}
          onChange={(e) => setTheme(e.target.value)}
          required
        />
        <div className="dl-admin-form__row">
          <input
            type="month"
            value={monthKey}
            onChange={(e) => setMonthKey(e.target.value)}
            required
          />
          <Button variant="primary" type="submit" disabled={creating}>
            {t("contest.admin.create")}
          </Button>
        </div>
      </form>

      {isLoading && <WaveLoader />}

      {contests && (
        <div className="dl-admin-page__table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t("contest.admin.month")}</th>
                <th>{t("admin.articles.title")}</th>
                <th>{t("contest.admin.entries")}</th>
                <th>{t("contest.admin.status")}</th>
              </tr>
            </thead>
            <tbody>
              {contests.length === 0 && (
                <tr><td colSpan={4}>{t("contest.admin.empty")}</td></tr>
              )}
              {contests.map((contest) => (
                <tr key={contest._id}>
                  <td>{contest.monthKey}</td>
                  <td>{contest.title}</td>
                  <td>{contest.entryCount}</td>
                  <td>
                    <div className="dl-status-cell">
                      <span className={`dl-pill ${STATUS_PILL[contest.status]}`}>
                        {t(`contest.admin.statuses.${contest.status}`)}
                      </span>
                      <select
                        value={contest.status}
                        aria-label={t("contest.admin.changeStatus")}
                        onChange={(e) => {
                          const status = e.target.value;
                          if (status === contest.status) return;
                          if (
                            status === "closed" &&
                            !window.confirm(t("contest.admin.confirmClose"))
                          ) {
                            e.target.value = contest.status;
                            return;
                          }
                          updateContest({ id: contest._id, status });
                        }}
                      >
                        {STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {t(`contest.admin.statuses.${status}`)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="dl-tool__hint">{t("contest.admin.hint")}</p>
    </div>
  );
};

export default AdminContestsScreen;
