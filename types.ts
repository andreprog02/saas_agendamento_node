
export interface Category {
  id: string;
  name: string;
}

export interface Service {
  id: string;
  name: string;
  duration: number; // in minutes
  price: number;
  description: string;
  categoryId?: string;
}

export interface WeeklySchedule {
  day: number; // 0-6 (Sunday-Saturday)
  isOpen: boolean;
  start: string; // HH:mm
  end: string; // HH:mm
  breakStart?: string; // HH:mm
  breakEnd?: string; // HH:mm
}

export interface ExceptionDate {
  date: string; // YYYY-MM-DD
  type: 'holiday' | 'special_hours' | 'off_day';
  start?: string;
  end?: string;
  note?: string;
}

export interface Professional {
  id: string;
  name: string;
  role: string;
  imageUrl?: string;
  serviceIds: string[];
  schedule: WeeklySchedule[];
  exceptions: ExceptionDate[];
}

export interface Booking {
  id: string;
  serviceId: string;
  professionalId: string;
  customerName: string;
  customerPhone: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
}

export interface SalonConfig {
  name: string;
  address: string;
  globalExceptions: ExceptionDate[];
  baseSchedule: WeeklySchedule[];
  themeId: string;
}

export interface ThemeConfig {
  id: string;
  name: string;
  type: 'barber' | 'salon';
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
  fontFamily: string;
  borderRadius: string;
}
