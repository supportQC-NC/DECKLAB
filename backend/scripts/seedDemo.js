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

const DEMO_DOMAIN = "demo.decklab.nc";
const PASSWORD = "Demo1234!";
const destroy = process.argv.includes("-d");

const days = (n) => new Date(Date.now() + n * 24 * 60 * 60 * 1000);

const USERS = [
  { name: "[DÉMO] DJ Nova", email: `nova@${DEMO_DOMAIN}`, role: "dj",
    profile: { artistName: "DJ Nova", bio: "Profil de démonstration — DJ house et afro, résidences club et rooftops. (Compte fictif pour tester DeckLab.)", country: "France", city: "Paris", activityZone: "Île-de-France, déplacements Europe", musicStyles: ["house", "afro", "disco"], experienceYears: 8, gear: "CDJ-3000, DJM-A9, Serato", availability: "Vendredis et samedis", rateIndicative: "à partir de 400 €", willTravel: true, demoMixes: ["https://soundcloud.com/exemple-demo"], socials: { instagram: "https://instagram.com/exemple" } } },
  { name: "[DÉMO] Léa Pulse", email: `lea@${DEMO_DOMAIN}`, role: "dj",
    profile: { artistName: "Léa Pulse", bio: "Profil de démonstration — techno mélodique et progressive. (Compte fictif.)", country: "Nouvelle-Calédonie", city: "Nouméa", activityZone: "Nouméa et grand Sud", musicStyles: ["techno", "melodic techno"], experienceYears: 4, gear: "XDJ-RX3, Rekordbox", availability: "Week-ends et vacances", rateIndicative: "à partir de 250 €", willTravel: false } },
  { name: "[DÉMO] Marco Deck", email: `marco@${DEMO_DOMAIN}`, role: "dj",
    profile: { artistName: "Marco Deck", bio: "Profil de démonstration — open format, mariages et events corporate. (Compte fictif.)", country: "France", city: "Lyon", musicStyles: ["open format", "hip-hop", "latino"], experienceYears: 12, gear: "Platines vinyle + Serato DVS", rateIndicative: "sur devis", willTravel: true } },
  { name: "[DÉMO] Pro Club Horizon", email: `club@${DEMO_DOMAIN}`, role: "pro" },
  { name: "[DÉMO] Pro Events Pacific", email: `events@${DEMO_DOMAIN}`, role: "pro" },
];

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

  console.log(`\n✅ Démo prête. Comptes : *@${DEMO_DOMAIN} / mot de passe : ${PASSWORD}`);
  console.log("   Purge complète avant mise en production réelle : npm run demo:destroy");
  process.exit(0);
} catch (error) {
  console.error(`Erreur : ${error.message}`);
  process.exit(1);
}
