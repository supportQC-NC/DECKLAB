// src/index.js
import React from "react";
import ReactDOM from "react-dom/client";
import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
} from "react-router-dom";
import { Provider } from "react-redux";
import store from "./store";
import "./config/i18n"; // initialise i18next avant le premier rendu
import "./index.scss";
import App from "./App";

import HomeScreen from "./screens/HomeScreen/HomeScreen";
import RegisterScreen from "./screens/auth/RegisterScreen";
import LoginScreen from "./screens/auth/LoginScreen";
import VerifyEmailScreen from "./screens/auth/VerifyEmailScreen";
import ForgotPasswordScreen from "./screens/auth/ForgotPasswordScreen";
import ResetPasswordScreen from "./screens/auth/ResetPasswordScreen";
import ProfileScreen from "./screens/auth/ProfileScreen";
import PrivateRoute from "./components/Private/PrivateRoute";
import AdminRoute from "./components/Private/AdminRoute";
import AdminLayout from "./components/Admin/AdminLayout";
import AdminDashboardScreen from "./screens/admin/AdminDashboardScreen";
import AdminUsersScreen from "./screens/admin/AdminUsersScreen";
import AdminSettingsScreen from "./screens/admin/AdminSettingsScreen";
import AdminLogsScreen from "./screens/admin/AdminLogsScreen";
import AdminArticlesScreen from "./screens/admin/AdminArticlesScreen";
import AdminCategoriesScreen from "./screens/admin/AdminCategoriesScreen";
import BlogScreen from "./screens/blog/BlogScreen";
import ArticleScreen from "./screens/blog/ArticleScreen";
import ProRoute from "./components/Private/ProRoute";
import MapScreen from "./screens/map/MapScreen";
import ToolsScreen from "./screens/tools/ToolsScreen";
import TapBpmTool from "./screens/tools/TapBpmTool";
import CamelotWheelTool from "./screens/tools/CamelotWheelTool";
import PitchTool from "./screens/tools/PitchTool";
import BarsTool from "./screens/tools/BarsTool";
import MetronomeTool from "./screens/tools/MetronomeTool";
import ConverterTool from "./screens/tools/ConverterTool";
import SamplerTool from "./screens/tools/SamplerTool";
import NormalizeTool from "./screens/tools/NormalizeTool";
import PlaylistTool from "./screens/tools/PlaylistTool";
import RoutineTool from "./screens/tools/RoutineTool";
import StemsTool from "./screens/tools/StemsTool";
import BpmDetectTool from "./screens/tools/BpmDetectTool";
import KeyDetectTool from "./screens/tools/KeyDetectTool";
import KeysTool from "./screens/tools/KeysTool";
import TracklistTool from "./screens/tools/TracklistTool";
import SetTimerTool from "./screens/tools/SetTimerTool";
import LoudnessTool from "./screens/tools/LoudnessTool";
import FeeTool from "./screens/tools/FeeTool";
import LibraryTool from "./screens/tools/LibraryTool";
import SetBuilderScreen from "./screens/ai/SetBuilderScreen";
import MixAnalyzerScreen from "./screens/ai/MixAnalyzerScreen";
import CoachScreen from "./screens/ai/CoachScreen";
import AcademyScreen from "./screens/academy/AcademyScreen";
import CourseScreen from "./screens/academy/CourseScreen";
import LessonScreen from "./screens/academy/LessonScreen";
import AdminCoursesScreen from "./screens/admin/AdminCoursesScreen";
import BookingScreen from "./screens/booking/BookingScreen";
import GigScreen from "./screens/booking/GigScreen";
import DjProfileScreen from "./screens/booking/DjProfileScreen";
import ProGigsScreen from "./screens/pro/ProGigsScreen";
import PaymentResultScreen from "./screens/payments/PaymentResultScreen";
import DiscoveryScreen from "./screens/discovery/DiscoveryScreen";
import AdminDiscoveryScreen from "./screens/admin/AdminDiscoveryScreen";
import MessagesScreen from "./screens/messages/MessagesScreen";
import NotificationsScreen from "./screens/notifications/NotificationsScreen";
import NotFoundScreen from "./screens/NotFound/NotFoundScreen";
import RouteErrorScreen from "./screens/NotFound/RouteErrorScreen";
import ProVenuesScreen from "./screens/pro/ProVenuesScreen";
import AdminVenuesScreen from "./screens/admin/AdminVenuesScreen";
import AdminClaimsScreen from "./screens/admin/AdminClaimsScreen";
import AdminReportsScreen from "./screens/admin/AdminReportsScreen";
import AdminReviewsScreen from "./screens/admin/AdminReviewsScreen";
import AdminNewsletterScreen from "./screens/admin/AdminNewsletterScreen";
import LegalScreen from "./screens/legal/LegalScreen";
import EpkScreen from "./screens/epk/EpkScreen";
import ContestScreen from "./screens/contest/ContestScreen";
import AdminContestsScreen from "./screens/admin/AdminContestsScreen";
import PartyScreen from "./screens/party/PartyScreen";
import PartyHostScreen from "./screens/party/PartyHostScreen";
import BoothScreen from "./screens/party/BoothScreen";
import AdminPlansScreen from "./screens/admin/AdminPlansScreen";

// Les écrans passeront en chargement à la demande (React.lazy) quand leur
// nombre le justifiera — même motif que le projet de référence.

const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      {/* Page publique Live Requests (DEC-044) : HORS layout (ni header ni
          footer) — le public de la soirée n'a besoin que de l'essentiel. */}
      <Route path="/p/:code" element={<PartyScreen />} />
      <Route path="/" element={<App />} errorElement={<RouteErrorScreen />}>
      <Route index element={<HomeScreen />} />
      <Route path="map" element={<MapScreen />} />
      <Route path="discovery" element={<DiscoveryScreen />} />
      <Route path="booking" element={<BookingScreen />} />
      <Route path="booking/:id" element={<GigScreen />} />
      <Route path="dj/:id" element={<DjProfileScreen />} />
      <Route path="epk/:id" element={<EpkScreen />} />
      <Route path="academy" element={<AcademyScreen />} />
      <Route path="academy/:slug" element={<CourseScreen />} />
      <Route path="academy/:slug/:index" element={<LessonScreen />} />
      <Route path="tools" element={<ToolsScreen />} />
      <Route path="tools/tap-bpm" element={<TapBpmTool />} />
      <Route path="tools/camelot" element={<CamelotWheelTool />} />
      <Route path="tools/pitch" element={<PitchTool />} />
      <Route path="tools/bars" element={<BarsTool />} />
      <Route path="tools/metronome" element={<MetronomeTool />} />
      <Route path="tools/converter" element={<ConverterTool />} />
      <Route path="tools/sampler" element={<SamplerTool />} />
      <Route path="tools/normalize" element={<NormalizeTool />} />
      <Route path="tools/playlists" element={<PlaylistTool />} />
      <Route path="tools/routines" element={<RoutineTool />} />
      <Route path="tools/bpm-detect" element={<BpmDetectTool />} />
      <Route path="tools/key-detect" element={<KeyDetectTool />} />
      <Route path="tools/keys" element={<KeysTool />} />
      <Route path="tools/tracklist" element={<TracklistTool />} />
      <Route path="tools/settimer" element={<SetTimerTool />} />
      <Route path="tools/loudness" element={<LoudnessTool />} />
      <Route path="tools/fee" element={<FeeTool />} />
      <Route path="tools/library" element={<LibraryTool />} />
      <Route path="legal/:doc" element={<LegalScreen />} />
      <Route path="contest" element={<ContestScreen />} />
      <Route path="blog" element={<BlogScreen />} />
      <Route path="blog/:slug" element={<ArticleScreen />} />
      <Route path="register" element={<RegisterScreen />} />
      <Route path="login" element={<LoginScreen />} />
      <Route path="verify-email/:token" element={<VerifyEmailScreen />} />
      <Route path="forgot-password" element={<ForgotPasswordScreen />} />
      <Route path="reset-password/:token" element={<ResetPasswordScreen />} />
      <Route element={<PrivateRoute />}>
        <Route path="profile" element={<ProfileScreen />} />
        <Route path="set-builder" element={<SetBuilderScreen />} />
        <Route path="mix-analyzer" element={<MixAnalyzerScreen />} />
        <Route path="coach" element={<CoachScreen />} />
        <Route path="party" element={<PartyHostScreen />} />
        <Route path="booth" element={<BoothScreen />} />
        <Route path="tools/stems" element={<StemsTool />} />
        <Route path="payment/result" element={<PaymentResultScreen />} />
        <Route path="messages" element={<MessagesScreen />} />
        <Route path="notifications" element={<NotificationsScreen />} />
      </Route>
      <Route element={<ProRoute />}>
        <Route path="pro/etablissements" element={<ProVenuesScreen />} />
        <Route path="pro/offres" element={<ProGigsScreen />} />
      </Route>
      <Route element={<AdminRoute />}>
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboardScreen />} />
          <Route path="users" element={<AdminUsersScreen />} />
          <Route path="articles" element={<AdminArticlesScreen />} />
          <Route path="categories" element={<AdminCategoriesScreen />} />
          <Route path="venues" element={<AdminVenuesScreen />} />
          <Route path="claims" element={<AdminClaimsScreen />} />
          <Route path="reviews" element={<AdminReviewsScreen />} />
          <Route path="reports" element={<AdminReportsScreen />} />
          <Route path="newsletter" element={<AdminNewsletterScreen />} />
          <Route path="contests" element={<AdminContestsScreen />} />
          <Route path="plans" element={<AdminPlansScreen />} />
          <Route path="courses" element={<AdminCoursesScreen />} />
          <Route path="discovery" element={<AdminDiscoveryScreen />} />
          <Route path="settings" element={<AdminSettingsScreen />} />
          <Route path="logs" element={<AdminLogsScreen />} />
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
