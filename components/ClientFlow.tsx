import React, { useState, useEffect } from 'react';
import { BookingState, Service } from '../types';
import { getSettings } from '../services/storage';
import { StepService } from './StepService';
import { StepCalendar } from './StepCalendar';
import { StepForm } from './StepForm';
import { Confirmation } from './Confirmation';

interface ClientFlowProps {
  onBackToHome: () => void;
}

const STEPS = ['Serviços', 'Agenda', 'Dados', 'Conclusão'];

export const ClientFlow: React.FC<ClientFlowProps> = ({ onBackToHome }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [availableServices, setAvailableServices] = useState<Service[]>([]);
  const [bookingData, setBookingData] = useState<BookingState>({
    services: [],
    selectedDate: null,
    selectedTimeSlot: null,
    clientName: '',
    clientPhone: ''
  });

  useEffect(() => {
    const settings = getSettings();
    setAvailableServices(settings.services);
  }, []);

  const handleServiceToggle = (serviceId: string) => {
    setBookingData(prev => {
      const exists = prev.services.includes(serviceId);
      const newServices = exists 
        ? prev.services.filter(id => id !== serviceId)
        : [...prev.services, serviceId];
      
      // Reset date/time if services change because duration changes availability logic conceptually
      return { ...prev, services: newServices, selectedDate: null, selectedTimeSlot: null };
    });
  };

  const updateField = (field: keyof BookingState, value: string | Date | null) => {
    setBookingData(prev => ({ ...prev, [field]: value }));
  };

  const nextStep = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    } else {
      onBackToHome();
    }
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 0: return bookingData.services.length > 0;
      case 1: return !!bookingData.selectedDate && !!bookingData.selectedTimeSlot;
      case 2: return bookingData.clientName.trim().length > 0 && bookingData.clientPhone.trim().length > 0;
      default: return true;
    }
  };

  return (
    <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
      
      {/* Header */}
      <div className="bg-rose-500 p-6 text-white text-center relative">
        <h1 className="text-2xl font-bold tracking-wide">BellaAgenda</h1>
        <p className="text-rose-100 text-sm mt-1">Seu momento de cuidado</p>
      </div>

      {/* Progress Bar */}
      <div className="flex border-b border-slate-100">
        {STEPS.map((label, idx) => (
          <div 
            key={idx}
            className={`flex-1 text-center py-2 text-xs font-medium border-b-2 transition-colors duration-300 ${
              idx <= currentStep ? 'border-rose-500 text-rose-600' : 'border-transparent text-slate-300'
            }`}
          >
            {label}
          </div>
        ))}
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-6">
        {currentStep === 0 && (
          <StepService 
            availableServices={availableServices}
            selectedServices={bookingData.services} 
            onToggleService={handleServiceToggle} 
          />
        )}
        
        {currentStep === 1 && (
          <StepCalendar 
            availableServices={availableServices}
            selectedServices={bookingData.services}
            selectedDate={bookingData.selectedDate}
            selectedTime={bookingData.selectedTimeSlot}
            onSelectDate={(date) => updateField('selectedDate', date)}
            onSelectTime={(time) => updateField('selectedTimeSlot', time)}
          />
        )}

        {currentStep === 2 && (
          <StepForm 
            data={bookingData} 
            onChange={updateField as any} 
          />
        )}

        {currentStep === 3 && (
          <Confirmation booking={bookingData} onHome={onBackToHome} />
        )}
      </div>

      {/* Footer Actions */}
      {currentStep < 3 && (
        <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-between">
          <button
            onClick={prevStep}
            className="px-6 py-2.5 rounded-lg font-medium transition-colors text-slate-600 hover:bg-slate-200 bg-white border border-slate-200"
          >
            Voltar
          </button>
          
          <button
            onClick={nextStep}
            disabled={!isStepValid()}
            className={`px-8 py-2.5 rounded-lg font-medium shadow-sm transition-all ${
              isStepValid()
                ? 'bg-rose-500 text-white hover:bg-rose-600 hover:shadow-md'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            {currentStep === 2 ? 'Confirmar' : 'Próximo'}
          </button>
        </div>
      )}
    </div>
  );
};
