import React from 'react';
import { BookingState } from '../types';

interface StepFormProps {
  data: BookingState;
  onChange: (field: keyof BookingState, value: string) => void;
}

export const StepForm: React.FC<StepFormProps> = ({ data, onChange }) => {
  return (
    <div className="space-y-6">
       <h2 className="text-xl font-semibold text-slate-800 mb-6">Seus dados</h2>
       
       <div className="space-y-4">
         <div>
           <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">Nome completo</label>
           <input
             type="text"
             id="name"
             value={data.clientName}
             onChange={(e) => onChange('clientName', e.target.value)}
             className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none transition-all"
             placeholder="Maria Silva"
           />
         </div>

         <div>
           <label htmlFor="phone" className="block text-sm font-medium text-slate-700 mb-1">Contato (WhatsApp)</label>
           <input
             type="tel"
             id="phone"
             value={data.clientPhone}
             onChange={(e) => onChange('clientPhone', e.target.value)}
             className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none transition-all"
             placeholder="(11) 99999-9999"
           />
         </div>
       </div>

       <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 text-sm text-blue-700">
         <p>Confirmaremos seu agendamento através do contato fornecido.</p>
       </div>
    </div>
  );
};
