// screens/HomeScreen/HomeScreen.jsx
// Homepage publique — les 12 sections dans l'ordre imposé (CLAUDE.md §11) :
// 1 Hero · 2-8 modules (Academy, Tools, Library, Discovery, Set Builder, Map,
// Booking) · 9 établissements · 10 offres · 11 inscription · 12 footer (layout).
import homeModules from "../../config/homeModules";
import Hero from "./sections/Hero";
import ModuleSection from "./sections/ModuleSection";
import ProSection from "./sections/ProSection";
import PricingSection from "./sections/PricingSection";
import SignupCta from "./sections/SignupCta";

const HomeScreen = () => (
  <>
    <Hero />
    {homeModules.map((module, index) => (
      <ModuleSection key={module.key} module={module} index={index} />
    ))}
    <ProSection />
    <PricingSection />
    <SignupCta />
  </>
);

export default HomeScreen;
