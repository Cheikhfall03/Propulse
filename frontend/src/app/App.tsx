import { useEffect, useState } from "react";
import { Toaster } from "sonner";
import { AnimatePresence } from "motion/react";

import { Header } from "./components/Header";
import { WelcomeBanner } from "./components/WelcomeBanner";
import { StatsBar } from "./components/StatsBar";
import { ProfileOverview } from "./components/ProfileOverview";
import { OpportunitiesSection } from "./components/OpportunitiesSection";
import { MilestoneTimeline } from "./components/MilestoneTimeline";
import { AuthModal } from "./components/AuthModal";
import { fetchCurrentProfile } from "../lib/api";
import type { Profile } from "../lib/types";

export default function App() {
  const [profile, setProfile]             = useState<Profile | null>(null);
  const [loading, setLoading]             = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const loadProfile = () => {
    setLoading(true);
    fetchCurrentProfile()
      .then(setProfile)
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  };

  const refreshProfile = () => {
    fetchCurrentProfile().then(setProfile).catch(() => null);
  };

  useEffect(() => {
    loadProfile();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4">
        <div className="size-12 border-4 border-accent border-t-transparent rounded-full animate-spin" />
        <p className="text-muted-foreground font-medium">Chargement de ProPulse…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Toast global — toutes les erreurs API s'affichent ici */}
      <Toaster position="top-right" richColors closeButton />

      <Header
        profile={profile}
        onLoginClick={() => setShowAuthModal(true)}
        onLogoutSuccess={() => setProfile(null)}
      />

      <AnimatePresence>
        {showAuthModal && (
          <AuthModal
            onClose={() => setShowAuthModal(false)}
            onAuthSuccess={loadProfile}
          />
        )}
      </AnimatePresence>

      <main className="max-w-[1400px] mx-auto px-6 py-8">
        {!profile ? (
          <div className="min-h-[60vh] flex flex-col items-center justify-center text-center">
            <h2 className="text-4xl font-bold mb-4">
              Propulsez votre carrière dès maintenant
            </h2>
            <p className="text-xl text-muted-foreground max-w-lg mb-8">
              Connectez-vous pour formaliser vos compétences grâce à l'IA et accéder
              à des opportunités sur mesure au Sénégal.
            </p>
            <button
              onClick={() => setShowAuthModal(true)}
              className="px-8 py-4 bg-accent text-accent-foreground rounded-2xl font-bold text-lg hover:opacity-90 transition-opacity shadow-lg shadow-accent/20"
            >
              Démarrer l'aventure
            </button>
          </div>
        ) : (
          <>
            <div id="welcome">
              <WelcomeBanner name={profile.full_name} />
            </div>

            <StatsBar profile={profile} />

            <div id="profile" className="scroll-mt-24">
              <ProfileOverview profile={profile} onProfileUpdate={refreshProfile} />
            </div>

            <div id="opportunities" className="scroll-mt-24">
              <OpportunitiesSection profile={profile} onRefresh={refreshProfile} />
            </div>

            <div id="achievements" className="scroll-mt-24">
              <MilestoneTimeline
                pathways={profile.pathways ?? []}
                onUpdate={refreshProfile}
              />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
