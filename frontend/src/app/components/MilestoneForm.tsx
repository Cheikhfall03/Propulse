import { useState } from 'react';
import { motion } from 'motion/react';
import { X, Save, Flag, Calendar, AlignLeft } from 'lucide-react';
import { addMilestone } from '../../lib/api';

interface MilestoneFormProps {
  onClose: () => void;
  onUpdate: () => void;
}

export function MilestoneForm({ onClose, onUpdate }: MilestoneFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    due_date: '',
    completed: false
  });
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await addMilestone(formData);
      onUpdate();
      onClose();
    } catch (err) {
      console.error(err);
      alert('Erreur lors de l\'ajout de l\'étape.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-background w-full max-w-md rounded-2xl border border-border shadow-2xl overflow-hidden"
      >
        <div className="p-6 border-b border-border flex items-center justify-between bg-muted/30">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <Flag className="size-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Nouvelle Étape</h2>
              <p className="text-sm text-muted-foreground">Ajoutez un jalon à votre parcours.</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors">
            <X className="size-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <Flag className="size-4 text-muted-foreground" />
              Titre de l'étape
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-2 bg-muted/30 border border-border rounded-lg outline-none focus:ring-2 focus:ring-primary/50"
              placeholder="Ex: Certification Marketing"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <AlignLeft className="size-4 text-muted-foreground" />
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full h-24 px-4 py-2 bg-muted/30 border border-border rounded-lg outline-none focus:ring-2 focus:ring-primary/50 resize-none"
              placeholder="Détaillez cette réalisation..."
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <Calendar className="size-4 text-muted-foreground" />
              Date prévue / réalisée
            </label>
            <input
              type="date"
              value={formData.due_date}
              onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
              className="w-full px-4 py-2 bg-muted/30 border border-border rounded-lg outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          <div className="flex items-center gap-3 p-3 bg-muted/20 rounded-lg border border-border">
            <input
              type="checkbox"
              id="completed"
              checked={formData.completed}
              onChange={(e) => setFormData({ ...formData, completed: e.target.checked })}
              className="size-4 rounded border-border text-primary focus:ring-primary"
            />
            <label htmlFor="completed" className="text-sm font-medium cursor-pointer">
              Étape déjà terminée
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Save className="size-4" />
              <span>{isSaving ? 'Envoi...' : 'Enregistrer'}</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
