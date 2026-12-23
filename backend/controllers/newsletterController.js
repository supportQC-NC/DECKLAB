import asyncHandler from "../middleware/asyncHandler.js";
import NewsletterSubscriber from "../models/NewsletterSubscriberModel.js";
import Campaign from "../models/CampaignModel.js";
import sendEmail from "../utils/sendEmail.js";
import { emailShell, emailButton } from "../utils/emailLayout.js";
import logAdminAction from "../services/adminLogService.js";

const clientUrl = () => process.env.CLIENT_URL || "http://localhost:3000";
const serverUrl = () => process.env.PUBLIC_SERVER_URL || "http://localhost:5000";

const unsubscribeFooter = (token, locale) => {
  const link = `${serverUrl()}/api/newsletter/unsubscribe/${token}`;
  return locale === "en"
    ? `<p style="color:#6f6590;font-size:11px;font-family:Arial,Helvetica,sans-serif;text-align:center;">You are receiving this email because you subscribed to the DeckLab newsletter. <a href="${link}" style="color:#A24BFF;">Unsubscribe</a></p>`
    : `<p style="color:#6f6590;font-size:11px;font-family:Arial,Helvetica,sans-serif;text-align:center;">Vous recevez cet e-mail car vous êtes inscrit à la newsletter DeckLab. <a href="${link}" style="color:#A24BFF;">Se désinscrire</a></p>`;
};

// Insère le pied (désinscription, mention test…) DANS le document si la
// campagne est déjà un HTML complet, sinon le concatène simplement.
const appendFooter = (html, footer) =>
  html.includes("</body>") ? html.replace("</body>", `${footer}</body>`) : html + footer;

// @desc    S'inscrire à la newsletter (public, sans compte — DEC-042)
// @route   POST /api/newsletter
// @access  Public (rate-limité)
const subscribe = asyncHandler(async (req, res) => {
  const email = String(req.body.email || "").toLowerCase().trim();
  const locale = req.body.locale === "en" ? "en" : "fr";
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    res.status(400);
    throw new Error("Adresse e-mail invalide");
  }

  const existing = await NewsletterSubscriber.findOne({ email });
  // Réponse identique si déjà inscrit : pas d'énumération d'adresses.
  const message =
    locale === "en"
      ? "You're in! Check your inbox."
      : "C'est noté ! Surveillez votre boîte mail.";
  if (existing) return res.json({ message });

  const subscriber = await NewsletterSubscriber.create({
    email,
    locale,
    token: NewsletterSubscriber.generateToken(),
    source: String(req.body.source || "footer").slice(0, 40),
  });

  // E-mail de bienvenue PRO (gabarit charte Néon Club — emailLayout.js),
  // lien de désinscription inclus (preuve de consentement).
  try {
    const body =
      locale === "en"
        ? `<h2 style="color:#F4EFFB;font-size:22px;margin:0 0 14px;">Welcome to the crew! 🎧</h2>
           <p style="margin:0 0 14px;">You're now part of the DeckLab newsletter. Here's what lands in your inbox:</p>
           <ul style="margin:0 0 18px;padding-left:20px;">
             <li style="margin-bottom:6px;">🎓 <strong style="color:#F4EFFB;">New DJ courses</strong> as they're published</li>
             <li style="margin-bottom:6px;">🛠️ <strong style="color:#F4EFFB;">New pro tools</strong> added to the platform</li>
             <li style="margin-bottom:6px;">🏆 <strong style="color:#F4EFFB;">The monthly mix contest</strong> and its winners</li>
             <li>🚀 Platform news and features</li>
           </ul>
           ${emailButton(clientUrl(), "Explore DeckLab")}
           <p style="margin:0;color:#8d84a8;font-size:13px;">One click to unsubscribe, anytime, from any email.</p>`
        : `<h2 style="color:#F4EFFB;font-size:22px;margin:0 0 14px;">Bienvenue dans le crew ! 🎧</h2>
           <p style="margin:0 0 14px;">Vous faites maintenant partie de la newsletter DeckLab. Voici ce qui arrivera dans votre boîte :</p>
           <ul style="margin:0 0 18px;padding-left:20px;">
             <li style="margin-bottom:6px;">🎓 <strong style="color:#F4EFFB;">Les nouveaux cours DJ</strong> dès leur publication</li>
             <li style="margin-bottom:6px;">🛠️ <strong style="color:#F4EFFB;">Les nouveaux outils pro</strong> ajoutés à la plateforme</li>
             <li style="margin-bottom:6px;">🏆 <strong style="color:#F4EFFB;">Le concours de mix mensuel</strong> et ses vainqueurs</li>
             <li>🚀 Les évolutions de la plateforme</li>
           </ul>
           ${emailButton(clientUrl(), "Découvrir DeckLab")}
           <p style="margin:0;color:#8d84a8;font-size:13px;">Désinscription en un clic, à tout moment, dans chaque e-mail.</p>`;
    await sendEmail({
      to: email,
      subject:
        locale === "en"
          ? "Welcome to the DeckLab newsletter 🎧"
          : "Bienvenue dans la newsletter DeckLab 🎧",
      html: emailShell(body, {
        lang: locale,
        footerExtra: unsubscribeFooter(subscriber.token, locale),
      }),
    });
  } catch (error) {
    console.error(`[newsletter] bienvenue: ${error.message}`);
  }

  res.status(201).json({ message });
});

// @desc    Se désinscrire (lien signé dans chaque e-mail)
// @route   GET /api/newsletter/unsubscribe/:token
// @access  Public
const unsubscribe = asyncHandler(async (req, res) => {
  const subscriber = await NewsletterSubscriber.findOneAndDelete({
    token: req.params.token,
  });
  // Petite page neutre (pas de redirection côté app nécessaire).
  res
    .status(subscriber ? 200 : 404)
    .send(
      subscriber
        ? "<html><body style='font-family:sans-serif;background:#06040b;color:#f4effb;display:grid;place-items:center;height:100vh'><div><h2>Désinscription confirmée ✔</h2><p>Vous ne recevrez plus la newsletter DeckLab.</p></div></body></html>"
        : "<html><body style='font-family:sans-serif;background:#06040b;color:#f4effb;display:grid;place-items:center;height:100vh'><div><h2>Lien invalide</h2><p>Cette adresse est peut-être déjà désinscrite.</p></div></body></html>"
    );
});

// ============================== ADMIN ==============================

// @desc    Liste des abonnés (admin)
// @route   GET /api/admin/newsletter?page=&search=
// @access  Admin
const getSubscribers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const filter = {};
  if (req.query.search) {
    filter.email = new RegExp(
      String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );
  }
  const total = await NewsletterSubscriber.countDocuments(filter);
  const subscribers = await NewsletterSubscriber.find(filter)
    .select("-token")
    .sort({ createdAt: -1 })
    .skip((page - 1) * 50)
    .limit(50);
  res.json({ subscribers, page, pages: Math.ceil(total / 50) || 1, total });
});

// @desc    Supprimer un abonné (admin)
// @route   DELETE /api/admin/newsletter/:id
// @access  Admin
const deleteSubscriber = asyncHandler(async (req, res) => {
  const subscriber = await NewsletterSubscriber.findById(req.params.id);
  if (!subscriber) {
    res.status(404);
    throw new Error("Abonné introuvable");
  }
  await subscriber.deleteOne();
  await logAdminAction(req.user, "newsletter.unsubscribe", {
    targetType: "NewsletterSubscriber",
    targetId: subscriber._id,
  });
  res.json({ message: "Abonné supprimé" });
});

// @desc    Envoyer une campagne (admin) — historisée, envoi en arrière-plan
// @route   POST /api/admin/newsletter/campaign
// @access  Admin
const sendCampaign = asyncHandler(async (req, res) => {
  const subject = String(req.body.subject || "").trim().slice(0, 150);
  const html = String(req.body.html || "").trim();
  if (subject.length < 3 || html.length < 20) {
    res.status(400);
    throw new Error("Sujet (3 car. min) et contenu (20 car. min) requis");
  }

  const subscribers = await NewsletterSubscriber.find();
  if (!subscribers.length) {
    res.status(400);
    throw new Error("Aucun abonné");
  }

  const campaign = await Campaign.create({
    subject,
    html,
    recipients: subscribers.length,
    createdBy: req.user._id,
  });
  await logAdminAction(req.user, "newsletter.campaign", {
    targetType: "Campaign",
    targetId: campaign._id,
    details: { subject, recipients: subscribers.length },
  });
  res.json({
    message: `Campagne lancée vers ${subscribers.length} abonné(s) — envoi en arrière-plan.`,
    recipients: subscribers.length,
    campaignId: campaign._id,
  });

  // Envoi séquentiel throttlé APRÈS la réponse (ne bloque pas l'admin).
  setImmediate(async () => {
    let sent = 0;
    for (const subscriber of subscribers) {
      try {
        await sendEmail({
          to: subscriber.email,
          subject,
          html: appendFooter(html, unsubscribeFooter(subscriber.token, subscriber.locale)),
        });
        sent++;
        if (sent % 10 === 0) {
          await Campaign.updateOne({ _id: campaign._id }, { sent });
        }
      } catch (error) {
        console.error(`[newsletter] ${subscriber.email}: ${error.message}`);
      }
      await new Promise((r) => setTimeout(r, 300)); // ménage le SMTP
    }
    await Campaign.updateOne(
      { _id: campaign._id },
      { sent, status: "done", finishedAt: new Date() }
    );
    console.log(`[newsletter] Campagne « ${subject} » : ${sent}/${subscribers.length} envoyés`);
  });
});

// @desc    M'envoyer un e-mail de TEST avant la vraie campagne (DEC-052)
// @route   POST /api/admin/newsletter/test
// @access  Admin
const sendTest = asyncHandler(async (req, res) => {
  const subject = String(req.body.subject || "").trim().slice(0, 150);
  const html = String(req.body.html || "").trim();
  if (subject.length < 3 || html.length < 20) {
    res.status(400);
    throw new Error("Sujet (3 car. min) et contenu (20 car. min) requis");
  }
  await sendEmail({
    to: req.user.email,
    subject: `[TEST] ${subject}`,
    html: appendFooter(
      html,
      `<p style="color:#facc15;font-size:12px;font-family:Arial,Helvetica,sans-serif;text-align:center;">⚠️ Ceci est un envoi de TEST vers votre adresse uniquement — la campagne n'a pas été envoyée aux abonnés.</p>`
    ),
  });
  res.json({ message: `E-mail de test envoyé à ${req.user.email}` });
});

// @desc    Historique des campagnes (DEC-052)
// @route   GET /api/admin/newsletter/campaigns
// @access  Admin
const getCampaigns = asyncHandler(async (req, res) => {
  const campaigns = await Campaign.find()
    .select("-html")
    .populate("createdBy", "name")
    .sort({ createdAt: -1 })
    .limit(50);
  res.json(campaigns);
});

export {
  subscribe,
  unsubscribe,
  getSubscribers,
  deleteSubscriber,
  sendCampaign,
  sendTest,
  getCampaigns,
};
