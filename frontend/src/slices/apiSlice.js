// src/slices/apiSlice.js
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { BASE_URL } from "../constants";

export const apiSlice = createApi({
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
    credentials: "include", // Important pour les cookies JWT (PHASE 2)
    // Erreurs bilingues (IDEA-052) : le serveur traduit ses messages d'erreur
    // selon la langue choisie dans l'interface (clé i18next).
    prepareHeaders: (headers) => {
      try {
        headers.set("x-lang", (window.localStorage.getItem("i18nextLng") || "fr").slice(0, 2));
      } catch {
        /* stockage indisponible */
      }
      return headers;
    },
  }),
  // Un tag par domaine fonctionnel, ajouté au fil des phases validées.
  tagTypes: ["Health", "User", "AdminStats", "AdminUsers", "Settings", "AdminLogs", "Articles", "AdminArticles", "Categories", "MyVenues", "MyClaims", "AdminVenues", "AdminClaims", "Reports", "Plans", "AdminPlans", "Courses", "AdminCourses", "Progress", "Gigs", "MyApplications", "ProGigs", "GigApplications", "Payments", "Resources", "AdminResources", "Notifications", "Conversations", "Thread", "Follows", "Config", "StemJobs", "Reviews", "AdminReviews", "Credits", "Newsletter", "Party", "Gamify", "Contest", "Sessions", "Promos", "Feed", "Friends", "SavedSearches", "Crews", "Listings", "Calendar", "ResourceLinks", "ResourceTags", "AdminResourceLinks", "MyResourceProposals", "ResourceCollections", "PromoTargets", "PromoCampaigns", "PromoPlans", "PromoSocial", "PromoSmtp", "PromoTemplates", "Sponsor", "AdminSponsor", "PushPrefs", "Equipment", "AdminEquipment", "AdminGigs", "EquipmentReviews"],
  endpoints: (builder) => ({}),
});
