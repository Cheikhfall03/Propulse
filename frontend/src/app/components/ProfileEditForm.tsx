import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Save, Edit3, MessageSquare, Target } from 'lucide-react';
import { updateProfile } from '../../lib/api';

interface ProfileEditFormProps {
  profile: any;
  onClose: () => void;
  onUpdate: () => void;
}

export function ProfileEditForm({ profile, onClose, onUpdate }: ProfileEditFormProps) {
  const [formData, setFormData] = useState({
    full_name: profile?.full_name || '',
    story: profile?.story || '',
    aspirations: profile?.aspirations || '',
    values: profile?.values || '',
    skills_context: profile?.skills_context || '',
  });
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateProfile(profile.id, formData);
      onUpdate();
      onClose();
    } catch (err) {
      console.error(err);
      alert('Erreur lors de la mise à jour du profil.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-background w-full max-w-2xl rounded-2xl border border-border shadow-2xl overflow-hidden"
      >
        <div className="p-6 border-b border-border flex items-center justify-between bg-muted/30">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-accent/20 flex items-center justify-center text-accent">
              <Edit3 className="size-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Modifier votre Storytelling</h2>
              <p className="text-sm text-muted-foreground">L'IA s'appuie sur ces récits pour forger votre identité.</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors">
            <X className="size-6 text-muted-foreground" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="space-y-4">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium mb-2">
                Nom Complet
              </label>
              <input
                type="text"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                className="w-full p-4 bg-muted/30 border border-border rounded-xl focus:ring-2 focus:ring-accent/50 outline-none transition-all"
                placeholder="Votre nom complet..."
                required
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium mb-2">
                <MessageSquare className="size-4 text-accent" />
                Votre Récit (Story)
              </label>
              <textarea
                value={formData.story}
                onChange={(e) => setFormData({ ...formData, story: e.target.value })}
                className="w-full min-h-[120px] p-4 bg-muted/30 border border-border rounded-xl focus:ring-2 focus:ring-accent/50 outline-none transition-all resize-none"
                placeholder="Racontez votre parcours, vos expériences même informelles..."
                required
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium mb-2">
                <Target className="size-4 text-accent" />
                Vos Aspirations & Valeurs
              </label>
              <div className="grid grid-cols-2 gap-4">
                <textarea
                  value={formData.aspirations}
                  onChange={(e) => setFormData({ ...formData, aspirations: e.target.value })}
                  className="w-full h-[100px] p-4 bg-muted/30 border border-border rounded-xl focus:ring-2 focus:ring-accent/50 outline-none transition-all resize-none"
                  placeholder="Quels sont vos objectifs ?"
                />
                <textarea
                  value={formData.values}
                  onChange={(e) => setFormData({ ...formData, values: e.target.value })}
                  className="w-full h-[100px] p-4 bg-muted/30 border border-border rounded-xl focus:ring-2 focus:ring-accent/50 outline-none transition-all resize-none"
                  placeholder="Ce qui compte pour vous..."
                />
              </div>
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium mb-2">
                Contexte des compétences (Mots-clés / Détails)
              </label>
              <input
                type="text"
                value={formData.skills_context}
                onChange={(e) => setFormData({ ...formData, skills_context: e.target.value })}
                className="w-full p-4 bg-muted/30 border border-border rounded-xl focus:ring-2 focus:ring-accent/50 outline-none transition-all"
                placeholder="Vente, Gestion de caisse, Logistique..."
              />
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-border rounded-xl font-medium hover:bg-muted transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex-1 px-6 py-3 bg-accent text-accent-foreground rounded-xl font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Save className="size-5" />
              <span>{isSaving ? 'Enregistrement...' : 'Enregistrer'}</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
