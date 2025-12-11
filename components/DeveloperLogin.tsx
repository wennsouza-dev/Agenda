import React, { useState } from 'react';
import { verifyDeveloperPin } from '../services/storage';

interface DeveloperLoginProps {
  onSuccess: () => void;
  onBack: () => void;
}

export const DeveloperLogin: React.FC<DeveloperLoginProps> = ({ onSuccess, onBack }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyDeveloperPin(pin)) {
      onSuccess();
    } else {
      setError('PIN inválido');
      setPin('');
    }
  };

  return (
    <div className="w-full max-w-sm bg-white rounded-xl shadow-lg p-8">
      <h2 className="text-xl font-bold text-slate-800 mb-6 text-center">Acesso Desenvolvedor</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <input
            type="password"
            maxLength={6}
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            className="w-full text-center text-2xl tracking-[0.5em] px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-slate-500 outline-none"
            placeholder="••••••"
            autoFocus
          />
          {error && <p className="text-red-500 text-sm mt-2 text-center">{error}</p>}
        </div>
        <button
          type="submit"
          className="w-full py-3 bg-slate-900 text-white rounded-lg font-medium hover:bg-black transition-colors"
        >
          Acessar
        </button>
        <button
          type="button"
          onClick={onBack}
          className="w-full py-2 text-slate-500 text-sm hover:text-slate-800"
        >
          Voltar
        </button>
      </form>
    </div>
  );
};
