
import React, { useState, useEffect, useMemo } from 'react';
import { LayoutDashboard, ShoppingBag, Info } from 'lucide-react';
import AdminPanel from './components/AdminPanel';
import UserPanel from './components/UserPanel';
import { 
  MOCK_SERVICES, 
  MOCK_PROFESSIONALS, 
  MOCK_SALON_CONFIG,
  MOCK_CATEGORIES,
  THEMES
} from './constants';
import { Service, Professional, SalonConfig, Booking, Category, ThemeConfig } from './types';
import { checkScheduleSummary } from './geminiService';

const App: React.FC = () => {
  const [view, setView] = useState<'admin' | 'user'>('user');
  const [services, setServices] = useState<Service[]>(MOCK_SERVICES);
  const [categories, setCategories] = useState<Category[]>(MOCK_CATEGORIES);
  const [professionals, setProfessionals] = useState<Professional[]>(MOCK_PROFESSIONALS);
  const [salonConfig, setSalonConfig] = useState<SalonConfig>(MOCK_SALON_CONFIG);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [dailySummary, setDailySummary] = useState<string>('');

  // Get active theme config
  const activeTheme = useMemo(() => {
    return THEMES.find(t => t.id === salonConfig.themeId) || THEMES[0];
  }, [salonConfig.themeId]);

  useEffect(() => {
    const fetchSummary = async () => {
      const revenue = bookings.reduce((acc, b) => {
        const s = services.find(serv => serv.id === b.serviceId);
        return acc + (s?.price || 0);
      }, 0);
      const summary = await checkScheduleSummary(bookings.length, revenue);
      setDailySummary(summary);
    };
    
    if (bookings.length > 0) {
      fetchSummary();
    }
  }, [bookings, services]);

  const handleNewBooking = (booking: Booking) => {
    setBookings([...bookings, booking]);
  };

  return (
    <div className="min-h-screen transition-colors duration-500 pb-20" style={{ 
      backgroundColor: activeTheme.background, 
      color: activeTheme.text,
      fontFamily: activeTheme.fontFamily
    }}>
      {/* Inject Dynamic CSS Variables */}
      <style>{`
        :root {
          --primary: ${activeTheme.primary};
          --secondary: ${activeTheme.secondary};
          --accent: ${activeTheme.accent};
          --background: ${activeTheme.background};
          --text: ${activeTheme.text};
          --radius: ${activeTheme.borderRadius};
        }

        .text-primary { color: var(--primary) !important; }
        .bg-primary { background-color: var(--primary) !important; }
        .border-primary { border-color: var(--primary) !important; }
        .ring-primary { --tw-ring-color: var(--primary) !important; }
        .focus\\:ring-primary:focus { --tw-ring-color: var(--primary) !important; }
        .bg-accent { background-color: var(--accent) !important; }
        .rounded-theme { border-radius: var(--radius) !important; }

        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes scaleIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        .animate-fadeIn { animation: fadeIn 0.4s ease-out; }
        .animate-scaleIn { animation: scaleIn 0.3s ease-out; }
        
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&display=swap');
      `}</style>

      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-200 px-4 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-theme flex items-center justify-center text-white font-black text-xl shadow-lg">
            {salonConfig.name.charAt(0)}
          </div>
          <span className="font-black text-gray-900 hidden sm:inline-block tracking-tight text-xl uppercase">{salonConfig.name}</span>
        </div>
        <div className="flex bg-gray-100 p-1.5 rounded-theme">
          <button onClick={() => setView('user')} className={`flex items-center gap-2 px-5 py-2.5 rounded-theme text-sm font-black transition-all duration-300 ${view === 'user' ? 'bg-white text-primary shadow-md' : 'text-gray-400 hover:text-gray-800'}`}><ShoppingBag className="w-4 h-4" /> Cliente</button>
          <button onClick={() => setView('admin')} className={`flex items-center gap-2 px-5 py-2.5 rounded-theme text-sm font-black transition-all duration-300 ${view === 'admin' ? 'bg-white text-primary shadow-md' : 'text-gray-400 hover:text-gray-800'}`}><LayoutDashboard className="w-4 h-4" /> Gestão</button>
        </div>
      </nav>

      <main className="flex-1 overflow-y-auto">
        {view === 'admin' ? (
          <div className="animate-fadeIn">
            <div className="max-w-6xl mx-auto px-4 mt-8">
              {dailySummary && (
                <div className="bg-accent border border-primary border-opacity-10 p-5 rounded-theme flex items-start gap-4 shadow-sm">
                  <div className="p-2 bg-primary bg-opacity-10 rounded-theme text-primary"><Info className="w-5 h-5" /></div>
                  <div>
                    <p className="text-xs font-black text-primary uppercase tracking-widest mb-1">Status do Dia</p>
                    <p className="text-sm font-bold text-gray-700 leading-relaxed">{dailySummary}</p>
                  </div>
                </div>
              )}
            </div>
            <AdminPanel 
              services={services} 
              setServices={setServices} 
              professionals={professionals} 
              setProfessionals={setProfessionals} 
              categories={categories} 
              setCategories={setCategories} 
              salonConfig={salonConfig} 
              setSalonConfig={setSalonConfig} 
              bookings={bookings}
              setBookings={setBookings}
            />
          </div>
        ) : (
          <div className="animate-fadeIn">
            <UserPanel 
              services={services} 
              professionals={professionals} 
              categories={categories} 
              salonConfig={salonConfig} 
              bookings={bookings} 
              onConfirm={handleNewBooking} 
            />
          </div>
        )}
      </main>

      <footer className="mt-20 py-8 text-center text-gray-400 text-[10px] font-black uppercase tracking-[0.2em]">
        <p>© 2024 {salonConfig.name} • Agendei Sistema Inteligente</p>
      </footer>
    </div>
  );
};

export default App;
