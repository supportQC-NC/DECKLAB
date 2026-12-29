// backend/scripts/seedDemo.js — base de DÉMONSTRATION (DEC-027).
// Tout est préfixé « [DÉMO] » (conformité DEC-006 : rien n'est présenté comme
// réel). Usage : npm run demo:seed  |  purge : npm run demo:destroy
import "../loadEnv.js";
import "../config/dnsFix.js";
import mongoose from "mongoose";
import User from "../models/UserModel.js";
import Venue from "../models/VenueModel.js";
import Gig from "../models/GigModel.js";
import Application from "../models/ApplicationModel.js";
import Claim from "../models/ClaimModel.js";
import Report from "../models/ReportModel.js";
import Contest from "../models/ContestModel.js";
import ContestEntry from "../models/ContestEntryModel.js";
import ContestVote from "../models/ContestVoteModel.js";
import Friendship from "../models/FriendshipModel.js";
import Post from "../models/PostModel.js";
import NewsletterSubscriber from "../models/NewsletterSubscriberModel.js";

const DEMO_DOMAIN = "demo.decklab.nc";
const PASSWORD = "Demo1234!";
const destroy = process.argv.includes("-d");

const days = (n) => new Date(Date.now() + n * 24 * 60 * 60 * 1000);

const USERS = [
  { name: "[DÉMO] DJ Nova", email: `nova@${DEMO_DOMAIN}`, role: "dj",
    profile: { artistName: "DJ Nova", bio: "Profil de démonstration — DJ house et afro, résidences club et rooftops. (Compte fictif pour tester DeckLab.)", country: "France", city: "Paris", activityZone: "Île-de-France, déplacements Europe", musicStyles: ["house", "afro", "disco"], experienceYears: 8, gear: "CDJ-3000, DJM-A9, Serato", availability: "Vendredis et samedis", rateIndicative: "à partir de 400 €", willTravel: true, demoMixes: ["https://www.youtube.com/watch?v=FGBhQbmPwH8"], socials: { instagram: "https://instagram.com/exemple" } } },
  { name: "[DÉMO] Léa Pulse", email: `lea@${DEMO_DOMAIN}`, role: "dj",
    profile: { artistName: "Léa Pulse", bio: "Profil de démonstration — techno mélodique et progressive. (Compte fictif.)", country: "Nouvelle-Calédonie", city: "Nouméa", activityZone: "Nouméa et grand Sud", musicStyles: ["techno", "melodic techno"], experienceYears: 4, gear: "XDJ-RX3, Rekordbox", availability: "Week-ends et vacances", rateIndicative: "à partir de 250 €", willTravel: false } },
  { name: "[DÉMO] Marco Deck", email: `marco@${DEMO_DOMAIN}`, role: "dj",
    profile: { artistName: "Marco Deck", bio: "Profil de démonstration — open format, mariages et events corporate. (Compte fictif.)", country: "France", city: "Lyon", musicStyles: ["open format", "hip-hop", "latino"], experienceYears: 12, gear: "Platines vinyle + Serato DVS", rateIndicative: "sur devis", willTravel: true } },
  { name: "[DÉMO] Pro Club Horizon", email: `club@${DEMO_DOMAIN}`, role: "pro" },
  { name: "[DÉMO] Pro Events Pacific", email: `events@${DEMO_DOMAIN}`, role: "pro" },
  { name: "[DÉMO] Kevin Débutant", email: `kevin@${DEMO_DOMAIN}`, role: "dj",
    profile: { artistName: "Kev B2B", bio: "Profil de démonstration — DJ débutant, compte GRATUIT (pour tester les limites : 2 publications/semaine, pas de sondage ni de messagerie amis). (Compte fictif.)", country: "France", city: "Marseille", musicStyles: ["EDM"], experienceYears: 1 } },
  { name: "[DÉMO] Momo Modération", email: `modo@${DEMO_DOMAIN}`, role: "moderateur" },
];

// Abonnements des comptes de démo : chaque palier est représenté pour tester
// les déblocages (personnalisation, sondages, messagerie amis, Academy…).
const SUBSCRIPTIONS = {
  [`nova@${DEMO_DOMAIN}`]: { plan: "dj_pro", monthly: 200, xp: 460,
    headline: "Résident house & afro — Paris / Riviera", accentColor: "#2fd4f5" },
  [`lea@${DEMO_DOMAIN}`]: { plan: "dj_plus", monthly: 60, xp: 230,
    headline: "Techno mélodique — Nouméa", accentColor: "#f52f9b" },
  [`marco@${DEMO_DOMAIN}`]: { plan: "academy", monthly: 20, xp: 95 },
};

const VENUES = [
  { name: "[DÉMO] Le Néon Club", type: "nightclub", city: "Paris", country: "France", lng: 2.3522, lat: 48.8566, styles: ["house", "techno"], hiring: true, verified: true, capacity: 400, djGear: "CDJ-3000 x2, DJM-900NXS2", soundSystem: "Funktion-One" },
  { name: "[DÉMO] Rooftop Azur", type: "rooftop", city: "Nice", country: "France", lng: 7.2619, lat: 43.7102, styles: ["deep house", "lounge"], hiring: true, verified: false, capacity: 150 },
  { name: "[DÉMO] Pacific Beach Bar", type: "beach_club", city: "Nouméa", country: "Nouvelle-Calédonie", lng: 166.4443, lat: -22.2927, styles: ["afro", "house", "zouk"], hiring: true, verified: true, capacity: 200, soundSystem: "Système 2 kW" },
  { name: "[DÉMO] Warehouse Berlin", type: "club", city: "Berlin", country: "Allemagne", lng: 13.4050, lat: 52.5200, styles: ["techno", "hard techno"], hiring: false, verified: true, capacity: 800 },
  { name: "[DÉMO] Hôtel Lagon Bleu", type: "hotel", city: "Nouméa", country: "Nouvelle-Calédonie", lng: 166.4572, lat: -22.3000, styles: ["lounge", "jazz house"], hiring: false, verified: false, capacity: 120 },
  { name: "[DÉMO] Festival Komodo", type: "festival", city: "Lyon", country: "France", lng: 4.8357, lat: 45.7640, styles: ["EDM", "bass music"], hiring: true, verified: false, capacity: 5000 },
  { name: "[DÉMO] Casino Riviera", type: "casino", city: "Monaco", country: "Monaco", lng: 7.4246, lat: 43.7384, styles: ["open format", "funk"], hiring: false, verified: true, capacity: 300 },
  { name: "[DÉMO] La Cale Sèche", type: "bar", city: "Nouméa", country: "Nouvelle-Calédonie", lng: 166.4380, lat: -22.2758, styles: ["rock", "funk", "open format"], hiring: true, verified: false, capacity: 80 },
];

try {
  await mongoose.connect(process.env.MONGO_URI);

  if (destroy) {
    const demoUsers = await User.find({ email: new RegExp(`@${DEMO_DOMAIN}$`) });
    const ids = demoUsers.map((u) => u._id);
    const venues = await Venue.find({ name: /^\[DÉMO\]/ });
    const venueIds = venues.map((v) => v._id);
    const gigs = await Gig.find({ venue: { $in: venueIds } });
    const r1 = await Application.deleteMany({ $or: [{ dj: { $in: ids } }, { gig: { $in: gigs.map((g) => g._id) } }] });
    const r2 = await Gig.deleteMany({ venue: { $in: venueIds } });
    const r3 = await Claim.deleteMany({ $or: [{ user: { $in: ids } }, { venue: { $in: venueIds } }] });
    const r4 = await Report.deleteMany({ reporter: { $in: ids } });
    // Nouveaux modules (concours, communauté, newsletter) — purge aussi.
    const demoContests = await Contest.find({ title: /^\[DÉMO\]/ });
    const contestIds = demoContests.map((c) => c._id);
    await ContestVote.deleteMany({ contest: { $in: contestIds } });
    await ContestEntry.deleteMany({ contest: { $in: contestIds } });
    await Contest.deleteMany({ _id: { $in: contestIds } });
    await Friendship.deleteMany({ $or: [{ requester: { $in: ids } }, { recipient: { $in: ids } }] });
    await Post.deleteMany({ author: { $in: ids } });
    await NewsletterSubscriber.deleteMany({ email: new RegExp(`@${DEMO_DOMAIN}$`) });
    // Marketplace + crews de démonstration.
    const { default: ListingPurge } = await import("../models/ListingModel.js");
    const { default: CrewPurge } = await import("../models/CrewModel.js");
    await ListingPurge.deleteMany({ $or: [{ seller: { $in: ids } }, { title: /^\[DÉMO\]/ }] });
    await CrewPurge.deleteMany({ $or: [{ owner: { $in: ids } }, { name: "Pacific Beats Crew" }] });
    const r5 = await Venue.deleteMany({ _id: { $in: venueIds } });
    const r6 = await User.deleteMany({ _id: { $in: ids } });
    console.log(`🗑️  Purge démo : ${r6.deletedCount} comptes, ${r5.deletedCount} fiches, ${r2.deletedCount} offres, ${r1.deletedCount} candidatures, ${r3.deletedCount} revendications, ${r4.deletedCount} signalements.`);
    process.exit(0);
  }

  // ===== Comptes =====
  const users = {};
  for (const u of USERS) {
    let user = await User.findOne({ email: u.email });
    if (!user) {
      user = await User.create({
        name: u.name,
        email: u.email,
        password: PASSWORD,
        role: u.role,
        isEmailVerified: true,
        isProfilePublic: Boolean(u.profile),
        profile: u.profile || {},
      });
      console.log(`+ compte ${u.role} : ${u.email}`);
    }
    users[u.email] = user;
  }

  // ===== Abonnements, XP et personnalisation de page (DEC-056/058) =====
  for (const [email, sub] of Object.entries(SUBSCRIPTIONS)) {
    const user = users[email];
    if (!user) continue;
    await User.updateOne(
      { _id: user._id },
      {
        $set: {
          subscription: {
            plan: sub.plan,
            status: "active",
            since: new Date(),
            until: days(30),
            lastPaymentRef: "DEMO",
            reminded: false,
            reminded7: false,
            reminded1: false,
          },
          "credits.monthly": sub.monthly,
          "gamify.xp": sub.xp,
          ...(sub.headline
            ? { "profile.headline": sub.headline, "profile.accentColor": sub.accentColor }
            : {}),
        },
      }
    );
  }
  console.log("+ abonnements démo : nova=dj_pro, lea=dj_plus, marco=academy, kevin=gratuit");

  const proClub = users[`club@${DEMO_DOMAIN}`];
  const proEvents = users[`events@${DEMO_DOMAIN}`];
  const djs = [users[`nova@${DEMO_DOMAIN}`], users[`lea@${DEMO_DOMAIN}`], users[`marco@${DEMO_DOMAIN}`]];

  // ===== Établissements =====
  const venueDocs = [];
  for (const [i, v] of VENUES.entries()) {
    let venue = await Venue.findOne({ name: v.name });
    if (!venue) {
      venue = await Venue.create({
        name: v.name,
        type: v.type,
        description: `Fiche de démonstration (${v.type}) — données fictives pour tester DeckLab.`,
        city: v.city,
        country: v.country,
        location: { type: "Point", coordinates: [v.lng, v.lat] },
        musicStyles: v.styles,
        hiringActive: v.hiring,
        verificationStatus: v.verified ? "verified" : "unverified",
        capacity: v.capacity,
        djGear: v.djGear,
        soundSystem: v.soundSystem,
        createdBy: (i % 2 === 0 ? proClub : proEvents)._id,
        claimedBy: (i % 2 === 0 ? proClub : proEvents)._id,
      });
      console.log(`+ fiche : ${v.name}`);
    }
    venueDocs.push(venue);
  }

  // ===== Offres =====
  const GIGS = [
    { v: 0, by: proClub, title: "[DÉMO] Résident house — samedis", d: 12, time: "23:00", h: 5, styles: ["house", "afro"], level: "confirmed", budget: 450 },
    { v: 2, by: proClub, title: "[DÉMO] Sunset session beach", d: 20, time: "17:00", h: 4, styles: ["afro", "deep house"], level: "beginner", budget: 200 },
    { v: 1, by: proEvents, title: "[DÉMO] Soirée privée rooftop", d: 30, time: "20:00", h: 4, styles: ["lounge", "deep house"], level: "confirmed", budget: 350 },
    { v: 5, by: proEvents, title: "[DÉMO] Warm-up scène festival", d: 60, time: "18:00", h: 2, styles: ["EDM"], level: "pro", budget: 800 },
    { v: 7, by: proEvents, title: "[DÉMO] Vendredi funk au bar", d: 8, time: "21:00", h: 3, styles: ["funk", "open format"], level: "beginner", budget: 150 },
    // SOS remplacement (IDEA-032) + open decks (IDEA-037)
    { v: 0, by: proClub, title: "[DÉMO] SOS — DJ lâché pour samedi !", d: 2, time: "22:00", h: 4, styles: ["house", "open format"], level: "confirmed", budget: 400, isSos: true },
    { v: 7, by: proEvents, title: "[DÉMO] Open decks du mardi", d: 6, time: "19:00", h: 3, styles: ["open format"], level: "beginner", budget: 0, isOpenDecks: true },
  ];
  const gigDocs = [];
  for (const g of GIGS) {
    let gig = await Gig.findOne({ title: g.title });
    if (!gig) {
      gig = await Gig.create({
        venue: venueDocs[g.v]._id,
        createdBy: g.by._id,
        title: g.title,
        date: days(g.d),
        startTime: g.time,
        durationHours: g.h,
        musicStyles: g.styles,
        level: g.level,
        budget: g.budget,
        isSos: Boolean(g.isSos),
        isOpenDecks: Boolean(g.isOpenDecks),
        gearProvided: venueDocs[g.v].djGear || "Système complet sur place",
        description: "Offre de démonstration — données fictives pour tester DeckLab.",
      });
      console.log(`+ offre : ${g.title}`);
    }
    gigDocs.push(gig);
  }

  // ===== Candidatures =====
  const APPS = [
    { gig: 0, dj: 0, msg: "Candidature de démonstration — 8 ans de résidences house, démos sur mon profil.", rate: 420, status: "pending" },
    { gig: 0, dj: 1, msg: "Candidature de démonstration — techno mélodique adaptable house.", rate: 300, status: "pending" },
    { gig: 1, dj: 1, msg: "Candidature de démonstration — disponible tous les week-ends sur Nouméa.", rate: 200, status: "accepted" },
    { gig: 4, dj: 2, msg: "Candidature de démonstration — open format et funk, matériel autonome.", status: "rejected" },
  ];
  for (const a of APPS) {
    const exists = await Application.findOne({ gig: gigDocs[a.gig]._id, dj: djs[a.dj]._id });
    if (!exists) {
      await Application.create({
        gig: gigDocs[a.gig]._id,
        dj: djs[a.dj]._id,
        message: a.msg,
        proposedRate: a.rate,
        status: a.status,
        handledAt: a.status === "pending" ? undefined : new Date(),
      });
      console.log(`+ candidature ${a.status} : DJ ${a.dj} → offre ${a.gig}`);
    }
  }

  // ===== Fiche de soirée CO-SIGNÉE (IDEA-033) : date passée + accord des 2 =====
  const pastTitle = "[DÉMO] Closing de saison — soirée passée";
  let pastGig = await Gig.findOne({ title: pastTitle });
  if (!pastGig) {
    pastGig = await Gig.create({
      venue: venueDocs[0]._id,
      createdBy: proClub._id,
      title: pastTitle,
      date: days(-12),
      startTime: "23:00",
      durationHours: 5,
      musicStyles: ["house", "disco"],
      level: "confirmed",
      budget: 400,
      status: "closed",
      description: "Offre de démonstration — soirée passée, fiche co-signée.",
    });
    await Application.create({
      gig: pastGig._id,
      dj: djs[0]._id,
      message: "Candidature de démonstration — closing joué et co-signé.",
      proposedRate: 400,
      status: "accepted",
      handledAt: days(-20),
      report: {
        djConfirmedAt: days(-10),
        proConfirmedAt: days(-9),
        highlights: "Salle pleine jusqu'au bout, gros moment sur l'edit disco de 2 h du matin. (démo)",
        attendance: 280,
      },
    });
    console.log("+ fiche de soirée co-signée (DJ Nova × Néon Club, soirée passée)");
  }

  // ===== Modération : une revendication et un signalement en attente =====
  const unclaimed = venueDocs[3]; // Warehouse Berlin (claimedBy proEvents… retirons pour la démo)
  if (await Claim.countDocuments({ user: proClub._id, venue: unclaimed._id }) === 0) {
    await Venue.updateOne({ _id: unclaimed._id }, { $unset: { claimedBy: 1 } });
    await Claim.create({
      venue: unclaimed._id,
      user: proClub._id,
      message: "Revendication de démonstration : je suis le gérant de cet établissement (données fictives).",
    });
    console.log("+ revendication en attente (modération)");
  }
  if (await Report.countDocuments({ reporter: djs[0]._id }) === 0) {
    await Report.create({
      reporter: djs[0]._id,
      targetType: "venue",
      targetId: venueDocs[6]._id,
      targetLabel: `${venueDocs[6].name} (${venueDocs[6].city})`,
      category: "false_info",
      message: "Signalement de démonstration pour tester la file de modération.",
    });
    console.log("+ signalement en attente (modération)");
  }

  // ===== Concours de mix en phase de VOTE (DEC-050) =====
  const kevin = users[`kevin@${DEMO_DOMAIN}`];
  let contest = await Contest.findOne({ title: /^\[DÉMO\]/ });
  if (!contest) {
    contest = await Contest.create({
      title: "[DÉMO] Concours du mois — 100 % House Classics",
      theme:
        "**Concours de démonstration** (données fictives).\n\n- Mix de 30 à 60 minutes\n- Style imposé : house classics 90s/2000s\n- Les liens des participations sont des **liens d'illustration** vers des contenus tiers publics.",
      // Suffixe "-demo" : ne jamais entrer en collision avec un vrai concours
      // du mois (monthKey est unique). NB : la page /contest affiche le concours
      // ouvert/en vote le plus récent — clore ou purger la démo pour revoir le vrai.
      monthKey: `${new Date().toISOString().slice(0, 7)}-demo`,
      status: "voting",
      createdBy: users[`modo@${DEMO_DOMAIN}`]._id,
    });
    const ENTRIES = [
      { user: djs[0], url: "https://www.youtube.com/watch?v=FGBhQbmPwH8", desc: "Participation de démonstration — lien d'illustration (contenu tiers public)." },
      { user: djs[1], url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", desc: "Participation de démonstration — lien d'illustration (contenu tiers public)." },
      { user: djs[2], url: "https://www.youtube.com/watch?v=9bZkp7q19f0", desc: "Participation de démonstration — lien d'illustration (contenu tiers public)." },
    ];
    const entryDocs = [];
    for (const e of ENTRIES) {
      entryDocs.push(
        await ContestEntry.create({
          contest: contest._id,
          user: e.user._id,
          mixUrl: e.url,
          description: e.desc,
        })
      );
    }
    // Votes : lea et marco votent nova ; club vote lea ; events vote nova ; kevin vote lea.
    const VOTES = [
      { user: djs[1], entry: 0 },
      { user: djs[2], entry: 0 },
      { user: proClub, entry: 1 },
      { user: proEvents, entry: 0 },
      { user: kevin, entry: 1 },
    ];
    for (const v of VOTES) {
      await ContestVote.create({ contest: contest._id, user: v.user._id, entry: entryDocs[v.entry]._id });
      await ContestEntry.updateOne({ _id: entryDocs[v.entry]._id }, { $inc: { votes: 1 } });
    }
    console.log("+ concours démo en phase de VOTE : 3 participations, 5 votes");
  }

  // ===== Réseau social (IDEA-030) : amitiés + publications + sondage =====
  const befriend = async (a, b, status) => {
    const exists = await Friendship.findOne({
      $or: [
        { requester: a._id, recipient: b._id },
        { requester: b._id, recipient: a._id },
      ],
    });
    if (!exists) await Friendship.create({ requester: a._id, recipient: b._id, status });
  };
  await befriend(djs[0], djs[1], "accepted");
  await befriend(djs[0], djs[2], "accepted");
  await befriend(djs[1], djs[2], "accepted");
  await befriend(kevin, djs[0], "pending");
  // Le superadmin (propriétaire) reçoit une demande d'ami pour tester le flux.
  const owner = await User.findOne({ role: "superadmin" });
  if (owner) await befriend(djs[0], owner, "pending");

  if ((await Post.countDocuments({ author: djs[0]._id })) === 0) {
    await Post.create({
      author: djs[0]._id,
      text: "Gros week-end en vue : résidence au [DÉMO] Néon Club vendredi, rooftop samedi. Qui passe ? 🎧 (publication de démonstration)",
      link: "https://www.youtube.com/watch?v=FGBhQbmPwH8",
      visibility: "public",
    });
    await Post.create({
      author: djs[0]._id,
      text: "Quel warm-up pour samedi ? (sondage de démonstration)",
      visibility: "public",
      pollOptions: ["Afro house", "Disco edits", "Deep melodic"],
      pollVotes: [
        { user: djs[1]._id, option: 2 },
        { user: djs[2]._id, option: 0 },
        { user: proClub._id, option: 0 },
      ],
    });
    await Post.create({
      author: djs[1]._id,
      text: "Nouveau set techno mélodique en préparation pour le Pacific Beach Bar — premières écoutes réservées aux amis 🤫 (publication de démonstration)",
      visibility: "friends",
    });
    await Post.create({
      author: djs[2]._id,
      text: "Astuce mariage : TOUJOURS une clé USB de secours préparée dans Rekordbox ET en MP3 simple. Ça m'a sauvé deux fois. (publication de démonstration)",
      visibility: "public",
      likes: [djs[0]._id, djs[1]._id],
    });
    console.log("+ communauté démo : 4 amitiés, 4 publications dont 1 sondage");
  }

  // ===== Marketplace matériel (IDEA-045) : annonces de démonstration =====
  const { default: Listing } = await import("../models/ListingModel.js");
  if ((await Listing.countDocuments()) === 0) {
    await Listing.create([
      {
        seller: djs[0]._id,
        title: "[DÉMO] Paire de CDJ-2000NXS2 — très bon état",
        description:
          "Paire de CDJ-2000NXS2 de cabine, toujours sous housse. Vendues avec flight cases. Annonce de démonstration.",
        priceEur: 1850,
        category: "decks",
        condition: "good",
        city: "Nouméa",
        country: "Nouvelle-Calédonie",
      },
      {
        seller: djs[1]._id,
        title: "[DÉMO] DJM-900NXS2 révisée",
        description:
          "Table de mixage révisée (faders neufs), fonctionne parfaitement. Remise en main propre conseillée. Annonce de démonstration.",
        priceEur: 1200,
        category: "mixer",
        condition: "like_new",
        city: "Paris",
        country: "France",
      },
      {
        seller: djs[2]._id,
        title: "[DÉMO] Contrôleur DDJ-FLX6 + housse",
        description:
          "Parfait pour débuter sur 4 voies, très peu servi (mariages uniquement). Housse Magma incluse. Annonce de démonstration.",
        priceEur: 480,
        category: "controller",
        condition: "like_new",
        city: "Lyon",
        country: "France",
      },
      {
        seller: djs[0]._id,
        title: "[DÉMO] Casque HDJ-X10 noir",
        description: "Coussinets neufs, son impeccable. Annonce de démonstration.",
        priceEur: 190,
        category: "headphones",
        condition: "good",
        city: "Nouméa",
        country: "Nouvelle-Calédonie",
        status: "sold",
      },
      {
        seller: djs[1]._id,
        title: "[DÉMO] Lot de 40 vinyles house/disco",
        description:
          "Collection house & disco edits des années 90-2000, état VG+. Liste complète sur demande. Annonce de démonstration.",
        priceEur: 260,
        category: "vinyl",
        condition: "good",
        city: "Paris",
        country: "France",
      },
      {
        seller: djs[2]._id,
        title: "[DÉMO] Paire d'enceintes de monitoring KRK RP7",
        description: "Fonctionnent très bien, vendues avec câbles XLR. Annonce de démonstration.",
        priceEur: 300,
        category: "speakers",
        condition: "fair",
        city: "Marseille",
        country: "France",
      },
    ]);
    console.log("+ marketplace démo : 6 annonces (dont 1 vendue)");
  }

  // ===== Crew de démonstration (IDEA-043) =====
  const { default: Crew } = await import("../models/CrewModel.js");
  if (!(await Crew.findOne({ name: "Pacific Beats Crew" }))) {
    const inCrew = await Crew.findOne({
      $or: [{ owner: djs[1]._id }, { members: djs[1]._id }],
    });
    if (!inCrew) {
      await Crew.create({
        name: "Pacific Beats Crew",
        bio: "Collectif house & techno mélodique du Pacifique — dispo en duo ou trio. (crew de démonstration)",
        owner: djs[1]._id,
        members: [djs[1]._id, djs[2]._id],
        pending: [kevin._id],
      });
      console.log("+ crew démo : Pacific Beats Crew (2 membres, 1 demande en attente)");
    }
  }

  // ===== Abonnés newsletter d'exemple =====
  for (const email of [`abonne1@${DEMO_DOMAIN}`, `abonne2@${DEMO_DOMAIN}`]) {
    if (!(await NewsletterSubscriber.findOne({ email }))) {
      await NewsletterSubscriber.create({
        email,
        locale: "fr",
        token: NewsletterSubscriber.generateToken(),
        source: "demo",
      });
    }
  }

  console.log(`\n✅ Démo prête. Comptes : *@${DEMO_DOMAIN} / mot de passe : ${PASSWORD}`);
  console.log("   Purge complète avant mise en production réelle : npm run demo:destroy");
  process.exit(0);
} catch (error) {
  console.error(`Erreur : ${error.message}`);
  process.exit(1);
}
