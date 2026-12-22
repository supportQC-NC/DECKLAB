// Gabarits d'e-mails FR/EN (vérification d'adresse, réinitialisation).
// La langue vient des préférences utilisateur (fr par défaut — DEC-014).

const LAYOUT = (content) => `
  <div style="background:#06040B;padding:32px 16px;font-family:Arial,Helvetica,sans-serif">
    <div style="max-width:520px;margin:0 auto;background:#0D0917;border:1px solid #3a2a5c;border-radius:14px;padding:32px">
      <div style="font-size:22px;font-weight:bold;letter-spacing:1px;color:#F4EFFB;margin-bottom:24px">
        DECK<span style="color:#A24BFF">LAB</span>
      </div>
      ${content}
      <p style="color:#8d84a8;font-size:12px;margin-top:28px">
        DeckLab — plateforme internationale pour DJs.
      </p>
    </div>
  </div>`;

const BUTTON = (url, label) => `
  <a href="${url}" style="display:inline-block;background:#8B2FF5;color:#ffffff;
     font-weight:bold;text-decoration:none;padding:13px 26px;border-radius:10px;
     margin:18px 0">${label}</a>`;

const TEXTS = {
  verify: {
    fr: {
      subject: "DeckLab — Vérifiez votre adresse e-mail",
      body: (name, url) => `
        <p style="color:#CAC2E0">Bonjour ${name},</p>
        <p style="color:#CAC2E0">Bienvenue sur DeckLab ! Confirmez votre adresse
        e-mail pour activer votre compte (lien valable 24&nbsp;heures) :</p>
        ${BUTTON(url, "Vérifier mon adresse")}
        <p style="color:#8d84a8;font-size:13px">Si le bouton ne fonctionne pas,
        copiez ce lien : ${url}</p>
        <p style="color:#8d84a8;font-size:13px">Vous n'êtes pas à l'origine de
        cette inscription ? Ignorez simplement cet e-mail.</p>`,
    },
    en: {
      subject: "DeckLab — Verify your email address",
      body: (name, url) => `
        <p style="color:#CAC2E0">Hi ${name},</p>
        <p style="color:#CAC2E0">Welcome to DeckLab! Confirm your email address
        to activate your account (link valid for 24&nbsp;hours):</p>
        ${BUTTON(url, "Verify my email")}
        <p style="color:#8d84a8;font-size:13px">If the button doesn't work,
        copy this link: ${url}</p>
        <p style="color:#8d84a8;font-size:13px">Didn't sign up? Just ignore
        this email.</p>`,
    },
  },
  reset: {
    fr: {
      subject: "DeckLab — Réinitialisation de votre mot de passe",
      body: (name, url) => `
        <p style="color:#CAC2E0">Bonjour ${name},</p>
        <p style="color:#CAC2E0">Vous avez demandé la réinitialisation de votre
        mot de passe (lien valable 1&nbsp;heure) :</p>
        ${BUTTON(url, "Choisir un nouveau mot de passe")}
        <p style="color:#8d84a8;font-size:13px">Si le bouton ne fonctionne pas,
        copiez ce lien : ${url}</p>
        <p style="color:#8d84a8;font-size:13px">Vous n'êtes pas à l'origine de
        cette demande ? Ignorez cet e-mail, votre mot de passe reste inchangé.</p>`,
    },
    en: {
      subject: "DeckLab — Reset your password",
      body: (name, url) => `
        <p style="color:#CAC2E0">Hi ${name},</p>
        <p style="color:#CAC2E0">You asked to reset your password (link valid
        for 1&nbsp;hour):</p>
        ${BUTTON(url, "Choose a new password")}
        <p style="color:#8d84a8;font-size:13px">If the button doesn't work,
        copy this link: ${url}</p>
        <p style="color:#8d84a8;font-size:13px">Didn't request this? Ignore
        this email — your password stays unchanged.</p>`,
    },
  },
};

export const buildEmail = (type, lang, { name, url }) => {
  const t = TEXTS[type][lang === "en" ? "en" : "fr"];
  return { subject: t.subject, html: LAYOUT(t.body(name, url)) };
};
