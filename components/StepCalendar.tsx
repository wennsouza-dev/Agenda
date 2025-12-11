import React, { useState, useMemo, useEffect } from 'react';
import { getCalendarDays, generateTimeSlots, formatDateFriendly } from '../utils';
import { getSettings, getBookings } from '../services/storage';
import { MONTHS_MAP } from '../constants';
import { Service, StoredBooking } from '../types';
import { ChevronLeftIcon, ChevronRightIcon, ClockIcon } from './Icons';

interface StepCalendarProps {
  availableServices: Service[];
  selectedServices: string[];
  selectedDate: Date | null;
  selectedTime: string | null;
  onSelectDate: (date: Date) => void;
  onSelectTime: (time: string) => void;
}

export const StepCalendar: React.FC<StepCalendarProps> = ({
  availableServices,
  selectedServices,
  selectedDate,
  selectedTime,
  onSelectDate,
  onSelectTime
}) => {
  const [currentDateView, setCurrentDateView] = useState(new Date());
  const [existingBookings, setExistingBookings] = useState<StoredBooking[]>([]);

  useEffect(() => {
    // Fetch bookings to calculate availability
    setExistingBookings(getBookings());
  }, []);

  const days = useMemo(() => {
    return getCalendarDays(currentDateView.getFullYear(), currentDateView.getMonth());
  }, [currentDateView]);

  const totalDuration = useMemo(() => {
    return selectedServices.reduce((acc, sId) => {
      const service = availableServices.find(s => s.id === sId);
      return acc + (service ? service.durationMinutes : 0);
    }, 0);
  }, [selectedServices, availableServices]);

  const timeSlots = useMemo(() => {
    if (!selectedDate) return [];
    
    return generateTimeSlots(
      selectedDate,
      totalDuration,
      existingBookings,
      getSettings()
    );
  }, [selectedDate, totalDuration, existingBookings]);

  const handleMonthChange = (delta: number) => {
    const newDate = new Date(currentDateView);
    newDate.setMonth(newDate.getMonth() + delta);
    setCurrentDateView(newDate);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-slate-800 mb-2">Escolha data e horário</h2>
      <p className="text-sm text-slate-500 mb-6">
        Duração total estimada: <span className="font-medium text-rose-600">{Math.floor(totalDuration / 60)}h {totalDuration % 60 > 0 ? `${totalDuration % 60}m` : ''}</span>
      </p>

      {/* Calendar Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => handleMonthChange(-1)} className="p-2 hover:bg-slate-100 rounded-full">
            <ChevronLeftIcon className="w-5 h-5 text-slate-600" />
          </button>
          <span className="font-semibold text-slate-800 text-lg capitalize">
            {MONTHS_MAP[currentDateView.getMonth()]} {currentDateView.getFullYear()}
          </span>
          <button onClick={() => handleMonthChange(1)} className="p-2 hover:bg-slate-100 rounded-full">
            <ChevronRightIcon className="w-5 h-5 text-slate-600" />
          </button>
        </div>

        {/* Days of Week Header */}
        <div className="grid grid-cols-7 mb-2 text-center">
          {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => (
            <span key={i} className="text-xs font-bold text-slate-400 py-2">{d}</span>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: new Date(currentDateView.getFullYear(), currentDateView.getMonth(), 1).getDay() }).map((_, i) => (
            <div key={`empty-${i}`} className="h-10"></div>
          ))}
          
          {days.map((day, idx) => {
            const isSelected = selectedDate && 
              day.date.getDate() === selectedDate.getDate() && 
              day.date.getMonth() === selectedDate.getMonth();
            
            return (
              <button
                key={idx}
                disabled={!day.isAvailable}
                onClick={() => onSelectDate(day.date)}
                className={`
                  h-10 w-full rounded-lg text-sm flex items-center justify-center transition-all
                  ${isSelected ? 'bg-rose-500 text-white shadow-md' : ''}
                  ${!day.isAvailable ? 'text-slate-300 cursor-not-allowed bg-slate-50' : 'hover:bg-rose-100 text-slate-700'}
                  ${day.isToday && !isSelected ? 'border border-rose-300 font-semibold' : ''}
                `}
              >
                {day.date.getDate()}
              </button>
            );
          })}
        </div>
      </div>

      {/* Time Slots */}
      {selectedDate && (
        <div className="animate-fade-in">
          <h3 className="font-medium text-slate-700 mb-3 flex items-center gap-2">
            <ClockIcon className="w-4 h-4" />
            Horários disponíveis para {formatDateFriendly(selectedDate)}
          </h3>
          {timeSlots.length > 0 ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
              {timeSlots.map((time) => (
                <button
                  key={time}
                  onClick={() => onSelectTime(time)}
                  className={`
                    py-2 px-3 rounded-lg text-sm font-medium border transition-all
                    ${selectedTime === time 
                      ? 'bg-rose-500 text-white border-rose-500 shadow-md' 
                      : 'bg-white border-slate-200 text-slate-600 hover:border-rose-300 hover:text-rose-600'}
                  `}
                >
                  {time}
                </button>
              ))}
            </div>
          ) : (
             <p className="text-center text-slate-400 py-4 text-sm bg-slate-50 rounded-lg border border-slate-100">
               Sem horários disponíveis para este dia.
             </p>
          )}
        </div>
      )}
    </div>
  );
};
