import { useState } from 'react';
import { motion } from 'motion/react';
import { LogIn, UserPlus, Mail, Lock, User, ArrowRight } from 'lucide-react';
import { login, signup } from '../../lib/api';

interface AuthFormProps {
  onAuthSuccess: (token: string) => void;
}

export function AuthForm({ onAuthSuccess }: AuthFormProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    email: '',
    first_name: '',
    last_name: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      if (isLogin) {
        const data = await login({ username: formData.username, password: formData.password });
        localStorage.setItem('token', data.token);
        onAuthSuccess(data.token);
      } else {
        const data = await signup(formData);
        localStorage.setItem('token', data.token);
        onAuthSuccess(data.token);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full mx-auto p-8 bg-background rounded-2xl border border-border shadow-xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            {isLogin ? 'Connexion' : 'Inscription'}
          </h2>
          <p className="text-muted-foreground mt-1 text-sm">
            {isLogin ? 'Accédez à votre compte ProPulse' : 'Rejoignez ProPulse dès aujourd\'hui'}
          </p>
        </div>
        <div className="size-12 rounded-xl bg-accent/20 flex items-center justify-center text-accent">
          {isLogin ? <LogIn className="size-6" /> : <UserPlus className="size-6" />}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-destructive/10 text-destructive text-sm rounded-lg border border-destructive/20">
            {error}
          </div>
        )}

        <div className="space-y-2">
          <label className="text-sm font-medium">Nom d'utilisateur</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <input
              type="text"
              required
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              className="w-full pl-10 pr-4 py-2 bg-muted/50 border border-border rounded-lg focus:ring-2 focus:ring-accent outline-none"
              placeholder="votre_pseudo"
            />
          </div>
        </div>

        {!isLogin && (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Prénom</label>
                <input
                  type="text"
                  value={formData.first_name}
                  onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                  className="w-full px-4 py-2 bg-muted/50 border border-border rounded-lg focus:ring-2 focus:ring-accent outline-none"
                  placeholder="Moussa"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Nom</label>
                <input
                  type="text"
                  value={formData.last_name}
                  onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                  className="w-full px-4 py-2 bg-muted/50 border border-border rounded-lg focus:ring-2 focus:ring-accent outline-none"
                  placeholder="Ndiaye"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full pl-10 pr-4 py-2 bg-muted/50 border border-border rounded-lg focus:ring-2 focus:ring-accent outline-none"
                  placeholder="nom@exemple.com"
                />
              </div>
            </div>
          </>
        )}

        <div className="space-y-2">
          <label className="text-sm font-medium">Mot de passe</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <input
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full pl-10 pr-4 py-2 bg-muted/50 border border-border rounded-lg focus:ring-2 focus:ring-accent outline-none"
              placeholder="••••••••"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-accent text-accent-foreground rounded-xl font-bold hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-50 mt-6"
        >
          {loading ? (isLogin ? 'Connexion...' : 'Création...') : (isLogin ? 'Se connecter' : 'Créer un compte')}
          <ArrowRight className="size-5" />
        </button>
      </form>

      <div className="mt-8 pt-6 border-t border-border text-center">
        <p className="text-sm text-muted-foreground">
          {isLogin ? "Vous n'avez pas encore de compte ?" : "Vous avez déjà un compte ?"}
        </p>
        <button
          onClick={() => setIsLogin(!isLogin)}
          className="text-accent font-bold mt-2 hover:underline"
        >
          {isLogin ? "Créer un profil ProPulse" : "Connectez-vous à votre espace"}
        </button>
      </div>
    </div>
  );
}
