// backend/utils/pdfOneSheet.js — plaquette de booking PDF (one-sheet A4)
// générée MAISON (DEC-081, itération 3), même mécanique octet par octet que
// pdfInvoice.js : zéro dépendance, Helvetica intégrée, encodage WinAnsi.
//
// Mise en page : wordmark DECKLAB + nom d'artiste en très grand, barre néon,
// bio (repliée), colonnes infos (styles, base, expérience, tarif, dispo),
// liens d'écoute + réseaux + EPK, pied de page.

const PAGE_W = 595.28; // A4 portrait (points)
const PAGE_H = 841.89;

const winAnsi = (value) => {
  let out = "";
  for (const ch of String(value ?? "")) {
    const code = ch.codePointAt(0);
    if (ch === "(" || ch === ")" || ch === "\\") out += `\\${ch}`;
    else if (ch === "€") out += "\\200";
    else if (ch === "—") out += "\\227";
    else if (ch === "–") out += "\\226";
    else if (ch === "’") out += "'";
    else if (ch === "…") out += "...";
    else if (ch === " " || ch === " ") out += " ";
    else if (ch === "œ") out += "oe";
    else if (code <= 0xff) out += ch;
    else out += "?";
  }
  return out;
};

class Content {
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

  toString() {
    return this.ops.join("\n");
  }
}

const VIOLET = "0.545 0.184 0.961";
const MAGENTA = "0.91 0.475 0.976";
const INK = "0.09 0.07 0.14";
const MUTED = "0.42 0.4 0.5";
const LIGHT = "0.965 0.955 0.985";

// Coupe un texte en lignes de ~maxChars (approximation Helvetica suffisante).
const wrap = (text, maxChars, maxLines) => {
  const words = String(text || "").replace(/\s+/g, " ").trim().split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    if ((line + " " + word).trim().length > maxChars) {
      lines.push(line.trim());
      line = word;
      if (lines.length >= maxLines) break;
    } else {
      line = `${line} ${word}`;
    }
  }
  if (line.trim() && lines.length < maxLines) lines.push(line.trim());
  if (lines.length === maxLines && words.join(" ").length > lines.join(" ").length) {
    lines[maxLines - 1] = `${lines[maxLines - 1].slice(0, maxChars - 1)}…`;
  }
  return lines;
};

// Construit le Buffer PDF de la plaquette d'un DJ.
export const buildOneSheetPdf = ({ user, epkUrl, labels }) => {
  const p = user.profile || {};
  const socials = p.socials || {};
  const artistName = p.artistName || user.name;
  const c = new Content();
  let y = PAGE_H - 60;

  // En-tête : wordmark discret + barre néon.
  c.text("DECK", 48, y, { size: 12, font: "F2", color: INK });
  c.text("LAB", 48 + 34, y, { size: 12, font: "F2", color: VIOLET });
  c.text(labels.kicker, PAGE_W - 48 - labels.kicker.length * 4, y, { size: 8, color: MUTED });
  y -= 36;

  // Nom d'artiste en très grand.
  c.text(artistName.toUpperCase().slice(0, 24), 48, y, { size: 32, font: "F2", color: INK });
  y -= 16;
  c.rect(48, y, PAGE_W - 96, 3.5, VIOLET);
  c.rect(48 + (PAGE_W - 96) * 0.55, y, (PAGE_W - 96) * 0.45, 3.5, MAGENTA);
  y -= 22;

  // Ligne d'identité : styles + base + expérience.
  const identity = [
    p.musicStyles?.length ? p.musicStyles.slice(0, 4).join(" / ") : null,
    [p.city, p.country].filter(Boolean).join(", ") || null,
    p.experienceYears ? `${p.experienceYears} ${labels.years}` : null,
  ]
    .filter(Boolean)
    .join("   ·   ");
  c.text(identity, 48, y, { size: 11, font: "F2", color: VIOLET });
  y -= 30;

  // Bio (jusqu'à 9 lignes).
  wrap(p.bio || labels.noBio, 92, 9).forEach((lineText) => {
    c.text(lineText, 48, y, { size: 10, color: INK });
    y -= 14;
  });
  y -= 14;

  // Bloc infos booking (fond clair, 2 colonnes).
  const blockTop = y;
  c.rect(48, y - 96, PAGE_W - 96, 110, LIGHT);
  y -= 6;
  const left = 60;
  const right = PAGE_W / 2 + 10;
  const info = (x, yy, label, value) => {
    c.text(label.toUpperCase(), x, yy, { size: 7.5, font: "F2", color: MAGENTA });
    wrap(value || "—", 44, 2).forEach((lineText, i) => {
      c.text(lineText, x, yy - 12 - i * 11, { size: 9.5 });
    });
  };
  info(left, y, labels.rate, p.rateIndicative || labels.onRequest);
  info(right, y, labels.availability, p.availability || labels.onRequest);
  y -= 44;
  info(left, y, labels.gear, p.gear || "—");
  info(right, y, labels.travel, p.willTravel ? labels.travelYes : labels.travelLocal);
  y = blockTop - 116;

  // Références (si fournies).
  if (p.references) {
    c.text(labels.references.toUpperCase(), 48, y, { size: 8, font: "F2", color: VIOLET });
    y -= 13;
    wrap(p.references, 92, 3).forEach((lineText) => {
      c.text(lineText, 48, y, { size: 9.5, color: INK });
      y -= 13;
    });
    y -= 10;
  }

  // Écoute & liens.
  c.text(labels.listen.toUpperCase(), 48, y, { size: 8, font: "F2", color: VIOLET });
  y -= 14;
  const links = [
    ...(p.demoMixes || []).slice(0, 3).map((url) => ["MIX", url]),
    socials.soundcloud ? ["SOUNDCLOUD", socials.soundcloud] : null,
    socials.youtube ? ["YOUTUBE", socials.youtube] : null,
    socials.instagram ? ["INSTAGRAM", socials.instagram] : null,
    socials.website ? ["WEB", socials.website] : null,
  ].filter(Boolean);
  links.slice(0, 6).forEach(([label, url]) => {
    c.text(label, 48, y, { size: 7.5, font: "F2", color: MUTED });
    c.text(String(url).slice(0, 86), 120, y, { size: 9 });
    y -= 13;
  });
  y -= 10;

  // EPK mis en avant.
  c.rect(48, y - 10, PAGE_W - 96, 26, LIGHT);
  c.text(labels.epk, 58, y - 2, { size: 9, font: "F2" });
  c.text(epkUrl, 58 + labels.epk.length * 5.5 + 10, y - 2, { size: 9, color: VIOLET });

  // Pied.
  c.line(48, 64, PAGE_W - 48, 64, "0.9 0.88 0.94", 0.6);
  c.text(labels.footer, 48, 50, { size: 7.5, color: MUTED });

  // ===== Assemblage PDF (identique à pdfInvoice) =====
  const stream = c.toString();
  const objects = [];
  objects.push("<< /Type /Catalog /Pages 2 0 R >>");
  objects.push("<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  objects.push(
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 4 0 R >>`
  );
  objects.push(`<< /Length ${Buffer.byteLength(stream, "latin1")} >>\nstream\n${stream}\nendstream`);
  objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");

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

// Libellés FR/EN de la plaquette.
export const oneSheetLabels = (lang) =>
  lang === "en"
    ? {
        kicker: "DJ BOOKING ONE-SHEET",
        years: "years of experience",
        noBio: "Biography available on the online press kit.",
        rate: "Indicative fee",
        availability: "Availability",
        gear: "Gear mastered",
        travel: "Mobility",
        travelYes: "Available for international bookings",
        travelLocal: "Local / regional bookings",
        onRequest: "On request",
        references: "References",
        listen: "Listen & follow",
        epk: "Full press kit (EPK):",
        footer: "One-sheet generated by DeckLab Promo Studio — decklab.nc",
      }
    : {
        kicker: "PLAQUETTE DE BOOKING DJ",
        years: "ans d'expérience",
        noBio: "Biographie disponible sur le press kit en ligne.",
        rate: "Tarif indicatif",
        availability: "Disponibilités",
        gear: "Matériel maîtrisé",
        travel: "Mobilité",
        travelYes: "Disponible pour les dates internationales",
        travelLocal: "Dates locales / régionales",
        onRequest: "Sur demande",
        references: "Références",
        listen: "Écouter & suivre",
        epk: "Press kit complet (EPK) :",
        footer: "Plaquette générée par DeckLab Promo Studio — decklab.nc",
      };
