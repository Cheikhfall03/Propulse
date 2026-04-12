import { Sparkles, User, Briefcase, Trophy, Settings, LogOut, LogIn, MessageSquare } from 'lucide-react';
import { logout } from '../../lib/api';
import { useState } from 'react';
import { InterviewSimulator } from './InterviewSimulator';
import { AnimatePresence } from 'motion/react';

interface HeaderProps {
  profile?: any;
  onLoginClick: () => void;
  onLogoutSuccess: () => void;
}

export function Header({ profile, onLoginClick, onLogoutSuccess }: HeaderProps) {
  const [showSimulator, setShowSimulator] = useState(false);
  const user = profile?.user_details;

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLogout = () => {
    logout();
    onLogoutSuccess();
  };

  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
      <div className="max-w-[1400px] mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="size-10 rounded-xl bg-accent flex items-center justify-center">
              <Sparkles className="size-6 text-accent-foreground" />
            </div>
            <div>
              <h1 className="font-bold tracking-tight">ProPulse</h1>
              <p className="text-sm text-muted-foreground">
                {user ? `${user.first_name} ${user.last_name}` : "Accélération de Carrière"}
              </p>
            </div>
          </div>

          <nav className="flex items-center gap-1">
            {user && (
              <button 
                onClick={() => setShowSimulator(true)}
                className="px-4 py-2 rounded-lg bg-accent/10 text-accent hover:bg-accent/20 transition-colors flex items-center gap-2"
              >
                <MessageSquare className="size-4" />
                <span>S'entraîner</span>
              </button>
            )}
            <button 
                onClick={() => scrollToSection('profile')}
                className="px-4 py-2 rounded-lg hover:bg-muted transition-colors flex items-center gap-2"
            >
              <User className="size-4" />
              <span>Profil</span>
            </button>
            <button 
                onClick={() => scrollToSection('opportunities')}
                className="px-4 py-2 rounded-lg hover:bg-muted transition-colors flex items-center gap-2"
            >
              <Briefcase className="size-4" />
              <span>Opportunités</span>
            </button>
            <button 
                onClick={() => scrollToSection('achievements')}
                className="px-4 py-2 rounded-lg hover:bg-muted transition-colors flex items-center gap-2"
            >
              <Trophy className="size-4" />
              <span>Réalisations</span>
            </button>
            
            <div className="w-px h-6 bg-border mx-2" />

            {user ? (
              <button 
                onClick={handleLogout}
                className="px-4 py-2 rounded-lg text-destructive hover:bg-destructive/10 transition-colors flex items-center gap-2"
              >
                <LogOut className="size-4" />
                <span>Déconnexion</span>
              </button>
            ) : (
              <button 
                onClick={onLoginClick}
                className="px-4 py-2 rounded-lg bg-accent text-accent-foreground hover:opacity-90 transition-opacity flex items-center gap-2"
              >
                <LogIn className="size-4" />
                <span>Connexion</span>
              </button>
            )}
            
            <button className="px-4 py-2 rounded-lg hover:bg-muted transition-colors">
              <Settings className="size-4" />
            </button>
          </nav>
        </div>
      </div>

      <AnimatePresence>
        {showSimulator && (
          <InterviewSimulator onClose={() => setShowSimulator(false)} />
        )}
      </AnimatePresence>
    </header>
  );
}
