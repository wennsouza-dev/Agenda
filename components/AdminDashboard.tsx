import React, { useEffect, useState } from 'react';
import { StoredBooking, SalonSettings, Service, BookingStatus } from '../types';
import { getBookings, updateBooking, getSettings, saveSettings } from '../services/storage';
import { MONTHS_MAP, DAYS_OF_WEEK_MAP } from '../constants';
import { formatCurrency } from '../utils';
import { CalendarIcon, CheckIcon, SparklesIcon, ClockIcon } from './Icons';

interface AdminDashboardProps {
  onLogout: () => void;
}

interface ConfirmationModalState {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState<'BOOKINGS' | 'SETTINGS'>('BOOKINGS');
  const [bookings, setBookings] = useState<StoredBooking[]>([]);
  const [editingBooking, setEditingBooking] = useState<StoredBooking | null>(null);
  
  // Financial State
  const [dailyRevenue, setDailyRevenue] = useState(0);
  const [periodRevenue, setPeriodRevenue] = useState(0);
  
  // Filter State
  const [filterStartDate, setFilterStartDate] = useState(() => {
    const d = new Date();
    d.setDate(1); // Default to start of current month
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  });
  const [filterEndDate, setFilterEndDate] = useState(() => {
     const d = new Date();
     const year = d.getFullYear();
     const month = String(d.getMonth() + 1).padStart(2, '0');
     const day = String(d.getDate()).padStart(2, '0');
     return `${year}-${month}-${day}`;
  });

  // Settings State
  const [settings, setSettings] = useState<SalonSettings>(getSettings());
  const [showSaveConfirm, setShowSaveConfirm] = useState(false);
  
  // New Service Inputs
  const [newServiceName, setNewServiceName] = useState('');
  const [newServicePrice, setNewServicePrice] = useState('');
  const [newServiceDuration, setNewServiceDuration] = useState('90');

  // Confirmation Modal State
  const [confirmation, setConfirmation] = useState<ConfirmationModalState>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {}
  });

  useEffect(() => {
    loadBookings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Recalculate revenue whenever bookings or filter dates change
  useEffect(() => {
    calculateRevenue(bookings);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterStartDate, filterEndDate, bookings]);

  const calculateRevenue = (currentBookings: StoredBooking[]) => {
    const today = new Date();
    const completedBookings = currentBookings.filter(b => b.status === 'COMPLETED');

    // Daily Revenue
    const dayTotal = completedBookings.reduce((acc, b) => {
      const bDate = new Date(b.selectedDateStr);
      // Check if it's the same calendar day (local time)
      if (bDate.getDate() === today.getDate() && 
          bDate.getMonth() === today.getMonth() && 
          bDate.getFullYear() === today.getFullYear()) {
        return acc + b.finalPrice;
      }
      return acc;
    }, 0);

    // Period Revenue - Compare YYYY-MM-DD strings
    const periodTotal = completedBookings.reduce((acc, b) => {
      const bDate = new Date(b.selectedDateStr);
      const year = bDate.getFullYear();
      const month = String(bDate.getMonth() + 1).padStart(2, '0');
      const day = String(bDate.getDate()).padStart(2, '0');
      const bDateStr = `${year}-${month}-${day}`;

      if (bDateStr >= filterStartDate && bDateStr <= filterEndDate) {
        return acc + b.finalPrice;
      }
      return acc;
    }, 0);

    setDailyRevenue(dayTotal);
    setPeriodRevenue(periodTotal);
  };

  const loadBookings = () => {
    const loaded = getBookings();
    // Sort: Pending/Confirmed first, then completed, then cancelled. Within that, by date.
    loaded.sort((a, b) => {
        const dateA = new Date(a.selectedDateStr).getTime();
        const dateB = new Date(b.selectedDateStr).getTime();
        return dateA - dateB;
    });
    setBookings(loaded);
  };

  const handleFilterClick = () => {
    // Logic is handled by useEffect now, but kept for UI feedback if needed
    calculateRevenue(bookings);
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

  // --- Actions ---

  const handleBookingUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingBooking) {
      requestConfirmation(
        'Salvar Alterações',
        'Deseja realmente salvar as alterações neste agendamento?',
        () => {
          updateBooking(editingBooking);
          setEditingBooking(null);
          loadBookings();
        }
      );
    }
  };

  const handleStatusChange = (booking: StoredBooking, newStatus: BookingStatus) => {
    let title = '';
    let message = '';
    
    if (newStatus === 'CANCELLED') {
      title = 'Cancelar Agendamento';
      message = 'Deseja realmente CANCELAR este agendamento? O horário ficará disponível novamente.';
    } else if (newStatus === 'COMPLETED') {
      title = 'Concluir Agendamento';
      message = 'Deseja marcar como REALIZADO? O valor será somado ao caixa do dia.';
    } else {
      title = 'Reativar Agendamento';
      message = 'Deseja reativar este agendamento para o status Confirmado?';
    }

    requestConfirmation(title, message, () => {
      // Create updated object
      const updated = { ...booking, status: newStatus };
      // Update in storage
      updateBooking(updated);
      // Reload UI
      loadBookings();
    });
  };

  const handleSaveSettings = () => {
    requestConfirmation(
      'Salvar Configurações',
      'Deseja aplicar as novas configurações?',
      () => {
        saveSettings(settings);
        setShowSaveConfirm(true);
        setTimeout(() => setShowSaveConfirm(false), 2000);
      }
    );
  };

  const toggleDay = (dayIndex: number) => {
    setSettings(prev => {
      const exists = prev.workingDays.includes(dayIndex);
      const newDays = exists 
        ? prev.workingDays.filter(d => d !== dayIndex)
        : [...prev.workingDays, dayIndex].sort();
      return { ...prev, workingDays: newDays };
    });
  };

  const updateServicePrice = (id: string, newPrice: number) => {
    setSettings(prev => ({
      ...prev,
      services: prev.services.map(s => s.id === id ? { ...s, price: newPrice } : s)
    }));
  };

  const updateServiceDuration = (id: string, newDuration: number) => {
    setSettings(prev => ({
      ...prev,
      services: prev.services.map(s => s.id === id ? { ...s, durationMinutes: newDuration } : s)
    }));
  };

  const removeService = (id: string) => {
    requestConfirmation(
      'Remover Serviço',
      'Tem certeza que deseja remover este serviço da lista?',
      () => {
        setSettings(prev => ({
          ...prev,
          services: prev.services.filter(s => s.id !== id)
        }));
      }
    );
  };

  const addNewService = (e: React.FormEvent) => {
    e.preventDefault();
    if (newServiceName && newServicePrice && newServiceDuration) {
      const newService: Service = {
        id: Date.now().toString(),
        name: newServiceName,
        price: parseFloat(newServicePrice),
        durationMinutes: parseInt(newServiceDuration)
      };
      setSettings(prev => ({
        ...prev,
        services: [...prev.services, newService]
      }));
      setNewServiceName('');
      setNewServicePrice('');
      setNewServiceDuration('90');
    }
  };

  const getServiceNames = (ids: string[]) => {
    return ids.map(id => {
       const s = settings.services.find(s => s.id === id);
       return s ? s.name : '(Serviço Removido)';
    }).join(', ');
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return `${DAYS_OF_WEEK_MAP[d.getDay()]}, ${d.getDate()} de ${MONTHS_MAP[d.getMonth()]}`;
  };

  const getStatusStyle = (status: string) => {
    switch(status) {
      case 'CANCELLED': return 'bg-slate-100 text-slate-500 border-slate-200';
      case 'COMPLETED': return 'bg-green-100 text-green-700 border-green-200';
      default: return 'bg-blue-100 text-blue-700 border-blue-200';
    }
  };

  const getStatusLabel = (status: string, time: string) => {
      if (status === 'CANCELLED') return 'Cancelado';
      if (status === 'COMPLETED') return 'Realizado';
      return time;
  };

  return (
    <div className="w-full max-w-4xl bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col h-[90vh] relative">
      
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

      {/* Header */}
      <div className="bg-slate-800 p-6 text-white flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Painel Administrativo</h2>
          <div className="flex space-x-4 mt-2">
            <button 
              onClick={() => setActiveTab('BOOKINGS')}
              className={`text-sm font-medium pb-1 border-b-2 transition-colors ${activeTab === 'BOOKINGS' ? 'border-rose-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
            >
              Agendamentos
            </button>
            <button 
              onClick={() => setActiveTab('SETTINGS')}
              className={`text-sm font-medium pb-1 border-b-2 transition-colors ${activeTab === 'SETTINGS' ? 'border-rose-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
            >
              Configurações
            </button>
          </div>
        </div>
        <button 
          onClick={onLogout}
          className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm transition-colors"
        >
          Sair
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
        
        {/* BOOKINGS TAB */}
        {activeTab === 'BOOKINGS' && (
          <>
             {/* Financial Summary Cards */}
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                {/* Daily Card */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-center">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Ganhos Hoje</span>
                    <span className="text-2xl font-bold text-slate-800 mt-1">{formatCurrency(dailyRevenue)}</span>
                </div>
                
                {/* Period Card with Filter */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Filtro de Ganhos</span>
                    </div>
                    <div className="flex gap-2 mb-3">
                      <input 
                        type="date" 
                        value={filterStartDate}
                        onChange={e => setFilterStartDate(e.target.value)}
                        className="w-full text-xs border border-slate-600 rounded p-1.5 text-white bg-slate-800 focus:ring-1 focus:ring-rose-500 outline-none [color-scheme:dark]"
                      />
                      <span className="self-center text-slate-400">-</span>
                      <input 
                        type="date" 
                        value={filterEndDate}
                        onChange={e => setFilterEndDate(e.target.value)}
                        className="w-full text-xs border border-slate-600 rounded p-1.5 text-white bg-slate-800 focus:ring-1 focus:ring-rose-500 outline-none [color-scheme:dark]"
                      />
                    </div>
                    <div className="flex justify-between items-end">
                       <span className="text-2xl font-bold text-rose-600">{formatCurrency(periodRevenue)}</span>
                       <button 
                        onClick={handleFilterClick}
                        className="text-xs bg-slate-800 text-white px-3 py-1.5 rounded hover:bg-slate-700 transition-colors"
                       >
                         Filtrar
                       </button>
                    </div>
                </div>
             </div>

            {bookings.length === 0 ? (
              <div className="text-center py-20 text-slate-400">
                <p className="text-lg">Nenhum agendamento encontrado.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.map((booking) => (
                  <div key={booking.id} className={`bg-white p-6 rounded-xl border shadow-sm transition-all ${booking.status === 'CANCELLED' ? 'opacity-60 bg-slate-50 border-slate-200' : 'border-slate-200 hover:border-rose-200'}`}>
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                           <span className={`text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wider border ${getStatusStyle(booking.status)}`}>
                             {getStatusLabel(booking.status, booking.selectedTimeSlot || '')}
                           </span>
                           <span className="font-semibold text-slate-800">
                             {formatDate(booking.selectedDateStr)}
                           </span>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900">{booking.clientName}</h3>
                        <p className="text-slate-500 text-sm">{booking.clientPhone}</p>
                      </div>
                      
                      <div className="lg:text-right">
                        <p className="text-slate-700 font-medium text-sm">{getServiceNames(booking.services)}</p>
                        <p className={`font-bold mt-1 text-lg ${booking.status === 'COMPLETED' ? 'text-green-600' : 'text-rose-600'}`}>
                          {formatCurrency(booking.finalPrice)}
                        </p>
                        
                        <div className="mt-3 flex gap-2 lg:justify-end">
                          {booking.status === 'CONFIRMED' && (
                            <>
                              <button 
                                onClick={() => handleStatusChange(booking, 'COMPLETED')}
                                className="px-3 py-1 text-sm bg-green-50 text-green-700 rounded-md border border-green-200 hover:bg-green-100 flex items-center gap-1 font-medium transition-colors"
                              >
                                <CheckIcon className="w-3 h-3" /> Realizado
                              </button>
                              <button 
                                onClick={() => setEditingBooking(booking)}
                                className="px-3 py-1 text-sm bg-blue-50 text-blue-600 rounded-md border border-blue-100 hover:bg-blue-100 transition-colors"
                              >
                                Editar
                              </button>
                              <button 
                                onClick={() => handleStatusChange(booking, 'CANCELLED')}
                                className="px-3 py-1 text-sm bg-red-50 text-red-600 rounded-md border border-red-100 hover:bg-red-100 transition-colors"
                              >
                                Cancelar
                              </button>
                            </>
                          )}
                          {booking.status === 'COMPLETED' && (
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded">
                                  Computado no caixa
                                </span>
                                <button 
                                  onClick={() => handleStatusChange(booking, 'CONFIRMED')}
                                  className="text-xs text-slate-400 underline hover:text-slate-600"
                                >
                                  Desfazer
                                </button>
                              </div>
                          )}
                           {booking.status === 'CANCELLED' && (
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-red-600 font-medium bg-red-50 px-2 py-1 rounded">
                                  Horário liberado
                                </span>
                                <button 
                                  onClick={() => handleStatusChange(booking, 'CONFIRMED')}
                                  className="text-xs text-slate-400 underline hover:text-slate-600"
                                >
                                  Reativar
                                </button>
                              </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* SETTINGS TAB */}
        {activeTab === 'SETTINGS' && (
          <div className="max-w-3xl mx-auto space-y-8">
            
            {/* Custom Message */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <span className="text-2xl">💬</span> Mensagem de Confirmação (WhatsApp)
                </h3>
                <p className="text-sm text-slate-500 mb-2">
                    Esta mensagem será exibida ao final do agendamento para o cliente copiar.
                    Use <strong>{'{NOME}'}</strong>, <strong>{'{DATA}'}</strong>, <strong>{'{HORARIO}'}</strong> e <strong>{'{SERVICOS}'}</strong> para substituir pelos dados reais.
                </p>
                <textarea
                    value={settings.customConfirmationMessage || ''}
                    onChange={(e) => setSettings({...settings, customConfirmationMessage: e.target.value})}
                    className="w-full h-24 p-3 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-rose-500 outline-none bg-white text-slate-900"
                    placeholder="Olá {NOME}, seu agendamento para {DATA}..."
                />
            </div>

            {/* Services Management */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <SparklesIcon className="w-5 h-5 text-rose-500" />
                Gerenciar Serviços
              </h3>
              
              <div className="space-y-4 mb-6">
                <div className="grid grid-cols-12 gap-2 text-xs font-semibold text-slate-400 uppercase mb-2 px-3">
                    <div className="col-span-5">Nome</div>
                    <div className="col-span-3">Preço (R$)</div>
                    <div className="col-span-3">Duração (min)</div>
                    <div className="col-span-1"></div>
                </div>
                {settings.services.map((service) => (
                  <div key={service.id} className="grid grid-cols-12 gap-2 items-center p-3 bg-slate-50 rounded-lg border border-slate-100">
                    <div className="col-span-5 font-medium text-slate-700 truncate">{service.name}</div>
                    <div className="col-span-3">
                       <input 
                          type="number"
                          value={service.price}
                          onChange={(e) => updateServicePrice(service.id, Number(e.target.value))}
                          className="w-full px-2 py-1 border border-slate-300 rounded text-sm focus:ring-1 focus:ring-rose-500 outline-none bg-white text-slate-900"
                        />
                    </div>
                    <div className="col-span-3">
                        <input 
                          type="number"
                          step="5"
                          value={service.durationMinutes}
                          onChange={(e) => updateServiceDuration(service.id, Number(e.target.value))}
                          className="w-full px-2 py-1 border border-slate-300 rounded text-sm focus:ring-1 focus:ring-rose-500 outline-none bg-white text-slate-900"
                        />
                    </div>
                    <div className="col-span-1 text-right">
                        <button 
                            onClick={() => removeService(service.id)}
                            className="text-red-500 hover:text-red-700"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                        </button>
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={addNewService} className="grid grid-cols-12 gap-2 items-end pt-4 border-t border-slate-100">
                <div className="col-span-5">
                  <label className="block text-xs font-medium text-slate-500 mb-1">Novo Serviço</label>
                  <input 
                    type="text" 
                    placeholder="Ex: Spa dos Pés"
                    value={newServiceName}
                    onChange={(e) => setNewServiceName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-rose-500 outline-none bg-white text-slate-900"
                  />
                </div>
                <div className="col-span-3">
                  <label className="block text-xs font-medium text-slate-500 mb-1">Valor</label>
                  <input 
                    type="number" 
                    placeholder="0.00"
                    value={newServicePrice}
                    onChange={(e) => setNewServicePrice(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-rose-500 outline-none bg-white text-slate-900"
                  />
                </div>
                <div className="col-span-2">
                    <label className="block text-xs font-medium text-slate-500 mb-1">Minutos</label>
                    <input 
                        type="number" 
                        step="15"
                        placeholder="90"
                        value={newServiceDuration}
                        onChange={(e) => setNewServiceDuration(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-rose-500 outline-none bg-white text-slate-900"
                    />
                </div>
                <div className="col-span-2">
                    <button 
                    type="submit"
                    disabled={!newServiceName || !newServicePrice}
                    className="w-full py-2 bg-rose-500 text-white rounded-lg text-sm font-medium hover:bg-rose-600 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                    Add
                    </button>
                </div>
              </form>
            </div>

            {/* Business Hours */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <CalendarIcon className="w-5 h-5 text-rose-500" />
                Horários e Funcionamento
              </h3>
              
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-700 mb-2">Dias de Atendimento</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {DAYS_OF_WEEK_MAP.map((day, idx) => (
                    <button
                        key={idx}
                        onClick={() => toggleDay(idx)}
                        className={`py-2 px-3 rounded-lg text-sm font-medium border transition-all ${
                        settings.workingDays.includes(idx)
                            ? 'bg-rose-500 text-white border-rose-500'
                            : 'bg-white text-slate-500 border-slate-200 hover:border-rose-200'
                        }`}
                    >
                        {day}
                    </button>
                    ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                      <h4 className="font-semibold text-slate-900 flex items-center gap-2"><ClockIcon className="w-4 h-4"/> Expediente</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">Abertura</label>
                        <select 
                            value={settings.openingHour}
                            onChange={(e) => setSettings({...settings, openingHour: Number(e.target.value)})}
                            className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none bg-white text-slate-900"
                        >
                            {Array.from({ length: 12 }).map((_, i) => (
                            <option key={i} value={i + 6}>{i + 6}:00</option>
                            ))}
                        </select>
                        </div>
                        <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">Fechamento</label>
                        <select 
                            value={settings.closingHour}
                            onChange={(e) => setSettings({...settings, closingHour: Number(e.target.value)})}
                            className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none bg-white text-slate-900"
                        >
                            {Array.from({ length: 12 }).map((_, i) => (
                            <option key={i} value={i + 13}>{i + 13}:00</option>
                            ))}
                        </select>
                        </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-semibold text-slate-900 flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                        Horário de Almoço (Bloqueio)
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Início</label>
                            <input 
                                type="time" 
                                value={settings.lunchStart}
                                onChange={(e) => setSettings({...settings, lunchStart: e.target.value})}
                                className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none bg-white text-slate-900"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Fim</label>
                            <input 
                                type="time" 
                                value={settings.lunchEnd}
                                onChange={(e) => setSettings({...settings, lunchEnd: e.target.value})}
                                className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none bg-white text-slate-900"
                            />
                        </div>
                    </div>
                  </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-4 pb-6">
              {showSaveConfirm && (
                <span className="text-green-600 text-sm font-medium animate-fade-in flex items-center gap-1">
                  <CheckIcon className="w-4 h-4" /> Salvo com sucesso!
                </span>
              )}
              <button 
                onClick={handleSaveSettings}
                className="px-6 py-2.5 bg-slate-800 text-white rounded-lg font-medium hover:bg-slate-900 transition-colors"
              >
                Salvar Alterações
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Edit Modal Form */}
      {editingBooking && (
        <div className="absolute inset-0 z-40 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md animate-fade-in">
            <h3 className="text-xl font-bold text-slate-900 mb-4">Editar Agendamento</h3>
            <form onSubmit={handleBookingUpdate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nome do Cliente</label>
                <input 
                  type="text" 
                  value={editingBooking.clientName}
                  onChange={e => setEditingBooking({...editingBooking, clientName: e.target.value})}
                  className="w-full p-2 border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Horário</label>
                  <input 
                    type="time" 
                    value={editingBooking.selectedTimeSlot || ''}
                    onChange={e => setEditingBooking({...editingBooking, selectedTimeSlot: e.target.value})}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-white text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Valor (R$)</label>
                  <input 
                    type="number" 
                    value={editingBooking.finalPrice}
                    onChange={e => setEditingBooking({...editingBooking, finalPrice: Number(e.target.value)})}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-white text-slate-900"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Data</label>
                <input 
                  type="date" 
                  value={new Date(editingBooking.selectedDateStr).toISOString().split('T')[0]}
                  onChange={e => {
                    const d = new Date(e.target.value);
                    d.setHours(12,0,0,0);
                    setEditingBooking({...editingBooking, selectedDateStr: d.toISOString(), selectedDate: d});
                  }}
                  className="w-full p-2 border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button 
                  type="button"
                  onClick={() => setEditingBooking(null)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-rose-500 text-white hover:bg-rose-600 rounded-lg font-medium"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};