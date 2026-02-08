import React, { useState } from 'react';
import { Lock, ArrowRight, ShieldCheck } from 'lucide-react';

interface LoginScreenProps {
  onLogin: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Get the password from environment or default to 'admin'
    const correctPassword = process.env.ACCESS_PASSWORD || 'admin';
    
    if (password === correctPassword) {
      localStorage.setItem('autoscrape_auth', 'true');
      onLogin();
    } else {
      setError(true);
      setPassword('');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
        <div className="flex justify-center mb-6">
          <div className="p-4 bg-slate-800 rounded-full border border-slate-700">
            <Lock className="text-primary-500" size={32} />
          </div>
        </div>
        
        <h2 className="text-2xl font-bold text-white text-center mb-2">Access Restricted</h2>
        <p className="text-slate-400 text-center mb-8 text-sm">
          This tool is private. Please enter your access code to continue.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(false);
              }}
              placeholder="Enter Access Code"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all text-center tracking-widest"
              autoFocus
            />
          </div>
          
          {error && (
            <div className="text-red-400 text-xs text-center font-medium animate-pulse">
              Access Denied. Incorrect code.
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-primary-600 hover:bg-primary-500 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary-500/20"
          >
            Unlock System <ArrowRight size={18} />
          </button>
        </form>
        
        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-600">
          <ShieldCheck size={12} />
          <span>Secure Local Environment</span>
        </div>
      </div>
    </div>
  );
};