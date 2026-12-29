// screens/payments/InvoiceScreen.jsx — facture imprimable (IDEA-023).
// Fond clair + CSS d'impression : « Imprimer / PDF » produit le document
// officiel via la boîte de dialogue du navigateur (aucune dépendance).
import { useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useGetInvoiceQuery } from "../../slices/paymentsApiSlice";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import Button from "../../components/common/Button/Button";
import "./Invoice.scss";

const InvoiceScreen = () => {
  const { t } = useTranslation();
  const { reference } = useParams();
  const { data: invoice, isLoading, error } = useGetInvoiceQuery(reference);

  if (isLoading) return <div className="dl-invoice-page container"><WaveLoader /></div>;
  if (error || !invoice) {
    return (
      <div className="dl-invoice-page container">
        <p className="dl-admin-page__error">
          {error?.data?.message || t("invoice.notFound")}
        </p>
        <Link to="/profile">← {t("booking.back")}</Link>
      </div>
    );
  }

  const total = invoice.priceEur;

  return (
    <div className="dl-invoice-page container">
      <div className="dl-invoice-page__actions dl-no-print">
        <Button variant="primary" href={`/api/payments/invoice/${reference}/pdf`}>
          📄 {t("invoice.downloadPdf")}
        </Button>
        <Button variant="secondary" onClick={() => window.print()}>
          🖨 {t("invoice.print")}
        </Button>
        <Link to="/profile" className="dl-pill">← {t("booking.back")}</Link>
      </div>

      <article className="dl-invoice">
        {invoice.sandbox && (
          <p className="dl-invoice__sandbox">{t("invoice.sandbox")}</p>
        )}
        <header className="dl-invoice__head">
          <div>
            <strong className="dl-invoice__brand">
              DECK<span>LAB</span>
            </strong>
            <p className="dl-invoice__seller">{invoice.seller}</p>
          </div>
          <div className="dl-invoice__meta">
            <h1>{t("invoice.title")}</h1>
            <p>
              <strong>{invoice.invoiceNumber}</strong>
            </p>
            <p>{new Date(invoice.date).toLocaleDateString()}</p>
            <p className="dl-invoice__ref">{t("invoice.reference")} : {invoice.reference}</p>
          </div>
        </header>

        <section className="dl-invoice__buyer">
          <h2>{t("invoice.billedTo")}</h2>
          <p>
            <strong>{invoice.buyer.name}</strong>
            <br />
            {invoice.buyer.email}
            {invoice.buyer.location && (
              <>
                <br />
                {invoice.buyer.location}
              </>
            )}
          </p>
        </section>

        <table className="dl-invoice__table">
          <thead>
            <tr>
              <th>{t("invoice.description")}</th>
              <th>{t("invoice.amount")}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{invoice.line}</td>
              <td>
                {(invoice.priceEur + invoice.discountEur + (invoice.prorationEur || 0)).toFixed(2)} €
              </td>
            </tr>
            {invoice.prorationEur > 0 && (
              <tr>
                <td>{t("invoice.proration")}</td>
                <td>-{invoice.prorationEur.toFixed(2)} €</td>
              </tr>
            )}
            {invoice.discountEur > 0 && (
              <tr>
                <td>
                  {invoice.referralDiscount
                    ? t("invoice.referralDiscount")
                    : `${t("invoice.discount")} (${invoice.promoCode})`}
                </td>
                <td>-{invoice.discountEur.toFixed(2)} €</td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr>
              <td>{t("invoice.total")}</td>
              <td>
                {total.toFixed(2)} € <span>({invoice.amountXpf.toLocaleString()} XPF)</span>
              </td>
            </tr>
          </tfoot>
        </table>

        <p className="dl-invoice__status">
          {invoice.status === "refunded" ? t("invoice.refunded") : t("invoice.paid")}
        </p>
        <p className="dl-invoice__foot">{t("invoice.footer")}</p>
      </article>
    </div>
  );
};

export default InvoiceScreen;
