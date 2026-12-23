// screens/HomeScreen/HomeScreen.jsx
// Homepage publique — refonte « vendeuse » : hero émotionnel, trois promesses,
// vitrine compacte des modules (ordre imposé CLAUDE.md §11 conservé), mise en
// scène de l'essai gratuit, puis établissements, offres, newsletter, CTA.
import Hero from "./sections/Hero";
import DreamsSection from "./sections/DreamsSection";
import ShowcaseSection from "./sections/ShowcaseSection";
import TrialSection from "./sections/TrialSection";
import ProSection from "./sections/ProSection";
import PricingSection from "./sections/PricingSection";
import NewsletterSection from "./sections/NewsletterSection";
import SignupCta from "./sections/SignupCta";

const HomeScreen = () => (
  <>
    <Hero />
    <DreamsSection />
    <ShowcaseSection />
    <TrialSection />
    <ProSection />
    <PricingSection />
    <NewsletterSection />
    <SignupCta />
  </>
);

export default HomeScreen;
