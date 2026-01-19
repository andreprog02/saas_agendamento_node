
import { Service, Professional, SalonConfig, WeeklySchedule, Category, ThemeConfig } from './types';

export const DAYS_OF_WEEK = [
  'Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'
];

export const THEMES: ThemeConfig[] = [
  {
    id: 'barber-vintage',
    name: 'Barbearia Vintage',
    type: 'barber',
    primary: '#3d2b1f', // Marrom Madeira Escura
    secondary: '#b8860b', // Dourado Envelhecido
    accent: '#e9e4d4', // Bege Papel Antigo
    background: '#faf9f6', // Off-white / Linho
    text: '#1a1411', // Marrom Quase Preto
    fontFamily: "'Playfair Display', serif",
    borderRadius: '4px'
  },
  {
    id: 'barber-urban',
    name: 'Barbearia Urban',
    type: 'barber',
    primary: '#000000', // Black
    secondary: '#3b82f6', // Bright Blue
    accent: '#1f2937', // Gray 800
    background: '#111827', // Gray 900
    text: '#f9fafb',
    fontFamily: "'Inter', sans-serif",
    borderRadius: '12px'
  },
  {
    id: 'salon-rose',
    name: 'Salão Rose Gold',
    type: 'salon',
    primary: '#db2777', // Pink 600
    secondary: '#fb7185', // Rose 400
    accent: '#fdf2f8', // Pink 50
    background: '#fff1f2', // Rose 50
    text: '#4c0519',
    fontFamily: "'Inter', sans-serif",
    borderRadius: '24px'
  },
  {
    id: 'salon-botanica',
    name: 'Salão Botânica',
    type: 'salon',
    primary: '#065f46', // Emerald 800
    secondary: '#10b981', // Emerald 500
    accent: '#ecfdf5', // Emerald 50
    background: '#f0fdf4', // Green 50
    text: '#064e3b',
    fontFamily: "'Inter', sans-serif",
    borderRadius: '32px'
  }
];

export const MOCK_CATEGORIES: Category[] = [
  { id: 'cat1', name: 'Cabelo' },
  { id: 'cat2', name: 'Barba' },
  { id: 'cat3', name: 'Unhas' },
];

export const DEFAULT_WEEKLY_SCHEDULE: WeeklySchedule[] = [
  { day: 0, isOpen: false, start: '09:00', end: '18:00', breakStart: '12:00', breakEnd: '13:00' },
  { day: 1, isOpen: true, start: '09:00', end: '19:00', breakStart: '12:00', breakEnd: '13:00' },
  { day: 2, isOpen: true, start: '09:00', end: '19:00', breakStart: '12:00', breakEnd: '13:00' },
  { day: 3, isOpen: true, start: '09:00', end: '19:00', breakStart: '12:00', breakEnd: '13:00' },
  { day: 4, isOpen: true, start: '09:00', end: '19:00', breakStart: '12:00', breakEnd: '13:00' },
  { day: 5, isOpen: true, start: '09:00', end: '20:00', breakStart: '12:00', breakEnd: '13:00' },
  { day: 6, isOpen: true, start: '09:00', end: '16:00', breakStart: '12:00', breakEnd: '13:00' },
];

export const MOCK_SERVICES: Service[] = [
  { id: '1', name: 'Corte de Cabelo Masculino', duration: 30, price: 50, description: 'Corte moderno com finalização.', categoryId: 'cat1' },
  { id: '2', name: 'Barba Completa', duration: 30, price: 40, description: 'Barba com toalha quente e balm.', categoryId: 'cat2' },
  { id: '3', name: 'Coloração', duration: 90, price: 150, description: 'Aplicação de tintura profissional.', categoryId: 'cat1' },
  { id: '4', name: 'Manicure & Pedicure', duration: 60, price: 80, description: 'Cuidados completos para unhas.', categoryId: 'cat3' },
];

export const MOCK_PROFESSIONALS: Professional[] = [
  {
    id: 'p1',
    name: 'Carlos Oliveira',
    role: 'Barbeiro Master',
    serviceIds: ['1', '2'],
    schedule: DEFAULT_WEEKLY_SCHEDULE,
    exceptions: [],
  },
  {
    id: 'p2',
    name: 'Ana Souza',
    role: 'Estilista & Colorista',
    serviceIds: ['3', '4'],
    schedule: DEFAULT_WEEKLY_SCHEDULE,
    exceptions: [],
  }
];

export const MOCK_SALON_CONFIG: SalonConfig = {
  name: 'Studio Elegance',
  address: 'Rua das Flores, 123 - Centro',
  globalExceptions: [
    { date: '2024-12-25', type: 'holiday', note: 'Natal' },
    { date: '2024-01-01', type: 'holiday', note: 'Ano Novo' },
  ],
  baseSchedule: DEFAULT_WEEKLY_SCHEDULE,
  themeId: 'salon-rose'
};
