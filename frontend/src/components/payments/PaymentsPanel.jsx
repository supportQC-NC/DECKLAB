// components/payments/PaymentsPanel.jsx — historique de paiements et accès
// aux factures (IDEA-023), affiché dans l'onglet Compte du profil.
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { RiBillLine } from "react-icons/ri";
import { useGetMyPaymentsQuery } from "../../slices/paymentsApiSlice";

const STATUS_PILL = {
  captured: "dl-pill--ok",
  pending: "dl-pill--warn",
  refunded: "dl-pill--violet",
};

const PaymentsPanel = () => {
  const { t } = useTranslation();
  const { data } = useGetMyPaymentsQuery();
  const payments = data?.payments || [];

  if (payments.length === 0) return null;

  return (
    <section className="dl-admin-page" style={{ padding: 0 }}>
      <h2 className="dl-stems__jobs-title">
        <RiBillLine aria-hidden="true" /> {t("invoice.myPayments")}
      </h2>
      <div className="dl-admin-page__table-wrap">
        <table>
          <thead>
            <tr>
              <th>{t("invoice.date")}</th>
              <th>{t("invoice.description")}</th>
              <th>{t("invoice.amount")}</th>
              <th>{t("admin.users.status")}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {payments.map((payment) => (
              <tr key={payment.reference}>
                <td>{new Date(payment.createdAt).toLocaleDateString()}</td>
                <td>
                  {payment.type === "credits"
                    ? t("invoice.creditsLine", { count: payment.credits })
                    : payment.plan}
                </td>
                <td>{payment.priceEur?.toFixed(2)} €</td>
                <td>
                  <span className={`dl-pill ${STATUS_PILL[payment.status] || "dl-pill--off"}`}>
                    {payment.status}
                  </span>
                </td>
                <td>
                  {payment.status === "captured" && (
                    <Link to={`/invoice/${payment.reference}`} className="dl-pill">
                      {t("invoice.view")}
                    </Link>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default PaymentsPanel;
