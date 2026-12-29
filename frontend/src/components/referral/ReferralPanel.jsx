// components/referral/ReferralPanel.jsx — parrainage (IDEA-048) : mon code,
// mon lien à partager, filleuls et gains. La récompense part au premier
// abonnement payé du filleul (règle serveur).
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { RiGiftLine, RiFileCopyLine } from "react-icons/ri";
import { apiSlice } from "../../slices/apiSlice";
import "./Referral.scss";

const referralApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getMyReferral: builder.query({
      query: () => "/api/users/profile/referral",
      providesTags: ["User"],
    }),
  }),
  overrideExisting: false,
});
const { useGetMyReferralQuery } = referralApi;

const ReferralPanel = () => {
  const { t } = useTranslation();
  const { data } = useGetMyReferralQuery();
  const [copied, setCopied] = useState(false);
  if (!data) return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(data.link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* presse-papiers indisponible */
    }
  };

  return (
    <section className="dl-referral">
      <h2>
        <RiGiftLine aria-hidden="true" /> {t("referral.title")}
      </h2>
      <p className="dl-tool__hint">
        {t("referral.hint", { months: data.months, percent: data.percentOff })}
      </p>

      <div className="dl-referral__row">
        <code className="dl-referral__code">{data.code}</code>
        <button type="button" className="dl-pill dl-pill--violet" onClick={copy}>
          <RiFileCopyLine aria-hidden="true" /> {copied ? t("referral.copied") : t("referral.copy")}
        </button>
      </div>
      <p className="dl-referral__link">{data.link}</p>

      <div className="dl-referral__stats">
        <span>{t("referral.referred", { count: data.referred })}</span>
        <span>{t("referral.rewarded", { count: data.rewarded })}</span>
        {data.creditDays > 0 && (
          <span className="dl-pill dl-pill--ok">
            {t("referral.creditDays", { count: data.creditDays })}
          </span>
        )}
      </div>
    </section>
  );
};

export default ReferralPanel;
