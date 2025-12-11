import { DAYS_OF_WEEK_MAP, MONTHS_MAP } from './constants';
import { DayInfo, SalonSettings, StoredBooking, Service } from './types';
import { getSettings } from './services/storage';

export const isWorkingDay = (date: Date): boolean => {
  const { workingDays } = getSettings();
  const day = date.getDay();
  return workingDays.includes(day);
};

export const getCalendarDays = (year: number, month: number): DayInfo[] => {
  const days: DayInfo[] = [];
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const startDayOfWeek = firstDay.getDay(); 
  for (let i = 0; i < startDayOfWeek; i++) {
     // filler
  }

  for (let d = 1; d <= lastDay.getDate(); d++) {
    const currentDate = new Date(year, month, d);
    const isPast = currentDate < today;
    const isToday = currentDate.getTime() === today.getTime();
    
    days.push({
      date: currentDate,
      isAvailable: isWorkingDay(currentDate) && !isPast,
      isToday,
      isPast
    });
  }

  return days;
};

export const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

export const formatDateFriendly = (date: Date) => {
  return `${DAYS_OF_WEEK_MAP[date.getDay()]}, ${date.getDate()} de ${MONTHS_MAP[date.getMonth()]}`;
};

// --- Time Slot Logic ---

// Convert "HH:mm" to minutes since midnight
const timeToMinutes = (timeStr: string): number => {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
};

// Convert minutes to "HH:mm"
const minutesToTime = (minutes: number): string => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
};

const getServiceDuration = (serviceIds: string[], allServices: Service[]): number => {
  return serviceIds.reduce((acc, id) => {
    const s = allServices.find(srv => srv.id === id);
    return acc + (s ? s.durationMinutes : 0);
  }, 0);
};

/**
 * Generates available time slots considering:
 * 1. Working Hours
 * 2. Lunch Break
 * 3. Existing Bookings (with 15min post-service buffer)
 * 4. Duration of the NEW service being booked
 */
export const generateTimeSlots = (
  date: Date,
  newServiceDuration: number,
  existingBookings: StoredBooking[],
  settings: SalonSettings
): string[] => {
  
  const slots: string[] = [];
  const BUFFER_MINUTES = 15;

  const openingMins = settings.openingHour * 60;
  const closingMins = settings.closingHour * 60;
  const lunchStartMins = timeToMinutes(settings.lunchStart);
  const lunchEndMins = timeToMinutes(settings.lunchEnd);

  // Filter bookings for the selected date and active status
  const dayBookings = existingBookings.filter(b => {
    if (b.status === 'CANCELLED') return false;
    const bDate = new Date(b.selectedDateStr);
    return bDate.getDate() === date.getDate() && 
           bDate.getMonth() === date.getMonth() && 
           bDate.getFullYear() === date.getFullYear();
  });

  // Calculate occupied intervals [start, end_with_buffer]
  const occupiedIntervals = dayBookings.map(b => {
    const startMins = timeToMinutes(b.selectedTimeSlot!);
    const duration = getServiceDuration(b.services, settings.services);
    // The previous service occupies its duration PLUS the 15 min buffer
    // So the next slot cannot start until existing End + 15
    return {
      start: startMins,
      end: startMins + duration + BUFFER_MINUTES
    };
  });

  // Iterate through the day in 15-minute steps
  // We check if a service STARTING at 'currentMins' fits.
  let currentMins = openingMins;

  while (currentMins + newServiceDuration <= closingMins) {
    const proposedStart = currentMins;
    const proposedEnd = currentMins + newServiceDuration;

    let isAvailable = true;

    // 1. Check Lunch Collision
    // If the service overlaps with lunch at all
    // Logic: (StartA < EndB) and (EndA > StartB)
    if (proposedStart < lunchEndMins && proposedEnd > lunchStartMins) {
      isAvailable = false;
    }

    // 2. Check Booking Collisions
    if (isAvailable) {
      for (const interval of occupiedIntervals) {
        // Standard overlap check:
        // New Service Start < Existing Service Effective End (Service + 15min)
        // AND New Service End > Existing Service Start
        // Note: We usually don't need a buffer BEFORE the new service, 
        // only that the previous service has finished + buffer.
        
        if (proposedStart < interval.end && proposedEnd > interval.start) {
          isAvailable = false;
          break;
        }
      }
    }

    if (isAvailable) {
      slots.push(minutesToTime(proposedStart));
    }

    // Step by 15 minutes to offer flexible start times
    currentMins += 15; 
  }

  return slots;
};
