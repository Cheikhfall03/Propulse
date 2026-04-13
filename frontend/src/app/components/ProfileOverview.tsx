import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, TrendingUp, CheckCircle2, ArrowRight, Edit3, FileDown, ClipboardList } from 'lucide-react';
import { translateSkills, exportCV } from '../../lib/api';
import { toast } from 'sonner';
import { useState } from 'react';
import { ProfileEditForm } from './ProfileEditForm';
import { CVProfileEditor } from './CVProfileEditor';

interface ProfileOverviewProps {
  profile: any;
  onProfileUpdate: () => void;
}

export function ProfileOverview({ profile, onProfileUpdate }: ProfileOverviewProps) {
  const [isTranslating, setIsTranslating] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isCVEditing, setIsCVEditing] = useState(false);
  const profileCompletion = profile?.translated_skills ? 100 : 75;
  const translatedSkills = profile?.translated_skills ? Object.keys(profile.translated_skills) : [];
  const canTranslate = Boolean(profile?.skills_context?.trim());

  const handleTranslate = async () => {
    if (!profile?.id) return;
    if (!canTranslate) {
      toast.error("Ajoutez d'abord un récit de compétences avant de lancer l'analyse IA.");
      return;
    }
    setIsTranslating(true);
    try {
      await translateSkills(profile.id);
      toast.success("Profil enrichi par l'IA.");
      onProfileUpdate();
    } catch (err) {
      console.error(err);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleExportCV = async () => {
    setIsExporting(true);
    try {
      const blob = await exportCV();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `CV_${profile.full_name.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success("CV téléchargé !");
    } catch {
      // toast déjà affiché par handleResponse
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="mb-12"
    >
      <AnimatePresence>
        {isEditing && (
          <ProfileEditForm
            profile={profile}
            onClose={() => setIsEditing(false)}
            onUpdate={onProfileUpdate}
          />
        )}
        {isCVEditing && (
          <CVProfileEditor
            profile={profile}
            onClose={() => setIsCVEditing(false)}
            onUpdate={() => { onProfileUpdate(); }}
          />
        )}
      </AnimatePresence>

      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h2 className="text-4xl font-bold tracking-tight">{profile?.headline || "Votre Parcours"}</h2>
            <button 
              onClick={() => setIsEditing(true)}
              className="p-2 hover:bg-muted rounded-full transition-colors text-muted-foreground hover:text-accent"
              title="Modifier le récit"
            >
              <Edit3 className="size-5" />
            </button>
            <div className="px-3 py-1 rounded-full bg-success/10 text-success flex items-center gap-1.5">
              <CheckCircle2 className="size-4" />
              <span className="text-sm font-medium">Actif</span>
            </div>
          </div>
          <p className="text-muted-foreground max-w-2xl">
            {profile?.story || "ProPulse traduit votre expérience en compétences formelles et vous connecte aux opportunités qui correspondent à votre talent."}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setIsCVEditing(true)}
            className="px-5 py-2.5 border border-accent/50 text-accent rounded-lg hover:bg-accent/10 transition-colors flex items-center gap-2"
          >
            <ClipboardList className="size-4" />
            <span>Compléter mon CV</span>
          </button>
          <button
            onClick={handleExportCV}
            disabled={isExporting}
            className="px-5 py-2.5 border border-border rounded-lg hover:bg-muted transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            <FileDown className={`size-4 ${isExporting ? 'animate-bounce' : ''}`} />
            <span>{isExporting ? 'Génération...' : 'Exporter mon CV'}</span>
          </button>
          <button 
            onClick={handleTranslate}
            disabled={isTranslating || !canTranslate}
            className="px-5 py-2.5 bg-accent text-accent-foreground rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2 disabled:opacity-50"
            title={canTranslate ? "Analyser le récit de compétences" : "Ajoutez d'abord un récit de compétences"}
          >
            <Sparkles className={`size-4 ${isTranslating ? 'animate-spin' : ''}`} />
            <span>{isTranslating ? 'Analyse en cours...' : 'Améliorer le profil'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.4 }}
          className="bg-gradient-to-br from-accent/10 to-accent/5 rounded-2xl p-6 border border-accent/20"
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Complétion du profil</p>
              <h3 className="text-5xl font-bold tracking-tight">{profileCompletion}%</h3>
            </div>
            <div className="size-12 rounded-xl bg-accent/20 flex items-center justify-center">
              <TrendingUp className="size-6 text-accent" />
            </div>
          </div>
          <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${profileCompletion}%` }}
              transition={{ delay: 0.3, duration: 1, ease: "easeOut" }}
              className="h-full bg-accent"
            />
          </div>
          <p className="text-sm text-muted-foreground mt-3">
            {profile?.aspirations || "Complétez votre storytelling pour atteindre 100%"}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.4 }}
          className="col-span-2 bg-muted/30 rounded-2xl p-6 border border-border"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-medium mb-1">Compétences Traduites par l'IA</h3>
              <p className="text-sm text-muted-foreground">
                Valeurs : {profile?.values || "Non définies"}
              </p>
            </div>
            <button className="text-sm text-accent flex items-center gap-1 hover:gap-2 transition-all">
              <span>Voir tout</span>
              <ArrowRight className="size-4" />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {translatedSkills.length > 0 ? translatedSkills.map((skill, index) => (
              <motion.div
                key={skill}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + index * 0.1, duration: 0.3 }}
                className="px-4 py-2 bg-background rounded-lg border border-border"
              >
                <span className="font-medium">{skill}</span>
              </motion.div>
            )) : (
              <p className="text-sm text-muted-foreground italic">Aucune compétence traduite. Cliquez sur "Améliorer le profil".</p>
            )}
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}
