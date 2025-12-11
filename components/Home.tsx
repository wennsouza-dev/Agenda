import React from 'react';
import { ViewState } from '../types';
import { SparklesIcon, CalendarIcon } from './Icons';

interface HomeProps {
  onNavigate: (view: ViewState) => void;
}

export const Home: React.FC<HomeProps> = ({ onNavigate }) => {
  return (
    <div className="w-full max-w-md space-y-8 p-4 relative">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-slate-900">BellaAgenda</h1>
        <p className="text-slate-500">Bem-vindo ao seu salão favorito</p>
      </div>

      <div className="grid gap-4">
        <button
          onClick={() => onNavigate('CLIENT')}
          className="group relative flex flex-col items-center justify-center p-8 bg-white border-2 border-rose-100 rounded-2xl shadow-sm hover:border-rose-500 hover:shadow-md transition-all duration-300"
        >
          <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center mb-4 group-hover:bg-rose-500 transition-colors">
            <SparklesIcon className="w-6 h-6 text-rose-600 group-hover:text-white" />
          </div>
          <h3 className="text-xl font-semibold text-slate-800">Sou Cliente</h3>
          <p className="text-sm text-slate-500 mt-2 text-center">
            Quero agendar um horário para fazer as unhas
          </p>
        </button>

        <button
          onClick={() => onNavigate('ADMIN_LOGIN')}
          className="group relative flex flex-col items-center justify-center p-8 bg-white border-2 border-slate-100 rounded-2xl shadow-sm hover:border-slate-500 hover:shadow-md transition-all duration-300"
        >
          <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-4 group-hover:bg-slate-700 transition-colors">
            <CalendarIcon className="w-6 h-6 text-slate-600 group-hover:text-white" />
          </div>
          <h3 className="text-xl font-semibold text-slate-800">Sou Manicure</h3>
          <p className="text-sm text-slate-500 mt-2 text-center">
            Quero acessar minha agenda e configurações
          </p>
        </button>
      </div>
      
      <div className="pt-8 flex justify-center">
        <button 
          onClick={() => onNavigate('DEV_LOGIN')}
          className="text-[10px] text-slate-300 hover:text-slate-500 uppercase tracking-widest transition-colors"
        >
          Ao Desenvolvedor
        </button>
      </div>
    </div>
  );
};
