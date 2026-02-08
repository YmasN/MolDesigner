
import React, { useState } from 'react';
import { User } from '../types';
import { getUsers, saveUser } from '../services/storageService';

interface AuthOverlayProps {
  onLogin: (user: User) => void;
}

const AuthOverlay: React.FC<AuthOverlayProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;

    const users = getUsers();
    if (isLogin) {
      const user = users.find(u => u.username.toLowerCase() === username.toLowerCase());
      if (user) {
        onLogin(user);
      } else {
        setError('User not found. Please sign up.');
      }
    } else {
      if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
        setError('Username already exists.');
        return;
      }
      const newUser: User = {
        id: crypto.randomUUID(),
        username,
        projects: []
      };
      saveUser(newUser);
      onLogin(newUser);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] bg-slate-950 flex items-center justify-center p-4 overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-600/10 blur-[120px] rounded-full -z-10 animate-pulse"></div>
      
      <div className="bg-slate-900 w-full max-w-md border border-slate-700 rounded-3xl shadow-2xl p-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500"></div>
        
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl shadow-indigo-600/20">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
          </div>
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-white to-slate-400">
            {isLogin ? 'Access Portal' : 'Join ChemiVoice'}
          </h2>
          <p className="text-slate-500 text-sm mt-2">Secure access to molecular intelligence</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Username</label>
            <input
              autoFocus
              required
              type="text"
              value={username}
              onChange={(e) => { setUsername(e.target.value); setError(''); }}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-4 focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all placeholder:text-slate-700 font-medium"
              placeholder="e.g. curator_alpha"
            />
          </div>

          {error && <p className="text-rose-500 text-xs text-center font-medium animate-bounce">{error}</p>}

          <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 rounded-xl transition-all shadow-xl shadow-indigo-600/40 transform active:scale-95">
            {isLogin ? 'Initialize Session' : 'Create Credentials'}
          </button>
        </form>

        <div className="mt-8 text-center">
          <button onClick={() => { setIsLogin(!isLogin); setError(''); }} className="text-xs text-slate-500 hover:text-indigo-400 transition-colors uppercase tracking-widest font-bold">
            {isLogin ? "No identity? Request access" : "Existing architect? Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthOverlay;
