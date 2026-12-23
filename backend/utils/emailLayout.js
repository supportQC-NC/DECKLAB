// backend/utils/emailLayout.js — gabarit e-mail PRO DeckLab (charte Néon
// Club : fond #06040B, carte #0D0917, violet #8B2FF5, magenta #E879F9).
// Tableaux HTML + styles inline uniquement (compatibilité clients mail).
// Utilisé par TOUS les e-mails automatiques ET les campagnes newsletter.

export const emailButton = (url, label) => `
  <table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px auto;">
    <tr><td align="center" bgcolor="#8B2FF5" style="border-radius:12px;">
      <a href="${url}" style="display:inline-block;padding:14px 34px;font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:bold;color:#ffffff;text-decoration:none;border-radius:12px;">${label}</a>
    </td></tr>
  </table>`;

// Barre « waveform » décorative (dégradé violet, sans image).
const WAVE_BAR = `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td height="4" width="34%" bgcolor="#8B2FF5" style="font-size:0;line-height:0;">&nbsp;</td>
      <td height="4" width="33%" bgcolor="#A24BFF" style="font-size:0;line-height:0;">&nbsp;</td>
      <td height="4" width="33%" bgcolor="#E879F9" style="font-size:0;line-height:0;">&nbsp;</td>
    </tr>
  </table>`;

const BASELINE = {
  fr: "DeckLab — la plateforme internationale des DJs et des lieux qui les font jouer.",
  en: "DeckLab — the international platform for DJs and the venues that book them.",
};

// Enveloppe complète : header logo + barre néon, carte de contenu, footer.
// `footerExtra` reçoit par ex. le lien de désinscription (newsletter).
export const emailShell = (content, { lang = "fr", footerExtra = "" } = {}) => `<!doctype html>
<html lang="${lang === "en" ? "en" : "fr"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#06040B;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#06040B" style="background:#06040B;">
  <tr><td align="center" style="padding:28px 12px;">
    <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

      <!-- En-tête : wordmark -->
      <tr><td align="center" style="padding:0 8px 16px;font-family:Arial,Helvetica,sans-serif;">
        <span style="font-size:26px;font-weight:bold;letter-spacing:4px;color:#F4EFFB;">DECK<span style="color:#A24BFF;">LAB</span></span>
      </td></tr>

      <!-- Barre néon -->
      <tr><td style="padding:0 8px;">${WAVE_BAR}</td></tr>

      <!-- Carte de contenu -->
      <tr><td style="padding:16px 8px 0;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#0D0917" style="background:#0D0917;border:1px solid #3a2a5c;border-radius:16px;">
          <tr><td style="padding:30px 28px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.7;color:#CAC2E0;">
            ${content}
          </td></tr>
        </table>
      </td></tr>

      <!-- Pied de page -->
      <tr><td align="center" style="padding:20px 10px 6px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:#8d84a8;">
        ${BASELINE[lang === "en" ? "en" : "fr"]}
      </td></tr>
      ${footerExtra ? `<tr><td align="center" style="padding:0 10px 8px;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.6;color:#6f6590;">${footerExtra}</td></tr>` : ""}

    </table>
  </td></tr>
</table>
</body></html>`;
