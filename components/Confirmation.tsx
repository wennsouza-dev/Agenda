import React, { useEffect, useState, useRef } from 'react';
import { BookingState } from '../types';
import { generateBookingConfirmation } from '../services/geminiService';
import { saveBooking, getSettings } from '../services/storage';
import { SparklesIcon, CheckIcon } from './Icons';
import { MONTHS_MAP } from '../constants';

interface ConfirmationProps {
  booking: BookingState;
  onHome: () => void;
}

export const Confirmation: React.FC<ConfirmationProps> = ({ booking, onHome }) => {
  const [aiResponse, setAiResponse] = useState<{ message: string; tips: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const savedRef = useRef(false);

  useEffect(() => {
    // Save to local storage once
    if (!savedRef.current) {
      saveBooking(booking);
      savedRef.current = true;
    }

    const fetchConfirmation = async () => {
      try {
        const settings = getSettings();
        
        // 1. Get the template message from settings
        const template = settings.customConfirmationMessage || 
          "Olá {NOME}, seu agendamento para {SERVICOS} no dia {DATA} às {HORARIO} está confirmado! Obrigada pela preferência.";

        // 2. Prepare data for replacement
        const dateStr = booking.selectedDate 
          ? `${booking.selectedDate.getDate()} de ${MONTHS_MAP[booking.selectedDate.getMonth()]}` 
          : '';
        const servicesStr = booking.services
          .map(sId => settings.services.find(s => s.id === sId)?.name)
          .join(', ');

        // 3. Replace placeholders
        const finalMessage = template
          .replace(/{NOME}/g, booking.clientName)
          .replace(/{DATA}/g, dateStr)
          .replace(/{HORARIO}/g, booking.selectedTimeSlot || '')
          .replace(/{SERVICOS}/g, servicesStr);

        // 4. Generate AI tip (still useful to keep separate)
        let tip = "Dica: Hidrate bem suas mãos e pés antes do atendimento para um melhor resultado.";
        try {
           const aiResult = await generateBookingConfirmation(booking);
           if (aiResult && aiResult.tips) {
             tip = aiResult.tips;
           }
        } catch (e) {
          // ignore ai error, keep default tip
        }

        setAiResponse({
          message: finalMessage,
          tips: tip
        });

      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchConfirmation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="text-center space-y-6">
      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
        <CheckIcon className="w-8 h-8 text-green-600" />
      </div>
      
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Agendamento Confirmado!</h2>
        <p className="text-slate-600 mt-2">Obrigado, {booking.clientName}. Seu horário foi reservado.</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 text-left shadow-sm">
        <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <SparklesIcon className="w-5 h-5 text-rose-500" />
          Resumo Inteligente
        </h3>
        
        {loading ? (
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-slate-100 rounded w-3/4"></div>
            <div className="h-4 bg-slate-100 rounded w-full"></div>
            <div className="h-4 bg-slate-100 rounded w-5/6"></div>
          </div>
        ) : aiResponse ? (
          <div className="space-y-4">
             <div className="bg-rose-50 p-4 rounded-lg border border-rose-100">
                <p className="text-sm text-slate-700 italic">"{aiResponse.message}"</p>
                <div className="mt-2 flex justify-end">
                   <button 
                    onClick={() => navigator.clipboard.writeText(aiResponse.message)}
                    className="text-xs text-rose-600 font-medium hover:text-rose-800 flex items-center gap-1"
                   >
                     Copiar mensagem
                   </button>
                </div>
             </div>
             
             <div className="border-t border-slate-100 pt-4">
               <h4 className="text-sm font-semibold text-slate-700 mb-2">Dica Especial da Bella:</h4>
               <p className="text-sm text-slate-600">{aiResponse.tips}</p>
             </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500">Detalhes do agendamento processados com sucesso.</p>
        )}
      </div>

      <button
        onClick={onHome}
        className="text-rose-600 hover:text-rose-700 font-medium text-sm underline"
      >
        Voltar ao início
      </button>
    </div>
  );
};
