export enum ServiceType {
  HANDS = 'HANDS',
  FEET = 'FEET'
}

export interface Service {
  id: string; 
  name: string;
  durationMinutes: number; 
  price: number;
}

export type BookingStatus = 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';

export interface BookingState {
  services: string[]; 
  selectedDate: Date | null;
  selectedTimeSlot: string | null;
  clientName: string;
  clientPhone: string;
}

export interface StoredBooking extends BookingState {
  id: string;
  createdAt: string;
  selectedDateStr: string; 
  status: BookingStatus;
  finalPrice: number; 
}

export interface DayInfo {
  date: Date;
  isAvailable: boolean;
  isToday: boolean;
  isPast: boolean;
}

export interface BookingConfirmation {
  message: string;
  tips: string;
}

export type ViewState = 'HOME' | 'CLIENT' | 'ADMIN_LOGIN' | 'ADMIN_DASHBOARD' | 'DEV_LOGIN' | 'DEV_DASHBOARD';

export interface SalonSettings {
  workingDays: number[]; 
  openingHour: number;
  closingHour: number;
  lunchStart: string; // Format "HH:mm"
  lunchEnd: string;   // Format "HH:mm"
  services: Service[]; 
  customConfirmationMessage?: string;
}

export interface SalonAccount {
  username: string;
  password: string; // Stored simply for this demo
  expirationDate: string; // ISO String
  createdAt: string;
}
