// controllers/marketController.js — marketplace de matériel d'occasion
// entre membres (IDEA-045). Mise en relation UNIQUEMENT : contact via la
// messagerie, aucun paiement géré. Gratuit : 1 annonce active ; compte
// payant (ou pro/équipe) : illimité. Modération : suppression admin,
// signalements existants.
import asyncHandler from "../middleware/asyncHandler.js";
import Listing, { LISTING_CATEGORIES, LISTING_CONDITIONS } from "../models/ListingModel.js";
import { hasPaidCommunity } from "./communityController.js";

const PAGE_SIZE = 12;

const publicSeller = (seller) => ({
  _id: seller?._id,
  name: seller?.profile?.artistName || seller?.name || "Membre",
  avatar: seller?.avatar,
  isProfilePublic: Boolean(seller?.isProfilePublic),
});

const shapeListing = (listing) => ({
  _id: listing._id,
  title: listing.title,
  description: listing.description,
  priceEur: listing.priceEur,
  category: listing.category,
  condition: listing.condition,
  city: listing.city,
  country: listing.country,
  photos: listing.photos,
  status: listing.status,
  createdAt: listing.createdAt,
  seller: publicSeller(listing.seller),
});

// @desc    Annonces actives (filtres : texte, catégorie, prix max)
// @route   GET /api/market?search=&category=&maxPrice=&page=
// @access  Public
const getListings = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const filter = { status: "active" };
  const search = String(req.query.search || "").trim().slice(0, 80);
  if (search) {
    const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ title: rx }, { description: rx }];
  }
  if (LISTING_CATEGORIES.includes(req.query.category)) filter.category = req.query.category;
  const maxPrice = Number(req.query.maxPrice);
  if (maxPrice > 0) filter.priceEur = { $lte: maxPrice };

  const [total, listings] = await Promise.all([
    Listing.countDocuments(filter),
    Listing.find(filter)
      .populate("seller", "name avatar profile.artistName isProfilePublic")
      .sort({ createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE),
  ]);
  res.json({
    page,
    pages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    total,
    listings: listings.map(shapeListing),
  });
});

// @desc    Détail d'une annonce
// @route   GET /api/market/:id
// @access  Public
const getListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id).populate(
    "seller",
    "name avatar profile.artistName isProfilePublic"
  );
  if (!listing) {
    res.status(404);
    throw new Error("Annonce introuvable");
  }
  res.json(shapeListing(listing));
});

// @desc    Mes annonces (actives et vendues)
// @route   GET /api/market/mine/list
// @access  Privé
const getMyListings = asyncHandler(async (req, res) => {
  const listings = await Listing.find({ seller: req.user._id }).sort({ createdAt: -1 });
  res.json(listings);
});

// @desc    Publier une annonce (gratuit : 1 active max — règle IDEA-045)
// @route   POST /api/market
// @access  Privé
const createListing = asyncHandler(async (req, res) => {
  if (!hasPaidCommunity(req.user)) {
    const active = await Listing.countDocuments({ seller: req.user._id, status: "active" });
    if (active >= 1) {
      res.status(403);
      throw new Error(
        "Compte gratuit : 1 annonce active maximum — marquez-la vendue ou passez à une offre payante"
      );
    }
  }
  const photos = (Array.isArray(req.body.photos) ? req.body.photos : [])
    .filter((p) => /^\/uploads\/market\/[\w.-]+$/.test(String(p)))
    .slice(0, 4);
  const listing = await Listing.create({
    seller: req.user._id,
    title: String(req.body.title || "").trim().slice(0, 120),
    description: String(req.body.description || "").trim().slice(0, 2000),
    priceEur: Math.max(0, Number(req.body.priceEur) || 0),
    category: LISTING_CATEGORIES.includes(req.body.category) ? req.body.category : "other",
    condition: LISTING_CONDITIONS.includes(req.body.condition) ? req.body.condition : "good",
    city: String(req.body.city || "").trim().slice(0, 80),
    country: String(req.body.country || "").trim().slice(0, 80),
    photos,
  });
  res.status(201).json(listing);
});

// @desc    Marquer vendue / supprimer (vendeur ou modération)
// @route   PUT|DELETE /api/market/:id
// @access  Privé (vendeur / admin)
const canManage = (user, listing) =>
  String(listing.seller) === String(user._id) ||
  ["moderateur", "admin", "superadmin"].includes(user.role);

const updateListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) {
    res.status(404);
    throw new Error("Annonce introuvable");
  }
  if (!canManage(req.user, listing)) {
    res.status(403);
    throw new Error("Cette annonce ne vous appartient pas");
  }
  if (["active", "sold"].includes(req.body.status)) listing.status = req.body.status;
  if (req.body.priceEur !== undefined) {
    listing.priceEur = Math.max(0, Number(req.body.priceEur) || 0);
  }
  await listing.save();
  res.json(listing);
});

const deleteListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) {
    res.status(404);
    throw new Error("Annonce introuvable");
  }
  if (!canManage(req.user, listing)) {
    res.status(403);
    throw new Error("Cette annonce ne vous appartient pas");
  }
  await listing.deleteOne();
  res.json({ message: "Annonce supprimée" });
});

// @desc    Photo d'annonce
// @route   POST /api/market/upload
// @access  Privé
const uploadListingPhoto = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("Aucun fichier reçu");
  }
  res.status(201).json({ photo: `/uploads/market/${req.file.filename}` });
});

export {
  getListings,
  getListing,
  getMyListings,
  createListing,
  updateListing,
  deleteListing,
  uploadListingPhoto,
};
