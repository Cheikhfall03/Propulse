import { motion } from 'motion/react';
import { Building2, MapPin, Clock, Sparkles, ExternalLink, ThumbsUp, CheckCircle, XCircle } from 'lucide-react';
import { useState } from 'react';
import { updateOpportunityStatus } from '../../lib/api';

interface OpportunityProps {
  id: number;
  title: string;
  company: string;
  location: string;
  postedDate: string;
  publishedAt: string | null;
  matchScore: number;
  pitch: string;
  url: string;
  status: string;
  delay: number;
  onStatusUpdate: () => void;
}

export function OpportunityCard({
  id,
  title,
  company,
  location,
  postedDate,
  publishedAt,
  matchScore,
  pitch,
  url,
  status,
  delay,
  onStatusUpdate
}: OpportunityProps) {
  const [showPitch, setShowPitch] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleStatusChange = async (newStatus: string) => {
    setIsUpdating(true);
    try {
      await updateOpportunityStatus(id, newStatus);
      onStatusUpdate();
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdating(false);
    }
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'INTERESTED': return { label: 'Intéressé', color: 'bg-blue-100 text-blue-700 border-blue-200' };
      case 'APPLIED': return { label: 'Postulé', color: 'bg-green-100 text-green-700 border-green-200' };
      case 'REJECTED': return { label: 'Pas intéressé', color: 'bg-red-100 text-red-700 border-red-200' };
      default: return { label: 'Nouveau', color: 'bg-muted text-muted-foreground border-border' };
    }
  };

  const statusInfo = getStatusInfo(status);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="bg-background rounded-xl p-6 border border-border hover:border-accent/50 transition-colors group"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="font-semibold group-hover:text-accent transition-colors">{title}</h3>
            <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${statusInfo.color}`}>
              {statusInfo.label}
            </span>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Building2 className="size-4" />
              <span>{company}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin className="size-4" />
              <span>{location}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="size-4" />
              {publishedAt ? (
                <span title={`Publiée le ${new Date(publishedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}`}>
                  {(() => {
                    const diff  = Date.now() - new Date(publishedAt).getTime();
                    const days  = Math.floor(diff / 86_400_000);
                    const hours = Math.floor(diff / 3_600_000);
                    if (hours < 24)  return `En ligne depuis ${hours}h`;
                    if (days < 30)   return `En ligne depuis ${days} jour${days > 1 ? 's' : ''}`;
                    const months = Math.floor(days / 30);
                    return `En ligne depuis ${months} mois`;
                  })()}
                </span>
              ) : (
                <span className="text-muted-foreground/60 italic text-xs">Durée inconnue</span>
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="px-3 py-1 rounded-full bg-accent/10 text-accent">
            <span className="text-sm font-medium">{matchScore}% Match</span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <button
          disabled={isUpdating || status === 'INTERESTED'}
          onClick={() => handleStatusChange('INTERESTED')}
          className="flex-1 min-w-[120px] px-3 py-2 text-xs font-medium border border-border rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <ThumbsUp className="size-3" />
          Intéressé
        </button>
        <button
          disabled={isUpdating || status === 'APPLIED'}
          onClick={() => handleStatusChange('APPLIED')}
          className="flex-1 min-w-[120px] px-3 py-2 text-xs font-medium border border-border rounded-lg hover:bg-green-50 hover:text-green-600 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <CheckCircle className="size-3" />
          Postulé
        </button>
        <button
          disabled={isUpdating || status === 'REJECTED'}
          onClick={() => handleStatusChange('REJECTED')}
          className="flex-1 min-w-[120px] px-3 py-2 text-xs font-medium border border-border rounded-lg hover:bg-red-50 hover:text-red-600 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <XCircle className="size-3" />
          Refusé
        </button>
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => setShowPitch(!showPitch)}
          className="flex-1 px-4 py-2.5 bg-accent/10 text-accent rounded-lg hover:bg-accent/20 transition-colors flex items-center justify-center gap-2"
        >
          <Sparkles className="size-4" />
          <span>{showPitch ? 'Masquer' : 'Voir'} le pitch IA</span>
        </button>
        {url ? (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 bg-accent text-accent-foreground rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
          >
            <span>Postuler</span>
            <ExternalLink className="size-4" />
          </a>
        ) : (
          <span className="px-4 py-2.5 bg-muted text-muted-foreground rounded-lg flex items-center gap-2 cursor-not-allowed opacity-50 text-sm">
            <span>Postuler</span>
            <ExternalLink className="size-4" />
          </span>
        )}
      </div>

      <motion.div
        initial={false}
        animate={{ height: showPitch ? 'auto' : 0, opacity: showPitch ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className="overflow-hidden"
      >
        <div className="mt-4 pt-4 border-t border-border">
          <p className="text-sm leading-relaxed text-muted-foreground italic">
            "{pitch}"
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
