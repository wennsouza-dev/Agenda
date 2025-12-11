import React, { useState } from 'react';
import { authenticateManicure, changePassword } from '../services/storage';

interface AdminLoginProps {
  onLoginSuccess: () => void;
  onBack: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onLoginSuccess, onBack }) => {
  const [view, setView] = useState<'LOGIN' | 'RESET'>('LOGIN');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState(''); // Current password
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const result = authenticateManicure(username, password);
    if (result.success) {
      onLoginSuccess();
    } else {
      setError(result.message || 'Erro ao entrar');
    }
  };

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!newPassword.trim()) {
      setError('Defina uma nova senha.');
      return;
    }

    const result = changePassword(username, password, newPassword);
    if (result.success) {
      setSuccessMsg('Senha alterada com sucesso! Faça login com a nova senha.');
      setTimeout(() => {
        setPassword('');
        setNewPassword('');
        setView('LOGIN');
        setSuccessMsg('');
      }, 2000);
    } else {
      setError(result.message || 'Erro ao alterar senha');
    }
  };

  return (
    <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-slate-900">
          {view === 'LOGIN' ? 'Login Manicure' : 'Resetar Acesso'}
        </h2>
        <p className="text-slate-500 mt-2">
          {view === 'LOGIN' 
            ? 'Acesse sua agenda digital' 
            : 'Defina sua nova senha de acesso'}
        </p>
      </div>

      {view === 'LOGIN' ? (
        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Login Nominal</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-rose-500 outline-none"
              placeholder="ex: maria_silva"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Senha</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-rose-500 outline-none"
              placeholder="******"
            />
          </div>
          
          {error && <p className="text-red-500 text-sm">{error}</p>}
          {successMsg && <p className="text-green-600 text-sm animate-fade-in">{successMsg}</p>}

          <button type="submit" className="w-full py-3 px-4 bg-slate-800 text-white rounded-lg font-medium hover:bg-slate-900 transition-colors">
            Entrar
          </button>
          
          <button 
            type="button" 
            onClick={() => { setView('RESET'); setError(''); }}
            className="w-full text-sm text-slate-500 hover:text-slate-800 underline"
          >
            Primeiro acesso ou Resetar senha?
          </button>
        </form>
      ) : (
        <form onSubmit={handleReset} className="space-y-6">
          <div className="bg-blue-50 p-3 rounded-lg text-xs text-blue-700 mb-4">
             Insira seu login e a senha temporária fornecida pelo desenvolvedor para criar sua nova senha.
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Login Nominal</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-rose-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Senha Atual (Temporária)</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-rose-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Nova Senha</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-rose-500 outline-none"
              placeholder="Nova senha segura"
            />
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button type="submit" className="w-full py-3 px-4 bg-rose-600 text-white rounded-lg font-medium hover:bg-rose-700 transition-colors">
            Criar Nova Senha
          </button>
          
          <button 
            type="button" 
            onClick={() => { setView('LOGIN'); setError(''); }}
            className="w-full text-sm text-slate-500 hover:text-slate-800"
          >
            Voltar ao Login
          </button>
        </form>
      )}

      <div className="mt-6 pt-6 border-t border-slate-100 text-center">
        <button onClick={onBack} className="text-slate-500 hover:text-slate-800 font-medium">
          Voltar à Home
        </button>
      </div>
    </div>
  );
};
