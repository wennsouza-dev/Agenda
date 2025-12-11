import React, { useEffect, useState } from 'react';
import { SalonAccount } from '../types';
import { createAccount, deleteAccount, getAccounts, renewAccount } from '../services/storage';

interface DeveloperDashboardProps {
  onLogout: () => void;
}

interface ConfirmationModalState {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
}

export const DeveloperDashboard: React.FC<DeveloperDashboardProps> = ({ onLogout }) => {
  const [accounts, setAccounts] = useState<SalonAccount[]>([]);
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);

  // Confirmation Modal State
  const [confirmation, setConfirmation] = useState<ConfirmationModalState>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {}
  });

  useEffect(() => {
    loadAccounts();
  }, []);

  const loadAccounts = () => {
    setAccounts(getAccounts());
  };

  // --- Confirmation Helpers ---
  const closeConfirmation = () => {
    setConfirmation(prev => ({ ...prev, isOpen: false }));
  };

  const requestConfirmation = (title: string, message: string, onConfirm: () => void) => {
    setConfirmation({
      isOpen: true,
      title,
      message,
      onConfirm: () => {
        onConfirm();
        closeConfirmation();
      }
    });
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!newUsername || !newPassword) throw new Error('Preencha todos os campos');
      createAccount(newUsername, newPassword);
      setNewUsername('');
      setNewPassword('');
      setMessage({ text: 'Cliente criado com sucesso!', type: 'success' });
      loadAccounts();
    } catch (err: any) {
      setMessage({ text: err.message, type: 'error' });
    }
  };

  const handleDelete = (username: string) => {
    requestConfirmation(
      'Excluir Conta',
      `Deseja realmente excluir permanentemente a conta de ${username}?`,
      () => {
        deleteAccount(username);
        loadAccounts();
        setMessage({ text: 'Conta excluída com sucesso.', type: 'success' });
      }
    );
  };

  const handleRenew = (username: string) => {
    requestConfirmation(
      'Renovar Acesso',
      `Deseja renovar o acesso de ${username} por mais 30 dias?`,
      () => {
        renewAccount(username);
        loadAccounts();
        setMessage({ text: 'Acesso renovado com sucesso!', type: 'success' });
      }
    );
  };

  const formatDate = (iso: string) => {
    return new Date(iso).toLocaleDateString('pt-BR');
  };

  const isExpired = (iso: string) => {
    return new Date() > new Date(iso);
  };

  return (
    <div className="w-full max-w-2xl bg-white rounded-xl shadow-xl overflow-hidden flex flex-col h-[80vh] relative">
      
      {/* Confirmation Modal */}
      {confirmation.isOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-sm transform transition-all scale-100">
            <h3 className="text-lg font-bold text-slate-900 mb-2">{confirmation.title}</h3>
            <p className="text-slate-600 mb-6">{confirmation.message}</p>
            <div className="flex gap-3 justify-end">
              <button 
                onClick={closeConfirmation}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-medium hover:bg-slate-200 transition-colors"
              >
                Não
              </button>
              <button 
                onClick={confirmation.onConfirm}
                className="px-4 py-2 bg-rose-500 text-white rounded-lg font-medium hover:bg-rose-600 transition-colors shadow-sm"
              >
                Sim
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-slate-900 p-6 text-white flex justify-between items-center">
        <h2 className="text-xl font-bold">Gestão de Clientes</h2>
        <button onClick={onLogout} className="text-sm bg-slate-800 px-3 py-1 rounded hover:bg-slate-700">Sair</button>
      </div>

      <div className="p-6 overflow-y-auto flex-1">
        {/* Create Form */}
        <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 mb-8">
          <h3 className="font-semibold text-slate-800 mb-4">Novo Cadastro</h3>
          <form onSubmit={handleCreate} className="flex gap-3 items-end">
            <div className="flex-1">
              <label className="block text-xs text-slate-500 mb-1">Login Nominal</label>
              <input 
                type="text" 
                value={newUsername}
                onChange={e => setNewUsername(e.target.value)}
                className="w-full px-3 py-2 border rounded-md bg-white text-slate-900"
                placeholder="Ex: maria_salao"
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs text-slate-500 mb-1">Senha Inicial</label>
              <input 
                type="text" 
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 border rounded-md bg-white text-slate-900"
                placeholder="******"
              />
            </div>
            <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded-md font-medium hover:bg-green-700">
              Criar
            </button>
          </form>
          {message && (
             <p className={`text-xs mt-2 ${message.type === 'success' ? 'text-green-600' : 'text-red-500'}`}>
               {message.text}
             </p>
          )}
        </div>

        {/* List */}
        <h3 className="font-semibold text-slate-800 mb-4">Clientes Cadastrados ({accounts.length})</h3>
        <div className="space-y-3">
          {accounts.length === 0 && <p className="text-slate-400 text-sm">Nenhum cliente cadastrado.</p>}
          {accounts.map(acc => (
            <div key={acc.username} className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50">
              <div>
                <p className="font-bold text-slate-800">{acc.username}</p>
                <div className="text-xs text-slate-500 mt-1 flex gap-3">
                  <span>Criado: {formatDate(acc.createdAt)}</span>
                  <span className={isExpired(acc.expirationDate) ? 'text-red-500 font-bold' : 'text-green-600 font-medium'}>
                    Expira: {formatDate(acc.expirationDate)}
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => handleRenew(acc.username)}
                  className="px-3 py-1 bg-blue-50 text-blue-600 border border-blue-200 rounded text-sm hover:bg-blue-100 transition-colors"
                >
                  Renovar
                </button>
                <button 
                  onClick={() => handleDelete(acc.username)}
                  className="px-3 py-1 bg-red-50 text-red-600 border border-red-200 rounded text-sm hover:bg-red-100 transition-colors"
                >
                  Excluir
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};