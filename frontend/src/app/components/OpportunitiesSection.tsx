import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Sparkles, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { OpportunityCard } from "./OpportunityCard";
import { searchJobsWithPolling } from "../../lib/api";
import type { Profile, Opportunity, TaskStatus } from "../../lib/types";

interface OpportunitiesSectionProps {
  profile: Profile;
  onRefresh: () => void;
}

const STATUS_LABELS: Record<TaskStatus, string> = {
  PENDING:  "En attente de démarrage…",
  STARTED:  "Le Scout explore le web…",
  RETRY:    "Nouvelle tentative…",
  SUCCESS:  "Recherche terminée !",
  FAILURE:  "La recherche a échoué.",
};

export function OpportunitiesSection({ profile, onRefresh }: OpportunitiesSectionProps) {
  const [isSearching, setIsSearching]   = useState(false);
  const [taskStatus, setTaskStatus]     = useState<TaskStatus | null>(null);

  const opportunities: Opportunity[] = profile.opportunities ?? [];

  const handleSearchJobs = async () => {
    if (isSearching) return;
    setIsSearching(true);
    setTaskStatus("PENDING");

    try {
      const result = await searchJobsWithPolling(
        (status) => setTaskStatus(status),
        180_000,
      );

      if (result.status === "SUCCESS") {
        toast.success("Nouvelles opportunités trouvées ! Consultez votre boîte mail pour le rapport.");
        onRefresh();
      } else {
        toast.error(result.error ?? "La recherche n'a pas abouti.");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erreur inattendue.";
      toast.error(message);
    } finally {
      setIsSearching(false);
      // Effacer le statut après 3 secondes
      setTimeout(() => setTaskStatus(null), 3000);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.3, duration: 0.6 }}
      className="mb-12"
      id="opportunities"
    >
      {/* En-tête */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight mb-2">Opportunités Scoutées</h2>
          <p className="text-muted-foreground">
            {isSearching
              ? (taskStatus ? STATUS_LABELS[taskStatus] : "Initialisation…")
              : `${opportunities.length} opportunité${opportunities.length > 1 ? "s" : ""} correspondant à votre profil`}
          </p>
        </div>

        <button
          onClick={handleSearchJobs}
          disabled={isSearching}
          className="px-5 py-2.5 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isSearching
            ? <Loader2 className="size-4 animate-spin" />
            : <Search className="size-4" />
          }
          <span>{isSearching ? "Scout en cours…" : "Nouvelle recherche Scout"}</span>
        </button>
      </div>

      {/* Barre de progression de la tâche */}
      <AnimatePresence>
        {isSearching && taskStatus && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4 overflow-hidden"
          >
            <div className="p-4 rounded-xl bg-accent/10 border border-accent/20 flex items-center gap-3">
              <Loader2 className="size-5 text-accent animate-spin flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium text-accent">
                  {STATUS_LABELS[taskStatus]}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  L'agent analyse le web et compare avec votre profil…
                </p>
              </div>
              {/* Barre animée */}
              <div className="w-24 h-1.5 bg-accent/20 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-accent rounded-full"
                  animate={{ x: ["-100%", "100%"] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                />
              </div>
            </div>
          </motion.div>
        )}

        {/* Confirmation de succès */}
        {!isSearching && taskStatus === "SUCCESS" && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4 overflow-hidden"
          >
            <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center gap-2 text-green-600 text-sm">
              <CheckCircle className="size-4" />
              Recherche terminée avec succès. Les opportunités ont été sauvegardées.
            </div>
          </motion.div>
        )}

        {/* Erreur */}
        {!isSearching && taskStatus === "FAILURE" && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4 overflow-hidden"
          >
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-2 text-red-600 text-sm">
              <AlertCircle className="size-4" />
              La recherche a échoué. Vérifiez votre connexion et réessayez.
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Liste des opportunités */}
      <div className="space-y-4">
        {opportunities.length > 0 ? (
          opportunities.map((opp, index) => (
            <OpportunityCard
              key={opp.id}
              id={opp.id}
              title={opp.title}
              company={opp.company}
              location={opp.location}
              matchScore={opp.match_score}
              pitch={opp.pitch}
              url={opp.url}
              publishedAt={opp.posted_at}
              postedDate={opp.created_at}
              status={opp.status}
              delay={0.4 + index * 0.1}
              onStatusUpdate={onRefresh}
            />
          ))
        ) : (
          <div className="p-8 text-center bg-muted/20 rounded-2xl border border-dashed border-border">
            <Search className="size-8 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-muted-foreground">
              Aucune opportunité encore. Lancez une recherche Scout !
            </p>
          </div>
        )}
      </div>

      {/* Info footer */}
      <div className="mt-6 p-4 rounded-xl bg-muted/30 border border-border flex items-center gap-3">
        <div className="size-10 rounded-lg bg-accent/20 flex items-center justify-center flex-shrink-0">
          <Sparkles className="size-5 text-accent" />
        </div>
        <div className="flex-1">
          <h4 className="font-medium mb-1">Recherche intelligente activée</h4>
          <p className="text-sm text-muted-foreground">
            Le Scout Agent analyse LinkedIn, Emploi.sn et Expat-Dakar en fonction
            de votre profil et vous envoie un rapport par email.
          </p>
        </div>
      </div>
    </motion.section>
  );
}
