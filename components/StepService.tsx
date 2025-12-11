import React from 'react';
import { Service } from '../types';
import { CheckIcon } from './Icons';
import { formatCurrency } from '../utils';

interface StepServiceProps {
  availableServices: Service[];
  selectedServices: string[];
  onToggleService: (serviceId: string) => void;
}

export const StepService: React.FC<StepServiceProps> = ({ availableServices, selectedServices, onToggleService }) => {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-slate-800 mb-6">Escolha os serviços</h2>
      <div className="grid gap-4">
        {availableServices.map((service) => {
          const isSelected = selectedServices.includes(service.id);
          return (
            <button
              key={service.id}
              onClick={() => onToggleService(service.id)}
              className={`relative flex items-center justify-between p-6 rounded-xl border-2 transition-all duration-200 ${
                isSelected
                  ? 'border-rose-500 bg-rose-50'
                  : 'border-slate-200 hover:border-rose-200 bg-white'
              }`}
            >
              <div className="flex flex-col items-start">
                <span className={`font-semibold text-lg ${isSelected ? 'text-rose-700' : 'text-slate-700'}`}>
                  {service.name}
                </span>
                <span className="text-sm text-slate-500">
                  Duração: {Math.floor(service.durationMinutes / 60)}h {service.durationMinutes % 60 > 0 ? `${service.durationMinutes % 60}m` : ''}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-medium text-slate-600">
                  {formatCurrency(service.price)}
                </span>
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                  isSelected ? 'bg-rose-500 border-rose-500' : 'border-slate-300'
                }`}>
                  {isSelected && <CheckIcon className="w-4 h-4 text-white" />}
                </div>
              </div>
            </button>
          );
        })}
      </div>
      
      {selectedServices.length === 0 && (
        <p className="text-center text-rose-500 text-sm mt-4 animate-pulse">
          Selecione pelo menos um serviço para continuar
        </p>
      )}
    </div>
  );
};
