import { Service } from './types';

export const OPENING_HOUR = 8; // 08:00
export const CLOSING_HOUR = 20; // 20:00
export const SERVICE_DURATION_MINUTES = 90; // 1h 30m

export const DEFAULT_SERVICES: Service[] = [
  {
    id: 'HANDS',
    name: "Manicure (Mãos)",
    durationMinutes: SERVICE_DURATION_MINUTES,
    price: 35.00
  },
  {
    id: 'FEET',
    name: "Pedicure (Pés)",
    durationMinutes: SERVICE_DURATION_MINUTES,
    price: 35.00
  }
];

export const DAYS_OF_WEEK_MAP = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
export const MONTHS_MAP = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];
