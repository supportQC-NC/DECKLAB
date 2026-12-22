// screens/admin/AdminUsersScreen.jsx — gestion des utilisateurs :
// recherche, filtres, changement de rôle, activation, suppression (superadmin).
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { useState } from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import {
  useGetAdminUsersQuery,
  useUpdateUserRoleMutation,
  useToggleUserActiveMutation,
  useDeleteAdminUserMutation,
} from "../../slices/adminApiSlice";

const ROLES = ["dj", "pro", "moderateur", "admin", "superadmin"];

const AdminUsersScreen = () => {
  const { t } = useTranslation();
  const { userInfo } = useSelector((state) => state.auth);
  const isSuper = userInfo?.role === "superadmin";

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [error, setError] = useState(null);

  const { data, isLoading } = useGetAdminUsersQuery({ page, search, role });
  const [updateRole] = useUpdateUserRoleMutation();
  const [toggleActive] = useToggleUserActiveMutation();
  const [deleteUser] = useDeleteAdminUserMutation();

  const act = async (promise) => {
    setError(null);
    try {
      await promise.unwrap();
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const confirmDelete = (user) => {
    // Protection contre les suppressions accidentelles (CLAUDE.md §13).
    if (window.confirm(t("admin.users.confirmDelete", { email: user.email }))) {
      act(deleteUser(user._id));
    }
  };

  return (
    <div className="dl-admin-page">
      <h1 className="dl-admin-page__title">{t("admin.nav.users")}</h1>

      <div className="dl-admin-page__toolbar">
        <input
          type="search"
          placeholder={t("admin.users.search")}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(1);
          }}
        >
          <option value="">{t("admin.users.allRoles")}</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {t(`auth.profile.roles.${r}`)}
            </option>
          ))}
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
                  <th>{t("admin.users.name")}</th>
                  <th>{t("auth.email")}</th>
                  <th>{t("admin.users.role")}</th>
                  <th>{t("admin.users.status")}</th>
                  <th>{t("admin.users.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {data.users.map((user) => {
                  const isSelf = user._id === userInfo?._id;
                  const locked =
                    isSelf || (user.role === "superadmin" && !isSuper);
                  return (
                    <tr key={user._id}>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td>
                        {locked ? (
                          <span className={`dl-pill dl-pill--${user.role}`}>
                            {t(`auth.profile.roles.${user.role}`)}
                          </span>
                        ) : (
                          <select
                            value={user.role}
                            onChange={(e) =>
                              act(
                                updateRole({ id: user._id, role: e.target.value })
                              )
                            }
                          >
                            {ROLES.filter(
                              (r) =>
                                isSuper || !["admin", "superadmin"].includes(r)
                            ).map((r) => (
                              <option key={r} value={r}>
                                {t(`auth.profile.roles.${r}`)}
                              </option>
                            ))}
                          </select>
                        )}
                      </td>
                      <td>
                        <span
                          className={`dl-pill ${
                            user.isActive === false
                              ? "dl-pill--off"
                              : "dl-pill--ok"
                          }`}
                        >
                          {user.isActive === false
                            ? t("admin.users.inactive")
                            : t("admin.users.active")}
                        </span>{" "}
                        {!user.isEmailVerified && (
                          <span className="dl-pill">
                            {t("admin.users.unverified")}
                          </span>
                        )}
                      </td>
                      <td>
                        {!locked && (
                          <>
                            <button
                              type="button"
                              className="dl-pill"
                              onClick={() => act(toggleActive(user._id))}
                            >
                              {user.isActive === false
                                ? t("admin.users.enable")
                                : t("admin.users.disable")}
                            </button>{" "}
                            {isSuper && (
                              <button
                                type="button"
                                className="dl-pill dl-pill--off"
                                onClick={() => confirmDelete(user)}
                              >
                                {t("admin.users.delete")}
                              </button>
                            )}
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="dl-admin-page__pager">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              ←
            </button>
            <span>
              {page} / {data.pages} — {data.total} {t("admin.users.total")}
            </span>
            <button
              type="button"
              disabled={page >= data.pages}
              onClick={() => setPage((p) => p + 1)}
            >
              →
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminUsersScreen;
