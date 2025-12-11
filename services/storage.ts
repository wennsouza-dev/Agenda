import { BookingState, StoredBooking, SalonSettings, SalonAccount } from '../types';
import { DEFAULT_SERVICES, OPENING_HOUR, CLOSING_HOUR } from '../constants';

const BOOKINGS_KEY = 'bella_bookings';
const ACCOUNTS_KEY = 'bella_accounts'; // Replaces simple admin creds
const SETTINGS_KEY = 'bella_settings';

const DEV_PIN = '220624';

// Default settings
const DEFAULT_SETTINGS: SalonSettings = {
  workingDays: [2, 3, 4, 5, 6], // Tue to Sat
  openingHour: OPENING_HOUR,
  closingHour: CLOSING_HOUR,
  lunchStart: '12:00',
  lunchEnd: '13:00',
  services: DEFAULT_SERVICES,
  customConfirmationMessage: "Olá {NOME}, seu agendamento para {SERVICOS} no dia {DATA} às {HORARIO} está confirmado! Obrigada pela preferência."
};

export const getSettings = (): SalonSettings => {
  try {
    const data = localStorage.getItem(SETTINGS_KEY);
    return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
  } catch (e) {
    return DEFAULT_SETTINGS;
  }
};

export const saveSettings = (settings: SalonSettings) => {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
};

export const saveBooking = (booking: BookingState): StoredBooking => {
  const bookings = getBookings();
  const settings = getSettings();
  
  const initialPrice = booking.services.reduce((acc, sId) => {
    const s = settings.services.find(srv => srv.id === sId);
    return acc + (s ? s.price : 0);
  }, 0);

  const newBooking: StoredBooking = {
    ...booking,
    id: Date.now().toString(36) + Math.random().toString(36).substr(2),
    createdAt: new Date().toISOString(),
    selectedDateStr: booking.selectedDate?.toISOString() || new Date().toISOString(),
    status: 'CONFIRMED',
    finalPrice: initialPrice
  };

  bookings.push(newBooking);
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
  return newBooking;
};

export const updateBooking = (updatedBooking: StoredBooking) => {
  const bookings = getBookings();
  const index = bookings.findIndex(b => b.id === updatedBooking.id);
  if (index !== -1) {
    bookings[index] = updatedBooking;
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
  }
};

export const getBookings = (): StoredBooking[] => {
  try {
    const data = localStorage.getItem(BOOKINGS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
};

// --- Developer & Account Logic ---

export const verifyDeveloperPin = (pin: string): boolean => {
  return pin === DEV_PIN;
};

export const getAccounts = (): SalonAccount[] => {
  try {
    const data = localStorage.getItem(ACCOUNTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
};

export const createAccount = (username: string, initialPass: string) => {
  const accounts = getAccounts();
  if (accounts.find(a => a.username === username)) {
    throw new Error('Usuário já existe');
  }

  // Set expiration to 30 days from now
  const expDate = new Date();
  expDate.setDate(expDate.getDate() + 30);

  const newAccount: SalonAccount = {
    username,
    password: initialPass,
    expirationDate: expDate.toISOString(),
    createdAt: new Date().toISOString()
  };

  accounts.push(newAccount);
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
};

export const deleteAccount = (username: string) => {
  const accounts = getAccounts();
  const filtered = accounts.filter(a => a.username !== username);
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(filtered));
};

export const renewAccount = (username: string) => {
  const accounts = getAccounts();
  const account = accounts.find(a => a.username === username);
  if (account) {
    const currentExp = new Date(account.expirationDate);
    const now = new Date();
    
    // If expired, start 30 days from today. If active, add 30 days to current expiration.
    const baseDate = currentExp < now ? now : currentExp;
    baseDate.setDate(baseDate.getDate() + 30);
    
    account.expirationDate = baseDate.toISOString();
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  }
};

export const authenticateManicure = (username: string, password: string): { success: boolean; message?: string } => {
  const accounts = getAccounts();
  const account = accounts.find(a => a.username === username);

  if (!account) return { success: false, message: 'Usuário não encontrado.' };
  if (account.password !== password) return { success: false, message: 'Senha incorreta.' };
  
  const now = new Date();
  const exp = new Date(account.expirationDate);
  if (now > exp) return { success: false, message: 'Acesso expirado. Contate o desenvolvedor para renovação.' };

  return { success: true };
};

export const changePassword = (username: string, oldPass: string, newPass: string): { success: boolean; message?: string } => {
  const accounts = getAccounts();
  const index = accounts.findIndex(a => a.username === username);

  if (index === -1) return { success: false, message: 'Usuário não encontrado.' };
  
  if (accounts[index].password !== oldPass) {
    return { success: false, message: 'Senha atual incorreta.' };
  }

  accounts[index].password = newPass;
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  return { success: true };
};
