import Review, { REVIEW_CRITERIA } from "../models/ReviewModel.js";
import Venue from "../models/VenueModel.js";
import Gig from "../models/GigModel.js";
import Application from "../models/ApplicationModel.js";
import Setting from "../models/SettingModel.js";

// Service des avis professionnels (DEC-034) : agrégats de fiche, vérification
// de prestation via le Booking, interrupteur global de prudence juridique.

// Interrupteur « avis activés » (clé Paramètres admin `reviews.enabled`).
// Absent = activé ; le propriétaire décidera de l'ouverture publique après
// étude de conformité (CLAUDE.md §5.7).
export const areReviewsEnabled = async () => {
  const setting = await Setting.findOne({ key: "reviews.enabled" });
  if (!setting) return true;
  return setting.value !== false && setting.value !== "false";
};

// Prestation vérifiée : le DJ a une candidature ACCEPTÉE sur une offre de cet
// établissement via DeckLab.
export const findVerifiedApplication = async (userId, venueId) => {
  const gigIds = await Gig.find({ venue: venueId }).distinct("_id");
  if (!gigIds.length) return null;
  return Application.findOne({
    dj: userId,
    gig: { $in: gigIds },
    status: "accepted",
  }).select("_id");
};

// Recalcule les agrégats portés par la fiche : moyenne, nombre, fiabilité de
// paiement (% d'expériences « payé comme convenu » parmi celles renseignées).
export const recomputeVenueStats = async (venueId) => {
  const [agg] = await Review.aggregate([
    { $match: { venue: venueId, status: "published" } },
    {
      $group: {
        _id: null,
        count: { $sum: 1 },
        avg: { $avg: "$rating" },
        paymentTotal: {
          $sum: {
            $cond: [{ $ne: ["$payment.status", "not_specified"] }, 1, 0],
          },
        },
        paymentOk: {
          $sum: { $cond: [{ $eq: ["$payment.status", "as_agreed"] }, 1, 0] },
        },
      },
    },
  ]);

  const stats = agg
    ? {
        count: agg.count,
        avg: Math.round(agg.avg * 10) / 10,
        paymentCount: agg.paymentTotal,
        paymentOkPct:
          agg.paymentTotal > 0
            ? Math.round((agg.paymentOk / agg.paymentTotal) * 100)
            : null,
      }
    : { count: 0, avg: null, paymentCount: 0, paymentOkPct: null };

  await Venue.updateOne({ _id: venueId }, { reviewStats: stats });
  return stats;
};

// Moyennes par critère détaillé (affichées quand il y a assez de données).
export const criteriaAverages = async (venueId) => {
  const group = { _id: null };
  REVIEW_CRITERIA.forEach((c) => {
    group[`${c}Avg`] = { $avg: `$criteria.${c}` };
    group[`${c}Count`] = {
      $sum: { $cond: [{ $ifNull: [`$criteria.${c}`, false] }, 1, 0] },
    };
  });
  const [agg] = await Review.aggregate([
    { $match: { venue: venueId, status: "published" } },
    { $group: group },
  ]);
  if (!agg) return {};
  const out = {};
  REVIEW_CRITERIA.forEach((c) => {
    if (agg[`${c}Count`] >= 2) {
      out[c] = {
        avg: Math.round(agg[`${c}Avg`] * 10) / 10,
        count: agg[`${c}Count`],
      };
    }
  });
  return out;
};
