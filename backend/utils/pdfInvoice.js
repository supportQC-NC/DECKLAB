// backend/utils/pdfInvoice.js — facture PDF générée MAISON (IDEA-054 v2,
// demande propriétaire : pièce jointe, pas de lien). Aucune dépendance :
// le fichier PDF est écrit octet par octet (objets, page A4, flux de texte,
// polices Helvetica intégrées aux lecteurs, encodage WinAnsi pour les
// accents et le symbole €).
//
// Mise en page : wordmark DECKLAB violet, bandeau néon, blocs vendeur /
// client, tableau des lignes, total mis en avant, pied légal.

export const PAGE_W = 595.28; // A4 portrait (points)
export const PAGE_H = 841.89;

// Texte → WinAnsi (latin-1 + € en 0x80), parenthèses/backslash échappés.
const winAnsi = (value) => {
  let out = "";
  for (const ch of String(value ?? "")) {
    const code = ch.codePointAt(0);
    if (ch === "(" || ch === ")" || ch === "\\") out += `\\${ch}`;
    else if (ch === "€") out += "\\200";
    else if (ch === "—") out += "\\227"; // tiret cadratin (WinAnsi)
    else if (ch === "–") out += "\\226"; // tiret demi-cadratin
    else if (ch === "’") out += "'";
    else if (ch === "…") out += "...";
    else if (ch === " " || ch === " ") out += " "; // espaces fines (format fr-FR)
    else if (ch === "œ") out += "oe";
    else if (code <= 0xff) out += ch;
    else out += "?"; // hors WinAnsi : remplacé (assumé)
  }
  return out;
};

// Petit constructeur de flux de contenu (partagé avec pdfQuote — DEC-087).
export class Content {
  constructor() {
    this.ops = [];
  }

  rect(x, y, w, h, color) {
    this.ops.push(`${color} rg`, `${x} ${y} ${w} ${h} re f`);
    return this;
  }

  line(x1, y1, x2, y2, color, width = 0.8) {
    this.ops.push(`${color} RG`, `${width} w`, `${x1} ${y1} m ${x2} ${y2} l S`);
    return this;
  }

  text(str, x, y, { size = 10, font = "F1", color = "0.07 0.05 0.12" } = {}) {
    this.ops.push("BT", `${color} rg`, `/${font} ${size} Tf`, `${x} ${y} Td`, `(${winAnsi(str)}) Tj`, "ET");
    return this;
  }

  textRight(str, rightX, y, opts = {}) {
    // Largeur approchée Helvetica : 0.5 × taille par caractère (suffisant ici).
    const size = opts.size || 10;
    const width = String(str ?? "").length * size * 0.5;
    return this.text(str, rightX - width, y, opts);
  }

  toString() {
    return this.ops.join("\n");
  }
}

export const VIOLET = "0.545 0.184 0.961"; // #8B2FF5
export const MAGENTA = "0.91 0.475 0.976"; // #E879F9
export const INK = "0.09 0.07 0.14";
export const MUTED = "0.42 0.4 0.5";
export const LIGHT = "0.965 0.955 0.985";

// Assemble un flux de contenu en fichier PDF A4 complet (objets + xref).
export const assemblePdf = (content) => {
  const stream = content.toString();
  const objects = [];
  objects.push("<< /Type /Catalog /Pages 2 0 R >>"); // 1
  objects.push("<< /Type /Pages /Kids [3 0 R] /Count 1 >>"); // 2
  objects.push(
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 4 0 R >>`
  ); // 3
  objects.push(`<< /Length ${Buffer.byteLength(stream, "latin1")} >>\nstream\n${stream}\nendstream`); // 4
  objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"); // 5
  objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>"); // 6

  let body = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((obj, i) => {
    offsets.push(Buffer.byteLength(body, "latin1"));
    body += `${i + 1} 0 obj\n${obj}\nendobj\n`;
  });
  const xrefPos = Buffer.byteLength(body, "latin1");
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i += 1) {
    body += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  body += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;

  return Buffer.from(body, "latin1");
};

// Construit le Buffer PDF d'une facture.
export const buildInvoicePdf = ({
  invoiceNumber,
  date,
  reference,
  seller,
  buyer, // { name, email, location }
  line, // libellé principal
  baseEur, // montant avant remises
  prorationEur = 0,
  discountEur = 0,
  discountLabel = "",
  totalEur,
  amountXpf,
  sandbox = false,
  footer,
  labels, // libellés traduits { invoice, billedTo, description, amount, total, paid, reference, date }
}) => {
  const c = new Content();
  const L = PAGE_W - 48; // marge droite
  let y = PAGE_H - 64;

  // Bandeau haut : wordmark + barre néon.
  c.text("DECK", 48, y, { size: 26, font: "F2", color: INK });
  c.text("LAB", 48 + 75, y, { size: 26, font: "F2", color: VIOLET });
  c.rect(48, y - 14, PAGE_W - 96, 3.5, VIOLET);
  c.rect(48 + (PAGE_W - 96) * 0.55, y - 14, (PAGE_W - 96) * 0.45, 3.5, MAGENTA);

  // Titre + numéro à droite.
  c.textRight(labels.invoice.toUpperCase(), L, y, { size: 16, font: "F2", color: VIOLET });
  c.textRight(invoiceNumber || "", L, y - 20, { size: 11, font: "F2" });
  c.textRight(`${labels.date} : ${date}`, L, y - 34, { size: 9, color: MUTED });
  c.textRight(`${labels.reference} : ${reference}`, L, y - 46, { size: 8, color: MUTED });

  if (sandbox) {
    c.text("MODE TEST (SANDBOX) — DOCUMENT SANS VALEUR COMPTABLE", 48, y - 34, {
      size: 8,
      font: "F2",
      color: "0.85 0.3 0.45",
    });
  }

  // Blocs vendeur / client.
  y -= 92;
  c.text(seller.split("\n")[0] || "DeckLab", 48, y, { size: 10, font: "F2" });
  const sellerLines = seller.split("\n").slice(1, 4);
  sellerLines.forEach((lineText, i) => c.text(lineText, 48, y - 13 * (i + 1), { size: 9, color: MUTED }));

  c.textRight(labels.billedTo, L, y, { size: 8, font: "F2", color: MAGENTA });
  c.textRight(buyer.name, L, y - 14, { size: 10, font: "F2" });
  c.textRight(buyer.email, L, y - 27, { size: 9, color: MUTED });
  if (buyer.location) c.textRight(buyer.location, L, y - 40, { size: 9, color: MUTED });

  // Tableau.
  y -= 86;
  c.rect(48, y - 6, PAGE_W - 96, 22, LIGHT);
  c.text(labels.description.toUpperCase(), 58, y, { size: 8, font: "F2", color: VIOLET });
  c.textRight(labels.amount.toUpperCase(), L - 10, y, { size: 8, font: "F2", color: VIOLET });
  y -= 26;

  const row = (label, amount, opts = {}) => {
    c.text(label, 58, y, { size: 10, ...opts });
    c.textRight(amount, L - 10, y, { size: 10, ...opts });
    c.line(48, y - 8, PAGE_W - 48, y - 8, "0.9 0.88 0.94", 0.6);
    y -= 24;
  };

  row(line, `${baseEur.toFixed(2)} €`);
  if (prorationEur > 0) row(labels.proration, `-${prorationEur.toFixed(2)} €`, { color: MUTED });
  if (discountEur > 0) row(discountLabel, `-${discountEur.toFixed(2)} €`, { color: MUTED });

  // Total.
  y -= 6;
  c.rect(PAGE_W - 48 - 220, y - 10, 220, 30, LIGHT);
  c.text(labels.total, PAGE_W - 48 - 208, y, { size: 10, font: "F2" });
  c.textRight(`${totalEur.toFixed(2)} €`, L - 10, y, { size: 12, font: "F2", color: VIOLET });
  y -= 18;
  c.textRight(`(${Number(amountXpf).toLocaleString("fr-FR")} XPF)`, L - 10, y, { size: 8, color: MUTED });

  // Statut payé.
  y -= 30;
  c.text(labels.paid, 48, y, { size: 11, font: "F2", color: "0.18 0.65 0.45" });

  // Pied légal.
  c.line(48, 74, PAGE_W - 48, 74, "0.9 0.88 0.94", 0.6);
  c.text(footer, 48, 60, { size: 7.5, color: MUTED });
  c.text("decklab — plateforme internationale pour DJs", 48, 48, { size: 7.5, color: MUTED });

  return assemblePdf(c);
};

// Libellés FR/EN de la facture PDF.
export const invoiceLabels = (lang) =>
  lang === "en"
    ? {
        invoice: "Invoice",
        date: "Date",
        reference: "Reference",
        billedTo: "BILLED TO",
        description: "Description",
        amount: "Amount",
        proration: "Proration credit - remaining time from previous plan",
        total: "Total",
        paid: "PAID - thank you!",
      }
    : {
        invoice: "Facture",
        date: "Date",
        reference: "Référence",
        billedTo: "FACTURÉ À",
        description: "Description",
        amount: "Montant",
        proration: "Remise prorata - temps restant de l'offre précédente",
        total: "Total TTC",
        paid: "PAYÉE - merci !",
      };
