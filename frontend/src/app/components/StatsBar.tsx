import { motion } from 'motion/react';
import { Send, Briefcase, TrendingUp, Sparkles } from 'lucide-react';

interface StatsBarProps {
  profile?: any;
}

export function StatsBar({ profile }: StatsBarProps) {
  const skillCount = profile?.translated_skills ? Object.keys(profile.translated_skills).length : 0;
  const opportunities: any[] = profile?.opportunities ?? [];
  const oppCount    = opportunities.length;
  const appliedCount = opportunities.filter((o: any) => o.status === 'APPLIED').length;

  const stats = [
    {
      label: "Candidatures envoyées",
      value: appliedCount.toString(),
      change: appliedCount > 0 ? `sur ${oppCount} offre${oppCount > 1 ? 's' : ''}` : "Aucune encore",
      trend: appliedCount > 0 ? "up" : "neutral",
      icon: Send
    },
    {
      label: "Opportunités actives",
      value: oppCount.toString(),
      change: oppCount > 0 ? "+1" : "0",
      trend: oppCount > 0 ? "up" : "neutral",
      icon: Briefcase
    },
    {
      label: "Taux de matching",
      value: `${profile?.matching_score || 0}%`,
      change: "+5%",
      trend: "up",
      icon: TrendingUp
    },
    {
      label: "Compétences traduites",
      value: skillCount.toString(),
      change: skillCount > 0 ? "Prêt" : "À faire",
      trend: skillCount > 0 ? "up" : "neutral",
      icon: Sparkles
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="grid grid-cols-4 gap-6 mb-12"
    >
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1, duration: 0.4 }}
            className="bg-background rounded-xl p-5 border border-border"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="size-10 rounded-lg bg-muted flex items-center justify-center">
                <Icon className="size-5 text-foreground" />
              </div>
              <span className={`text-sm font-medium ${
                stat.trend === 'up' ? 'text-success' : 'text-muted-foreground'
              }`}>
                {stat.change}
              </span>
            </div>
            <h3 className="text-3xl font-bold tracking-tight mb-1">{stat.value}</h3>
            <p className="text-sm text-muted-foreground">{stat.label}</p>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
