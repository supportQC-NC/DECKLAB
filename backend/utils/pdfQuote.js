// backend/utils/pdfQuote.js — devis PDF du DJ (CLAUDE.md §6, DEC-087).
// Même moteur maison que la facture (pdfInvoice) : zéro dépendance.
// Le DJ est l'ÉMETTEUR du devis, le client (établissement) le destinataire.
import {
  Content,
  assemblePdf,
  PAGE_W,
  PAGE_H,
  VIOLET,
  MAGENTA,
  INK,
  MUTED,
  LIGHT,
} from "./pdfInvoice.js";

export const buildQuotePdf = ({
  quoteNumber,
  date,
  validityDays = 30,
  dj, // { name, email, location, legal }
  client, // { name, location }
  event, // { date, place, hours }
  lines, // [{ label, amount }]
  totalHt,
  taxPct = 0,
  taxAmount = 0,
  totalTtc,
  currency = "EUR",
  notes,
  labels,
}) => {
  const c = new Content();
  const L = PAGE_W - 48;
  let y = PAGE_H - 64;
  const fmt = (v) =>
    `${currency === "XPF" ? Math.round(v).toLocaleString("fr-FR") : v.toFixed(2)} ${currency}`;

  // Bandeau : identité du DJ (pas DeckLab — le devis est SON document).
  c.text(dj.name, 48, y, { size: 22, font: "F2", color: INK });
  c.rect(48, y - 14, PAGE_W - 96, 3.5, VIOLET);
  c.rect(48 + (PAGE_W - 96) * 0.55, y - 14, (PAGE_W - 96) * 0.45, 3.5, MAGENTA);

  c.textRight(labels.quote.toUpperCase(), L, y, { size: 16, font: "F2", color: VIOLET });
  c.textRight(quoteNumber, L, y - 20, { size: 11, font: "F2" });
  c.textRight(`${labels.date} : ${date}`, L, y - 34, { size: 9, color: MUTED });
  c.textRight(labels.validity.replace("{days}", String(validityDays)), L, y - 46, {
    size: 8,
    color: MUTED,
  });

  // Blocs émetteur / client.
  y -= 92;
  c.text(dj.name, 48, y, { size: 10, font: "F2" });
  const djLines = [dj.email, dj.location, dj.legal].filter(Boolean);
  djLines.forEach((lineText, i) => c.text(lineText, 48, y - 13 * (i + 1), { size: 9, color: MUTED }));

  c.textRight(labels.quotedTo, L, y, { size: 8, font: "F2", color: MAGENTA });
  c.textRight(client.name, L, y - 14, { size: 10, font: "F2" });
  if (client.location) c.textRight(client.location, L, y - 27, { size: 9, color: MUTED });

  // Prestation.
  y -= 76;
  if (event?.date || event?.place) {
    c.text(
      `${labels.event} : ${[event.date, event.place, event.hours].filter(Boolean).join(" — ")}`,
      48,
      y,
      { size: 9.5, font: "F2" }
    );
    y -= 24;
  }

  // Tableau des lignes.
  c.rect(48, y - 6, PAGE_W - 96, 22, LIGHT);
  c.text(labels.description.toUpperCase(), 58, y, { size: 8, font: "F2", color: VIOLET });
  c.textRight(labels.amount.toUpperCase(), L - 10, y, { size: 8, font: "F2", color: VIOLET });
  y -= 26;

  for (const item of lines) {
    c.text(item.label, 58, y, { size: 10 });
    c.textRight(fmt(item.amount), L - 10, y, { size: 10 });
    c.line(48, y - 8, PAGE_W - 48, y - 8, "0.9 0.88 0.94", 0.6);
    y -= 24;
  }

  // Totaux : HT, taxe éventuelle, TTC mis en avant.
  y -= 6;
  c.textRight(`${labels.totalHt} : ${fmt(totalHt)}`, L - 10, y, { size: 10, font: "F2" });
  y -= 18;
  if (taxPct > 0) {
    c.textRight(`${labels.tax.replace("{pct}", String(taxPct))} : ${fmt(taxAmount)}`, L - 10, y, {
      size: 10,
    });
    y -= 18;
  }
  c.rect(PAGE_W - 48 - 240, y - 10, 240, 30, LIGHT);
  c.text(labels.totalTtc, PAGE_W - 48 - 228, y, { size: 10, font: "F2" });
  c.textRight(fmt(totalTtc), L - 10, y, { size: 13, font: "F2", color: VIOLET });

  // Notes / conditions.
  y -= 44;
  if (notes) {
    c.text(labels.notes, 48, y, { size: 8, font: "F2", color: MAGENTA });
    String(notes)
      .split("\n")
      .slice(0, 5)
      .forEach((lineText, i) =>
        c.text(lineText.slice(0, 110), 48, y - 13 * (i + 1), { size: 8.5, color: MUTED })
      );
  }

  // Pied : mentions.
  c.line(48, 74, PAGE_W - 48, 74, "0.9 0.88 0.94", 0.6);
  c.text(labels.footer, 48, 60, { size: 7.5, color: MUTED });
  c.text(labels.madeWith, 48, 48, { size: 7.5, color: MUTED });

  return assemblePdf(c);
};

export const quoteLabels = (lang) =>
  lang === "en"
    ? {
        quote: "Quote",
        date: "Date",
        validity: "Valid {days} days",
        quotedTo: "QUOTED TO",
        event: "Event",
        description: "Description",
        amount: "Amount",
        totalHt: "Total excl. tax",
        tax: "Tax ({pct} %)",
        totalTtc: "Total",
        notes: "TERMS",
        footer: "Quote issued by the DJ above. Not an invoice. Indicative amounts agreed between the parties.",
        madeWith: "Generated with DeckLab — the international DJ platform",
      }
    : {
        quote: "Devis",
        date: "Date",
        validity: "Valable {days} jours",
        quotedTo: "DEVIS ADRESSÉ À",
        event: "Prestation",
        description: "Description",
        amount: "Montant",
        totalHt: "Total HT",
        tax: "Taxe ({pct} %)",
        totalTtc: "Total TTC",
        notes: "CONDITIONS",
        footer: "Devis émis par le DJ ci-dessus. Ceci n'est pas une facture. Montants indicatifs convenus entre les parties.",
        madeWith: "Généré avec DeckLab — plateforme internationale pour DJs",
      };
