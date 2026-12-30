// src/index.js — routeur avec CODE-SPLITTING (IDEA-046) : chaque écran est
// chargé à la demande (React.lazy), le loader platine sert de transition.
// Restent chargés d'emblée : App (layout), HomeScreen (vitesse d'atterrissage),
// les gardes de routes et les écrans d'erreur (minuscules).
import React, { lazy, Suspense } from "react";
import ReactDOM from "react-dom/client";
import {
  createBrowserRouter,
  createRoutesFromElements,
  Navigate,
  Route,
  RouterProvider,
} from "react-router-dom";
import { Provider } from "react-redux";
import store from "./store";
import "./config/i18n"; // initialise i18next avant le premier rendu
import "./index.scss";
import App from "./App";

import HomeScreen from "./screens/HomeScreen/HomeScreen";
import PrivateRoute from "./components/Private/PrivateRoute";
import AdminRoute from "./components/Private/AdminRoute";
import ProRoute from "./components/Private/ProRoute";
import NotFoundScreen from "./screens/NotFound/NotFoundScreen";
import RouteErrorScreen from "./screens/NotFound/RouteErrorScreen";
import WaveLoader from "./components/common/WaveLoader/WaveLoader";

// Transition de chargement d'écran (loader platine).
const ScreenLoader = () => (
  <div style={{ minHeight: "60vh", display: "grid", placeItems: "center", paddingTop: 110 }}>
    <WaveLoader />
  </div>
);

// Fabrique un élément paresseux enveloppé de son Suspense.
const L = (factory) => {
  const Component = lazy(factory);
  return (
    <Suspense fallback={<ScreenLoader />}>
      <Component />
    </Suspense>
  );
};

const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      {/* Pages publiques Live Requests (DEC-044/055) : HORS layout. */}
      <Route path="/p/:code" element={L(() => import("./screens/party/PartyScreen"))} />
      <Route path="/p/:code/screen" element={L(() => import("./screens/party/PartyDisplayScreen"))} />

      <Route path="/" element={<App />} errorElement={<RouteErrorScreen />}>
        <Route index element={<HomeScreen />} />
        <Route path="pricing" element={L(() => import("./screens/pricing/PricingScreen"))} />
        <Route path="scene" element={L(() => import("./screens/scene/SceneScreen"))} />
        <Route path="scene/:country/:city" element={L(() => import("./screens/scene/SceneCityScreen"))} />
        <Route path="radio" element={L(() => import("./screens/radio/RadioScreen"))} />
        <Route path="features/:key" element={L(() => import("./screens/features/FeatureScreen"))} />
        <Route path="library" element={L(() => import("./screens/library/LibraryManagerScreen"))} />
        <Route path="guide-etablissements" element={L(() => import("./screens/proguide/ProGuideScreen"))} />
        <Route path="map" element={L(() => import("./screens/map/MapScreen"))} />
        <Route path="discovery" element={L(() => import("./screens/discovery/DiscoveryScreen"))} />
        <Route path="booking" element={L(() => import("./screens/booking/BookingScreen"))} />
        <Route path="booking/:id" element={L(() => import("./screens/booking/GigScreen"))} />
        <Route path="djs" element={L(() => import("./screens/booking/DjDirectoryScreen"))} />
        <Route path="dj/:id" element={L(() => import("./screens/booking/DjProfileScreen"))} />
        <Route path="epk/:id" element={L(() => import("./screens/epk/EpkScreen"))} />
        <Route path="academy" element={L(() => import("./screens/academy/AcademyScreen"))} />
        <Route path="academy/:slug" element={L(() => import("./screens/academy/CourseScreen"))} />
        <Route path="academy/:slug/:index" element={L(() => import("./screens/academy/LessonScreen"))} />
        <Route path="verify-certificate/:certId" element={L(() => import("./screens/academy/VerifyCertificateScreen"))} />
        <Route path="tools" element={L(() => import("./screens/tools/ToolsScreen"))} />
        <Route path="tools/tap-bpm" element={L(() => import("./screens/tools/TapBpmTool"))} />
        <Route path="tools/camelot" element={L(() => import("./screens/tools/CamelotWheelTool"))} />
        <Route path="tools/pitch" element={L(() => import("./screens/tools/PitchTool"))} />
        <Route path="tools/bars" element={L(() => import("./screens/tools/BarsTool"))} />
        <Route path="tools/metronome" element={L(() => import("./screens/tools/MetronomeTool"))} />
        <Route path="tools/converter" element={L(() => import("./screens/tools/ConverterTool"))} />
        <Route path="tools/sampler" element={L(() => import("./screens/tools/SamplerTool"))} />
        {/* DEC-077 : outils redondants avec Rekordbox/Serato retirés — les
            anciennes URLs redirigent vers l'analyseur de bibliothèque (fusion)
            ou le hub (normalisation retirée). */}
        <Route path="tools/normalize" element={<Navigate to="/tools" replace />} />
        <Route path="tools/playlists" element={<Navigate to="/tools/library" replace />} />
        <Route path="tools/routines" element={L(() => import("./screens/tools/RoutineTool"))} />
        <Route path="tools/bpm-detect" element={<Navigate to="/tools/library" replace />} />
        <Route path="tools/key-detect" element={<Navigate to="/tools/library" replace />} />
        <Route path="tools/keys" element={L(() => import("./screens/tools/KeysTool"))} />
        <Route path="tools/tracklist" element={L(() => import("./screens/tools/TracklistTool"))} />
        <Route path="tools/settimer" element={L(() => import("./screens/tools/SetTimerTool"))} />
        <Route path="tools/loudness" element={L(() => import("./screens/tools/LoudnessTool"))} />
        <Route path="tools/fee" element={L(() => import("./screens/tools/FeeTool"))} />
        <Route path="tools/library" element={L(() => import("./screens/tools/LibraryTool"))} />
        <Route path="resources" element={L(() => import("./screens/resources/ResourcesScreen"))} />
        <Route path="equipment" element={L(() => import("./screens/equipment/EquipmentScreen"))} />
        <Route path="equipment/:slug" element={L(() => import("./screens/equipment/EquipmentDetailScreen"))} />
        <Route path="promo" element={L(() => import("./screens/promo/PromoStudioScreen"))} />
        <Route path="r/:slug" element={L(() => import("./screens/promo/ReleaseLinkScreen"))} />
        <Route path="market" element={L(() => import("./screens/market/MarketScreen"))} />
        <Route
          path="market/:id"
          element={L(() =>
            import("./screens/market/MarketScreen").then((m) => ({
              default: m.MarketListingScreen,
            }))
          )}
        />
        <Route path="legal/:doc" element={L(() => import("./screens/legal/LegalScreen"))} />
        <Route path="contest" element={L(() => import("./screens/contest/ContestScreen"))} />
        <Route path="blog" element={L(() => import("./screens/blog/BlogScreen"))} />
        <Route path="blog/:slug" element={L(() => import("./screens/blog/ArticleScreen"))} />
        <Route path="register" element={L(() => import("./screens/auth/RegisterScreen"))} />
        <Route path="login" element={L(() => import("./screens/auth/LoginScreen"))} />
        <Route path="verify-email/:token" element={L(() => import("./screens/auth/VerifyEmailScreen"))} />
        <Route path="forgot-password" element={L(() => import("./screens/auth/ForgotPasswordScreen"))} />
        <Route path="reset-password/:token" element={L(() => import("./screens/auth/ResetPasswordScreen"))} />

        <Route element={<PrivateRoute />}>
          <Route path="dashboard" element={L(() => import("./screens/dashboard/DashboardScreen"))} />
          <Route path="profile" element={L(() => import("./screens/auth/ProfileScreen"))} />
          <Route path="set-builder" element={L(() => import("./screens/ai/SetBuilderScreen"))} />
          <Route path="mashup" element={L(() => import("./screens/ai/MashupScreen"))} />
          <Route path="academy/training" element={L(() => import("./screens/academy/TrainingScreen"))} />
          <Route path="mix-analyzer" element={L(() => import("./screens/ai/MixAnalyzerScreen"))} />
          <Route path="coach" element={L(() => import("./screens/ai/CoachScreen"))} />
          <Route path="community" element={L(() => import("./screens/community/CommunityScreen"))} />
          <Route path="calendar" element={L(() => import("./screens/calendar/CalendarScreen"))} />
          <Route path="wrapped" element={L(() => import("./screens/wrapped/WrappedScreen"))} />
          <Route path="party" element={L(() => import("./screens/party/PartyHostScreen"))} />
          <Route path="booth" element={L(() => import("./screens/party/BoothScreen"))} />
          <Route path="tools/stems" element={L(() => import("./screens/tools/StemsTool"))} />
          <Route path="payment/result" element={L(() => import("./screens/payments/PaymentResultScreen"))} />
          <Route path="invoice/:reference" element={L(() => import("./screens/payments/InvoiceScreen"))} />
          <Route path="certificate/:slug" element={L(() => import("./screens/academy/CertificateScreen"))} />
          <Route path="messages" element={L(() => import("./screens/messages/MessagesScreen"))} />
          <Route path="notifications" element={L(() => import("./screens/notifications/NotificationsScreen"))} />
        </Route>

        <Route element={<ProRoute />}>
          <Route path="pro" element={L(() => import("./screens/pro/ProDashboardScreen"))} />
          <Route path="pro/etablissements" element={L(() => import("./screens/pro/ProVenuesScreen"))} />
          <Route path="pro/offres" element={L(() => import("./screens/pro/ProGigsScreen"))} />
        </Route>

        <Route element={<AdminRoute />}>
          <Route path="admin" element={L(() => import("./components/Admin/AdminLayout"))}>
            <Route index element={L(() => import("./screens/admin/AdminDashboardScreen"))} />
            <Route path="users" element={L(() => import("./screens/admin/AdminUsersScreen"))} />
            <Route path="articles" element={L(() => import("./screens/admin/AdminArticlesScreen"))} />
            <Route path="categories" element={L(() => import("./screens/admin/AdminCategoriesScreen"))} />
            <Route path="venues" element={L(() => import("./screens/admin/AdminVenuesScreen"))} />
            <Route path="claims" element={L(() => import("./screens/admin/AdminClaimsScreen"))} />
            <Route path="reviews" element={L(() => import("./screens/admin/AdminReviewsScreen"))} />
            <Route path="reports" element={L(() => import("./screens/admin/AdminReportsScreen"))} />
            <Route path="newsletter" element={L(() => import("./screens/admin/AdminNewsletterScreen"))} />
            <Route path="contests" element={L(() => import("./screens/admin/AdminContestsScreen"))} />
            <Route path="plans" element={L(() => import("./screens/admin/AdminPlansScreen"))} />
            <Route path="courses" element={L(() => import("./screens/admin/AdminCoursesScreen"))} />
            <Route path="discovery" element={L(() => import("./screens/admin/AdminDiscoveryScreen"))} />
            <Route path="resources" element={L(() => import("./screens/admin/AdminResourcesScreen"))} />
            <Route path="promo" element={L(() => import("./screens/admin/AdminPromoTargetsScreen"))} />
            <Route path="sponsor" element={L(() => import("./screens/admin/AdminSponsorScreen"))} />
            <Route path="equipment" element={L(() => import("./screens/admin/AdminEquipmentScreen"))} />
            <Route path="gigs" element={L(() => import("./screens/admin/AdminGigsScreen"))} />
            <Route path="revenue" element={L(() => import("./screens/admin/AdminRevenueScreen"))} />
            <Route path="settings" element={L(() => import("./screens/admin/AdminSettingsScreen"))} />
            <Route path="health" element={L(() => import("./screens/admin/AdminHealthScreen"))} />
            <Route path="logs" element={L(() => import("./screens/admin/AdminLogsScreen"))} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundScreen />} />
      </Route>
    </>
  )
);

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>
  </React.StrictMode>
);

// PWA (DEC-041) : service worker enregistré en PRODUCTION uniquement
// (en dev, il fausserait le rechargement à chaud).
if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}
