import { motion } from 'motion/react';
import { Search, Sparkles } from 'lucide-react';
import { OpportunityCard } from './OpportunityCard';
import { searchJobs } from '../../lib/api';
import { useState } from 'react';

interface OpportunitiesSectionProps {
  profile: any;
  onRefresh: () => void;
}

export function OpportunitiesSection({ profile, onRefresh }: OpportunitiesSectionProps) {
  const [isSearching, setIsSearching] = useState(false);
  const opportunities = profile?.opportunities || [];

  const handleSearchJobs = async () => {
    setIsSearching(true);
    try {
      const response = await searchJobs();
      if (response.data) {
        alert("L'agent Scout a terminé sa recherche ! Vérifiez votre boîte mail pour le rapport complet.");
        onRefresh();
      }
    } catch (err) {
      console.error(err);
      alert("Erreur lors du lancement de la recherche.");
    } finally {
      setIsSearching(false);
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
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight mb-2">Opportunités Scoutées</h2>
          <p className="text-muted-foreground">
            {isSearching ? "Le Scout Agent explore le web..." : `L'agent Scout a trouvé ${opportunities.length} opportunités qui correspondent à votre profil`}
          </p>
        </div>
        <button 
          onClick={handleSearchJobs}
          disabled={isSearching}
          className="px-5 py-2.5 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2 disabled:opacity-50"
        >
          <Search className={`size-4 ${isSearching ? 'animate-pulse' : ''}`} />
          <span>{isSearching ? 'Scout en cours...' : 'Nouvelle recherche Scout'}</span>
        </button>
      </div>

      <div className="space-y-4">
        {opportunities.length > 0 ? opportunities.map((opp: any, index: number) => (
          <OpportunityCard 
            key={index} 
            title={opp.title}
            company={opp.company}
            location={opp.location}
            matchScore={opp.match_score}
            pitch={opp.pitch}
            postedDate="Récent"
            delay={0.4 + index * 0.1} 
          />
        )) : (
          <div className="p-8 text-center bg-muted/20 rounded-2xl border border-dashed border-border">
            <p className="text-muted-foreground">Aucune opportunité trouvée. Lancez une recherche Scout !</p>
          </div>
        )}
      </div>

      <div className="mt-6 p-4 rounded-xl bg-muted/30 border border-border flex items-center gap-3">
        <div className="size-10 rounded-lg bg-accent/20 flex items-center justify-center flex-shrink-0">
          <Sparkles className="size-5 text-accent" />
        </div>
        <div className="flex-1">
          <h4 className="font-medium mb-1">Recherche automatique activée</h4>
          <p className="text-sm text-muted-foreground">
            Le Scout Agent surveille LinkedIn, Emploi.sn et Expat-Dakar quotidiennement et vous envoie un rapport par email.
          </p>
        </div>
      </div>
    </motion.section>
  );
}
