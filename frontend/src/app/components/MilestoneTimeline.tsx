import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Target, Award, CheckCircle2, Plus, Flag } from 'lucide-react';
import { useState } from 'react';
import { MilestoneForm } from './MilestoneForm';

interface MilestoneTimelineProps {
  pathways: any[];
  onUpdate: () => void;
}

export function MilestoneTimeline({ pathways, onUpdate }: MilestoneTimelineProps) {
  const [isAdding, setIsAdding] = useState(false);
  // Flatten all achievements, projects and milestones into a single timeline for the UI
  const items = pathways.flatMap(p => (p.milestones || []).map((m: any) => ({
    ...m,
    type: 'milestone',
    icon: Flag
  })));

  const getIcon = (type: string) => {
    switch (type) {
      case 'achievement': return Trophy;
      case 'project': return Target;
      case 'milestone': return Flag;
      default: return Award;
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.5, duration: 0.6 }}
      className="mt-12"
      id="achievements"
    >
      <AnimatePresence>
        {isAdding && (
          <MilestoneForm 
            onClose={() => setIsAdding(false)} 
            onUpdate={onUpdate}
          />
        )}
      </AnimatePresence>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight mb-2">Portfolio de Preuves & Jalons</h2>
          <p className="text-muted-foreground">
            Vos réalisations concrètes et votre progression vers vos objectifs
          </p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="px-5 py-2.5 bg-muted text-foreground rounded-lg hover:bg-muted/70 transition-colors flex items-center gap-2"
        >
          <Plus className="size-4" />
          <span>Ajouter une étape</span>
        </button>
      </div>

      <div className="relative">
        {items.length === 0 ? (
          <div className="p-8 text-center bg-muted/20 rounded-2xl border border-dashed border-border">
            <p className="text-muted-foreground">Aucun jalon ou réalisation pour le moment.</p>
          </div>
        ) : (
          <>
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border" />
            <div className="space-y-6">
              {items.map((item, index) => {
                const Icon = getIcon(item.type);
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + index * 0.1, duration: 0.4 }}
                    className="relative flex gap-6 group"
                  >
                    <div className={`relative z-10 size-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      item.completed
                        ? 'bg-success text-success-foreground'
                        : 'bg-muted text-foreground'
                    }`}>
                      <Icon className="size-6" />
                    </div>

                    <div className="flex-1 pb-6">
                      <div className="bg-background rounded-xl p-5 border border-border group-hover:border-accent/50 transition-colors">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold">{item.title}</h3>
                          {item.completed && (
                            <div className="flex items-center gap-1.5 text-success text-sm">
                              <CheckCircle2 className="size-4" />
                              <span>Terminé</span>
                            </div>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{item.description || "Aucune description"}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">{item.due_date || item.completed_at || "Pas de date"}</span>
                          <button className="text-sm text-accent hover:underline">Détails</button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </motion.section>
  );
}
