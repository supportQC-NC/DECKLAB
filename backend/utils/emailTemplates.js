// Gabarits d'e-mails FR/EN (vérification d'adresse, réinitialisation,
// alertes, relances…). La langue vient des préférences utilisateur (fr par
// défaut — DEC-014). Le gabarit visuel pro (charte Néon Club) est partagé
// avec la newsletter : utils/emailLayout.js.
import { emailShell, emailButton } from "./emailLayout.js";

const BUTTON = (url, label) => emailButton(url, label);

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
  // Alerte de connexion depuis un nouvel appareil (IDEA-028).
  loginAlert: {
    fr: {
      subject: "DeckLab — Nouvelle connexion à votre compte",
      body: (name, url, extra = {}) => `
        <p style="color:#CAC2E0">Bonjour ${name},</p>
        <p style="color:#CAC2E0">Une connexion à votre compte DeckLab vient
        d'avoir lieu depuis un appareil inhabituel :</p>
        <p style="color:#F4EFFB;font-size:13px;background:#171129;border-radius:8px;padding:12px">
          ${extra.date || ""}<br/>${extra.userAgent || ""}</p>
        <p style="color:#CAC2E0">C'était vous ? Tout va bien, ignorez cet e-mail.</p>
        <p style="color:#CAC2E0">Ce n'était pas vous ? Changez votre mot de passe
        immédiatement et déconnectez les sessions inconnues :</p>
        ${BUTTON(url, "Sécuriser mon compte")}`,
    },
    en: {
      subject: "DeckLab — New sign-in to your account",
      body: (name, url, extra = {}) => `
        <p style="color:#CAC2E0">Hi ${name},</p>
        <p style="color:#CAC2E0">Your DeckLab account was just signed in to
        from an unusual device:</p>
        <p style="color:#F4EFFB;font-size:13px;background:#171129;border-radius:8px;padding:12px">
          ${extra.date || ""}<br/>${extra.userAgent || ""}</p>
        <p style="color:#CAC2E0">Was it you? All good — ignore this email.</p>
        <p style="color:#CAC2E0">Wasn't you? Change your password now and
        sign out unknown sessions:</p>
        ${BUTTON(url, "Secure my account")}`,
    },
  },
  // Relance avant échéance d'abonnement (IDEA-023) — extra: { days, plan }.
  renewal: {
    fr: {
      subject: "DeckLab — Votre abonnement expire bientôt",
      body: (name, url, extra = {}) => `
        <p style="color:#CAC2E0">Bonjour ${name},</p>
        <p style="color:#CAC2E0">Votre abonnement <strong style="color:#F4EFFB">${extra.plan || ""}</strong>
        expire dans <strong style="color:#F4EFFB">${extra.days} jour${extra.days > 1 ? "s" : ""}</strong>.
        Renouvelez-le pour conserver vos formations, crédits IA et avantages :</p>
        ${BUTTON(url, "Renouveler mon abonnement")}
        <p style="color:#8d84a8;font-size:13px">Sans renouvellement, votre compte
        repassera automatiquement en offre gratuite — vos données restent conservées.</p>`,
    },
    en: {
      subject: "DeckLab — Your subscription expires soon",
      body: (name, url, extra = {}) => `
        <p style="color:#CAC2E0">Hi ${name},</p>
        <p style="color:#CAC2E0">Your <strong style="color:#F4EFFB">${extra.plan || ""}</strong>
        subscription expires in <strong style="color:#F4EFFB">${extra.days} day${extra.days > 1 ? "s" : ""}</strong>.
        Renew to keep your courses, AI credits and perks:</p>
        ${BUTTON(url, "Renew my subscription")}
        <p style="color:#8d84a8;font-size:13px">Without renewal your account
        automatically returns to the free plan — your data is kept.</p>`,
    },
  },
  // Reçu de paiement (IDEA-054) — extra: { plan, amountXpf, priceEur, invoiceNumber, billing }.
  receipt: {
    fr: {
      subject: "DeckLab — Votre reçu de paiement",
      body: (name, url, extra = {}) => `
        <p style="color:#CAC2E0">Bonjour ${name},</p>
        <p style="color:#CAC2E0">Merci ! Votre paiement a bien été encaissé :</p>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:14px 0;border:1px solid #3a2a5c;border-radius:10px">
          <tr><td style="padding:10px 14px;color:#CAC2E0">Offre</td><td style="padding:10px 14px;color:#F4EFFB;text-align:right"><strong>${extra.plan || ""}</strong>${extra.billing === "yearly" ? " (annuel)" : ""}</td></tr>
          <tr><td style="padding:10px 14px;color:#CAC2E0;border-top:1px solid #241a3f">Montant</td><td style="padding:10px 14px;color:#F4EFFB;text-align:right;border-top:1px solid #241a3f"><strong>${Number(extra.amountXpf || 0).toLocaleString("fr-FR")} XPF</strong> (${extra.priceEur} €)</td></tr>
          ${extra.invoiceNumber ? `<tr><td style="padding:10px 14px;color:#CAC2E0;border-top:1px solid #241a3f">Facture</td><td style="padding:10px 14px;color:#F4EFFB;text-align:right;border-top:1px solid #241a3f">${extra.invoiceNumber}</td></tr>` : ""}
        </table>
        <p style="color:#CAC2E0">📎 Votre facture PDF est jointe à cet e-mail.</p>`,
    },
    en: {
      subject: "DeckLab — Your payment receipt",
      body: (name, url, extra = {}) => `
        <p style="color:#CAC2E0">Hi ${name},</p>
        <p style="color:#CAC2E0">Thank you! Your payment went through:</p>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:14px 0;border:1px solid #3a2a5c;border-radius:10px">
          <tr><td style="padding:10px 14px;color:#CAC2E0">Plan</td><td style="padding:10px 14px;color:#F4EFFB;text-align:right"><strong>${extra.plan || ""}</strong>${extra.billing === "yearly" ? " (yearly)" : ""}</td></tr>
          <tr><td style="padding:10px 14px;color:#CAC2E0;border-top:1px solid #241a3f">Amount</td><td style="padding:10px 14px;color:#F4EFFB;text-align:right;border-top:1px solid #241a3f"><strong>${Number(extra.amountXpf || 0).toLocaleString("en-GB")} XPF</strong> (${extra.priceEur} €)</td></tr>
          ${extra.invoiceNumber ? `<tr><td style="padding:10px 14px;color:#CAC2E0;border-top:1px solid #241a3f">Invoice</td><td style="padding:10px 14px;color:#F4EFFB;text-align:right;border-top:1px solid #241a3f">${extra.invoiceNumber}</td></tr>` : ""}
        </table>
        <p style="color:#CAC2E0">📎 Your PDF invoice is attached to this email.</p>`,
    },
  },
  // Paiement abandonné (IDEA-050) — extra: { plan, promoCode }.
  abandonedPayment: {
    fr: {
      subject: "DeckLab — Votre offre vous attend",
      body: (name, url, extra = {}) => `
        <p style="color:#CAC2E0">Bonjour ${name},</p>
        <p style="color:#CAC2E0">Vous aviez commencé à souscrire l'offre
        <strong style="color:#F4EFFB">${extra.plan || ""}</strong>, mais le paiement
        n'a pas été finalisé. Elle vous attend toujours :</p>
        ${extra.promoCode ? `<p style="color:#CAC2E0">Petit coup de pouce : le code <strong style="color:#E879F9;font-family:monospace">${extra.promoCode}</strong> vous offre une remise.</p>` : ""}
        ${BUTTON(url, "Reprendre mon abonnement")}
        <p style="color:#8d84a8;font-size:13px">Cet e-mail est envoyé une seule fois — aucune relance supplémentaire.</p>`,
    },
    en: {
      subject: "DeckLab — Your plan is waiting for you",
      body: (name, url, extra = {}) => `
        <p style="color:#CAC2E0">Hi ${name},</p>
        <p style="color:#CAC2E0">You started subscribing to
        <strong style="color:#F4EFFB">${extra.plan || ""}</strong> but the payment
        wasn't completed. It's still waiting for you:</p>
        ${extra.promoCode ? `<p style="color:#CAC2E0">A little nudge: code <strong style="color:#E879F9;font-family:monospace">${extra.promoCode}</strong> gives you a discount.</p>` : ""}
        ${BUTTON(url, "Resume my subscription")}
        <p style="color:#8d84a8;font-size:13px">This email is sent only once — no further reminders.</p>`,
    },
  },
  subExpired: {
    fr: {
      subject: "DeckLab — Votre abonnement a expiré",
      body: (name, url) => `
        <p style="color:#CAC2E0">Bonjour ${name},</p>
        <p style="color:#CAC2E0">Votre abonnement DeckLab a expiré : votre compte
        est repassé en offre gratuite. Vos données et votre progression sont
        conservées — réabonnez-vous quand vous voulez :</p>
        ${BUTTON(url, "Me réabonner")}`,
    },
    en: {
      subject: "DeckLab — Your subscription has expired",
      body: (name, url) => `
        <p style="color:#CAC2E0">Hi ${name},</p>
        <p style="color:#CAC2E0">Your DeckLab subscription has expired: your
        account is back on the free plan. Your data and progress are kept —
        resubscribe anytime:</p>
        ${BUTTON(url, "Resubscribe")}`,
    },
  },
};

export const buildEmail = (type, lang, params) => {
  const t = TEXTS[type][lang === "en" ? "en" : "fr"];
  return {
    subject: t.subject,
    html: emailShell(t.body(params.name, params.url, params), { lang }),
  };
};
