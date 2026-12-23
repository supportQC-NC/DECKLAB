// components/security/SecurityPanel.jsx — onglet Sécurité du profil
// (IDEA-028) : sessions actives, double authentification TOTP (QR maison),
// export RGPD de toutes les données, suppression de compte.
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  RiShieldCheckLine,
  RiComputerLine,
  RiDownloadLine,
  RiDeleteBin6Line,
} from "react-icons/ri";
import {
  useGetSessionsQuery,
  useRevokeSessionMutation,
  useSetupTwoFactorMutation,
  useEnableTwoFactorMutation,
  useDisableTwoFactorMutation,
  useRegenerateBackupCodesMutation,
  useDeleteAccountMutation,
} from "../../slices/usersApiSlice";
import { setCredentials, clearCredentials } from "../../slices/authSlice";
import { toast } from "../common/Toaster/toast";
import QrCode from "../common/QrCode/QrCode";
import Button from "../common/Button/Button";
import "./SecurityPanel.scss";

const SecurityPanel = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userInfo } = useSelector((state) => state.auth);

  const { data: sessions } = useGetSessionsQuery();
  const [revokeSession] = useRevokeSessionMutation();
  const [setup2fa, { isLoading: settingUp }] = useSetupTwoFactorMutation();
  const [enable2fa, { isLoading: enabling }] = useEnableTwoFactorMutation();
  const [disable2fa, { isLoading: disabling }] = useDisableTwoFactorMutation();
  const [regenCodes] = useRegenerateBackupCodesMutation();
  const [deleteAccount, { isLoading: deleting }] = useDeleteAccountMutation();

  const [twoFaSetup, setTwoFaSetup] = useState(null); // { secret, uri }
  // Codes de secours affichés UNE seule fois (activation ou régénération).
  const [backupCodes, setBackupCodes] = useState(null);
  const [code, setCode] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState(null);

  const run = async (fn, successMessage) => {
    setError(null);
    try {
      const result = await fn();
      if (successMessage) toast(successMessage);
      return result;
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
      return null;
    }
  };

  return (
    <div className="dl-security">
      {error && <p className="dl-admin-page__error">{error}</p>}

      {/* ===== Double authentification ===== */}
      <section className="dl-security__block">
        <h3>
          <RiShieldCheckLine aria-hidden="true" /> {t("security.twofa.title")}
        </h3>
        <p className="dl-tool__hint">{t("security.twofa.hint")}</p>

        {/* Codes de secours : affichés UNE seule fois — à conserver en lieu sûr */}
        {backupCodes && (
          <div className="dl-security__backup" role="alert">
            <strong>🔑 {t("security.twofa.backupTitle")}</strong>
            <p className="dl-tool__hint">{t("security.twofa.backupHint")}</p>
            <div className="dl-security__backup-grid">
              {backupCodes.map((c) => (
                <code key={c}>{c}</code>
              ))}
            </div>
            <div className="dl-tool__row">
              <Button
                variant="secondary"
                onClick={() => {
                  navigator.clipboard?.writeText(backupCodes.join("\n"));
                  toast(t("security.twofa.backupCopied"));
                }}
              >
                📋 {t("security.twofa.backupCopy")}
              </Button>
              <Button variant="ghost" onClick={() => setBackupCodes(null)}>
                {t("security.twofa.backupDone")}
              </Button>
            </div>
          </div>
        )}

        {userInfo?.twoFactorEnabled ? (
          <div className="dl-tool__row">
            <span className="dl-pill dl-pill--ok">{t("security.twofa.enabled")}</span>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder={t("security.twofa.codePh")}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="dl-security__code"
            />
            <Button
              variant="ghost"
              disabled={disabling || code.length !== 6}
              onClick={async () => {
                const res = await run(() => disable2fa(code).unwrap(), t("security.twofa.disabled"));
                if (res) {
                  setCode("");
                  dispatch(setCredentials({ ...userInfo, twoFactorEnabled: false }));
                }
              }}
            >
              {t("security.twofa.disable")}
            </Button>
            <Button
              variant="ghost"
              disabled={code.length !== 6}
              onClick={async () => {
                const res = await run(() => regenCodes(code).unwrap());
                if (res) {
                  setCode("");
                  setBackupCodes(res.backupCodes || null);
                }
              }}
            >
              🔑 {t("security.twofa.backupRegen")}
            </Button>
          </div>
        ) : twoFaSetup ? (
          <div className="dl-security__setup">
            <QrCode value={twoFaSetup.uri} size={190} label={t("security.twofa.scan")} />
            <p className="dl-tool__hint">
              {t("security.twofa.manual")} <code>{twoFaSetup.secret}</code>
            </p>
            <div className="dl-tool__row">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder={t("security.twofa.codePh")}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="dl-security__code"
              />
              <Button
                variant="primary"
                disabled={enabling || code.length !== 6}
                onClick={async () => {
                  const res = await run(() => enable2fa(code).unwrap(), t("security.twofa.activated"));
                  if (res) {
                    setTwoFaSetup(null);
                    setCode("");
                    setBackupCodes(res.backupCodes || null);
                    dispatch(setCredentials({ ...userInfo, twoFactorEnabled: true }));
                  }
                }}
              >
                {t("security.twofa.confirm")}
              </Button>
            </div>
          </div>
        ) : (
          <div>
            <Button
              variant="secondary"
              disabled={settingUp}
              onClick={async () => {
                const res = await run(() => setup2fa().unwrap());
                if (res) setTwoFaSetup(res);
              }}
            >
              {t("security.twofa.enable")}
            </Button>
          </div>
        )}
      </section>

      {/* ===== Sessions actives ===== */}
      <section className="dl-security__block">
        <h3>
          <RiComputerLine aria-hidden="true" /> {t("security.sessions.title")}
        </h3>
        <p className="dl-tool__hint">{t("security.sessions.hint")}</p>
        <div className="dl-security__sessions">
          {(sessions || []).map((session) => (
            <div key={session.jti} className="dl-security__session">
              <div>
                <strong>
                  {session.userAgent?.split(")")[0]?.split("(")[1] || session.userAgent || "—"}
                  {session.current && (
                    <span className="dl-pill dl-pill--ok">{t("security.sessions.current")}</span>
                  )}
                </strong>
                <span>
                  {t("security.sessions.lastSeen")}{" "}
                  {new Date(session.lastSeenAt).toLocaleString()}
                </span>
              </div>
              {!session.current && (
                <button
                  type="button"
                  className="dl-pill dl-pill--off"
                  onClick={() => revokeSession(session.jti)}
                >
                  {t("security.sessions.revoke")}
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ===== Export RGPD ===== */}
      <section className="dl-security__block">
        <h3>
          <RiDownloadLine aria-hidden="true" /> {t("security.export.title")}
        </h3>
        <p className="dl-tool__hint">{t("security.export.hint")}</p>
        <div>
          <a className="dl-pill" href="/api/users/profile/export" download>
            ⬇ {t("security.export.button")}
          </a>
        </div>
      </section>

      {/* ===== Suppression de compte ===== */}
      <section className="dl-security__block dl-security__block--danger">
        <h3>
          <RiDeleteBin6Line aria-hidden="true" /> {t("security.delete.title")}
        </h3>
        <p className="dl-tool__hint">{t("security.delete.hint")}</p>
        {!confirmDelete ? (
          <div>
            <Button variant="ghost" onClick={() => setConfirmDelete(true)}>
              {t("security.delete.start")}
            </Button>
          </div>
        ) : (
          <div className="dl-tool__row">
            <input
              type="password"
              placeholder={t("security.delete.passwordPh")}
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
            />
            <Button
              variant="primary"
              disabled={deleting || !deletePassword}
              onClick={async () => {
                if (!window.confirm(t("security.delete.confirm"))) return;
                const res = await run(() => deleteAccount(deletePassword).unwrap());
                if (res) {
                  dispatch(clearCredentials());
                  navigate("/");
                }
              }}
            >
              {t("security.delete.button")}
            </Button>
            <Button variant="ghost" onClick={() => setConfirmDelete(false)}>
              {t("party.host.banCancel")}
            </Button>
          </div>
        )}
      </section>
    </div>
  );
};

export default SecurityPanel;
