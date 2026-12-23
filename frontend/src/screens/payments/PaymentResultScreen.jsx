// screens/payments/PaymentResultScreen.jsx — retour de paiement MobuPay
// (DEC-027). Interroge le statut jusqu'à confirmation par le webhook.
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { useGetPaymentStatusQuery } from "../../slices/paymentsApiSlice";
import "../auth/AuthForm.scss";

const PaymentResultScreen = () => {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const reference = params.get("ref");

  const { data, isLoading } = useGetPaymentStatusQuery(reference, {
    skip: !reference,
    pollingInterval: 4000, // le webhook peut arriver avec un léger délai
  });

  const status = data?.status || "pending";
  const done = ["captured", "failed", "expired", "cancelled"].includes(status);

  return (
    <div className="dl-auth">
      <div className="dl-auth__card">
        <h1 className="dl-auth__title">{t("payment.title")}</h1>

        {!reference && <p className="dl-admin-page__error">{t("payment.noRef")}</p>}
        {isLoading && <WaveLoader />}

        {data && (
          <>
            <p className="dl-auth__desc">
              {t(`plans.names.${data.plan}`, data.plan)} — {data.priceEur} € ({data.amountXpf} XPF)
              {data.sandbox && <> · <strong>{t("payment.sandbox")}</strong></>}
            </p>

            {status === "captured" ? (
              <p className="dl-auth__success">{t("payment.success")}</p>
            ) : done ? (
              <p className="dl-admin-page__error">{t(`payment.status.${status}`)}</p>
            ) : (
              <p className="dl-auth__desc">⏳ {t("payment.waiting")}</p>
            )}

            {data.subscription?.status === "active" && (
              <p className="dl-auth__success">
                {t("payment.activeUntil", {
                  date: new Date(data.subscription.until).toLocaleDateString("fr-FR"),
                })}
              </p>
            )}
          </>
        )}

        <div className="dl-auth__links">
          <Link to="/profile">{t("auth.header.profile")}</Link>
          <Link to="/pricing">{t("nav.pricing")}</Link>
        </div>
      </div>
    </div>
  );
};

export default PaymentResultScreen;
