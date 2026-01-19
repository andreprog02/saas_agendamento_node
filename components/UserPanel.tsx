
import React, { useState, useMemo } from 'react';
import { 
  Calendar as CalendarIcon, Clock, User, Scissors, Check, 
  ChevronRight, ArrowLeft, Star, MapPin, CheckCircle2, Coffee, Tag, DollarSign, ChevronLeft, UserCircle
} from 'lucide-react';
import { Service, Professional, SalonConfig, Booking, WeeklySchedule, Category } from '../types';
import { DAYS_OF_WEEK } from '../constants';

interface UserPanelProps {
  services: Service[];
  professionals: Professional[];
  categories: Category[];
  salonConfig: SalonConfig;
  bookings: Booking[];
  onConfirm: (booking: Booking) => void;
}

const UserPanel: React.FC<UserPanelProps> = ({ 
  services, professionals, categories, salonConfig, bookings, onConfirm 
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5 | 6 | 7>(1);
  const [selection, setSelection] = useState({
    categoryId: '',
    serviceId: '',
    professionalId: '',
    date: '',
    time: '',
    customerName: '',
    customerPhone: ''
  });

  const selectedCategory = categories.find(c => c.id === selection.categoryId);
  const selectedService = services.find(s => s.id === selection.serviceId);
  const selectedPro = professionals.find(p => p.id === selection.professionalId);

  // LÓGICA DE DISPONIBILIDADE DE DIA (VEM ANTES DO CALENDÁRIO)
  const isSalonAvailableOnDay = (dateIso: string): boolean => {
    const date = new Date(dateIso + 'T00:00:00');
    const dayOfWeek = date.getDay();
    const salonExc = salonConfig.globalExceptions.find(exc => exc.date === dateIso);
    if (salonExc && (salonExc.type === 'holiday' || salonExc.type === 'off_day')) return false;
    const salonDaySchedule = salonConfig.baseSchedule.find(s => s.day === dayOfWeek);
    return !!salonDaySchedule && salonDaySchedule.isOpen;
  };

  const isProfessionalAvailableOnDay = (pro: Professional, dateIso: string): boolean => {
    if (!isSalonAvailableOnDay(dateIso)) return false;
    const proExc = pro.exceptions.find(exc => exc.date === dateIso);
    if (proExc && (proExc.type === 'off_day' || proExc.type === 'holiday')) return false;
    const date = new Date(dateIso + 'T00:00:00');
    const dayOfWeek = date.getDay();
    const proDaySchedule = pro.schedule.find(s => s.day === dayOfWeek);
    return !!proDaySchedule && proDaySchedule.isOpen;
  };

  // LÓGICA DE DISPONIBILIDADE DE HORÁRIO
  const isProfessionalAvailableAtTime = (pro: Professional, dateIso: string, timeStr: string): boolean => {
    if (!isProfessionalAvailableOnDay(pro, dateIso)) return false;

    const date = new Date(dateIso + 'T00:00:00');
    const dayOfWeek = date.getDay();
    
    // 1. Horário do Salão (Exceção vs Escala Padrão)
    const salonExc = salonConfig.globalExceptions.find(exc => exc.date === dateIso);
    if (salonExc && salonExc.type === 'special_hours') {
       if (timeStr < (salonExc.start || '00:00') || timeStr >= (salonExc.end || '23:59')) return false;
    } else {
       const salonSched = salonConfig.baseSchedule.find(s => s.day === dayOfWeek)!;
       if (timeStr < salonSched.start || timeStr >= salonSched.end) return false;
    }

    // 2. Horário do Profissional (Folga Parcial vs Escala Individual)
    const proExc = pro.exceptions.find(exc => exc.date === dateIso);
    if (proExc && proExc.type === 'special_hours') {
        // Se for folga parcial, o horário da exceção é o bloqueio
        if (timeStr >= (proExc.start || '00:00') && timeStr < (proExc.end || '23:59')) return false;
    }
    
    const proSched = pro.schedule.find(s => s.day === dayOfWeek)!;
    if (timeStr < proSched.start || timeStr >= proSched.end) return false;

    // 3. Horários Passados (Hoje)
    const now = new Date();
    const todayIso = now.toISOString().split('T')[0];
    if (dateIso === todayIso) {
      const [h, m] = timeStr.split(':').map(Number);
      const slotTime = new Date();
      slotTime.setHours(h, m, 0, 0);
      if (slotTime <= now) return false;
    }

    // 4. Conflitos de Agendamento
    const hasCollision = bookings.some(b => b.professionalId === pro.id && b.date === dateIso && b.startTime === timeStr);
    return !hasCollision;
  };

  const allPossibleSlots = [
    "07:00", "07:30", "08:00", "08:30", "09:00", "09:30", "10:00", "10:30", 
    "11:00", "11:30", "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", 
    "15:00", "15:30", "16:00", "16:30", "17:00", "17:30", "18:00", "18:30", 
    "19:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00"
  ];

  const availableTimeSlots = useMemo(() => {
    if (!selection.date || !selectedPro) return [];
    return allPossibleSlots.filter(slot => isProfessionalAvailableAtTime(selectedPro, selection.date, slot));
  }, [selection.date, selectedPro, bookings, salonConfig]);

  const calendarData = useMemo(() => {
    const months = [];
    const today = new Date();
    today.setHours(0,0,0,0);
    for (let i = 0; i < 60; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const iso = d.toISOString().split('T')[0];
      const monthLabel = d.toLocaleDateString('pt-BR', { month: 'long' });
      const year = d.getFullYear();
      let monthObj = months.find(m => m.monthName === monthLabel && m.year === year);
      if (!monthObj) {
        monthObj = { monthName: monthLabel, year, days: [] };
        months.push(monthObj);
      }
      const isWorking = selectedPro ? isProfessionalAvailableOnDay(selectedPro, iso) : isSalonAvailableOnDay(iso);
      monthObj.days.push({ dateIso: iso, dayNum: d.getDate(), isWorking, weekday: d.getDay() });
    }
    return months;
  }, [selectedPro, salonConfig]);

  const applyPhoneMask = (value: string) => {
    const raw = value.replace(/\D/g, '').slice(0, 11);
    let masked = raw;
    if (raw.length > 0) masked = `(${raw.slice(0, 2)}`;
    if (raw.length > 2) masked += `) ${raw.slice(2, 3)}`;
    if (raw.length > 3) masked += ` ${raw.slice(3, 7)}`;
    if (raw.length > 7) masked += `-${raw.slice(7)}`;
    return masked;
  };

  const handleBookingConfirm = () => {
    if (!selectedService || !selectedPro) return;
    onConfirm({
      id: Math.random().toString(36).substr(2, 4).toUpperCase(),
      serviceId: selection.serviceId,
      professionalId: selection.professionalId,
      customerName: selection.customerName,
      customerPhone: selection.customerPhone,
      date: selection.date,
      startTime: selection.time,
      endTime: "N/A",
    });
    setStep(7);
  };

  return (
    <div className="max-w-xl mx-auto p-4 md:py-12">
      <div className="bg-white rounded-theme shadow-2xl overflow-hidden border border-gray-100">
        <div className="bg-primary p-12 text-white text-center relative overflow-hidden">
           <div className="relative z-10">
              <h1 className="text-3xl font-black tracking-tight mb-2 uppercase">{salonConfig.name}</h1>
              <p className="text-white/70 text-sm font-bold flex items-center justify-center gap-1"><MapPin className="w-4 h-4" /> {salonConfig.address}</p>
           </div>
           {step < 7 && (
            <div className="flex justify-center gap-2 mt-10 px-6 relative z-10">
              {[1, 2, 3, 4, 5, 6].map(s => (
                <div key={s} className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${step >= s ? 'bg-white shadow-lg' : 'bg-white/20'}`} />
              ))}
            </div>
           )}
        </div>

        <div className="p-8 md:p-12 min-h-[550px]">
          {step === 1 && (
            <div className="space-y-8 animate-fadeIn">
              <h2 className="text-2xl font-black text-gray-900 tracking-tight">O que deseja hoje?</h2>
              <div className="grid grid-cols-1 gap-4">
                {categories.map(cat => (
                  <button key={cat.id} onClick={() => { setSelection({ ...selection, categoryId: cat.id }); setStep(2); }} className="w-full flex items-center justify-between p-7 rounded-theme border border-gray-100 bg-gray-50 hover:bg-white hover:border-primary transition-all group shadow-sm text-left">
                    <span className="font-black text-xl text-gray-900 group-hover:text-primary">{cat.name}</span>
                    <div className="p-2 bg-white rounded-full group-hover:bg-primary group-hover:text-white shadow-sm transition-all"><ChevronRight className="w-6 h-6" /></div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-8 animate-fadeIn">
              <button onClick={() => setStep(1)} className="flex items-center gap-2 text-gray-400 font-black text-xs uppercase hover:text-primary"><ArrowLeft className="w-4 h-4" /> Voltar</button>
              <h2 className="text-2xl font-black text-gray-900 tracking-tight">Escolha o Serviço</h2>
              <div className="space-y-4">
                {services.filter(s => s.categoryId === selection.categoryId).map(service => (
                  <button key={service.id} onClick={() => { setSelection({ ...selection, serviceId: service.id }); setStep(3); }} className="w-full flex items-center justify-between p-7 rounded-theme border border-gray-100 bg-gray-50 hover:bg-white hover:border-primary transition-all group text-left">
                    <div>
                      <h3 className="font-black text-xl text-gray-900 group-hover:text-primary">{service.name}</h3>
                      <div className="flex gap-4 mt-2">
                        <span className="flex items-center gap-1 text-[10px] font-black text-gray-400 uppercase"><Clock className="w-3.5 h-3.5" /> {service.duration} min</span>
                        <span className="flex items-center gap-1 text-[10px] font-black text-primary uppercase"><DollarSign className="w-3.5 h-3.5" /> R$ {service.price}</span>
                      </div>
                    </div>
                    <div className="p-2 bg-white rounded-full group-hover:bg-primary group-hover:text-white shadow-sm transition-all"><ChevronRight className="w-5 h-5" /></div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-8 animate-fadeIn">
              <button onClick={() => setStep(2)} className="flex items-center gap-2 text-gray-400 font-black text-xs uppercase hover:text-primary"><ArrowLeft className="w-4 h-4" /> Voltar</button>
              <h2 className="text-2xl font-black text-gray-900 tracking-tight">Quem te atenderá?</h2>
              <div className="grid grid-cols-1 gap-4">
                {professionals.filter(p => p.serviceIds.includes(selection.serviceId)).map(pro => (
                  <button key={pro.id} onClick={() => { setSelection({ ...selection, professionalId: pro.id }); setStep(4); }} className={`w-full flex items-center gap-6 p-6 rounded-theme border-2 transition-all text-left ${selection.professionalId === pro.id ? 'bg-accent border-primary' : 'bg-gray-50 border-gray-50 hover:border-primary'}`}>
                    <div className="w-20 h-20 rounded-theme bg-white overflow-hidden shadow-md flex-shrink-0 border-2 border-white flex items-center justify-center">
                      {pro.imageUrl ? (
                        <img src={pro.imageUrl} className="w-full h-full object-cover" alt={pro.name} />
                      ) : (
                        <UserCircle className="w-12 h-12 text-gray-200" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-black text-2xl text-gray-900 leading-none mb-1">{pro.name}</h3>
                      <p className="text-xs text-primary font-black uppercase tracking-widest opacity-70">{pro.role}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-8 animate-fadeIn">
              <button onClick={() => setStep(3)} className="flex items-center gap-2 text-gray-400 font-black text-xs uppercase hover:text-primary"><ArrowLeft className="w-4 h-4" /> Voltar</button>
              <h2 className="text-2xl font-black text-gray-900 tracking-tight">Selecione o Dia</h2>
              <div className="space-y-10">
                {calendarData.map((month, mIdx) => (
                  <div key={mIdx}>
                    <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-4">{month.monthName} <span className="text-gray-300">{month.year}</span></h3>
                    <div className="grid grid-cols-7 gap-1 mb-2">
                       {['D','S','T','Q','Q','S','S'].map((d,i) => <div key={i} className="text-center text-[10px] font-black text-gray-300">{d}</div>)}
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                      {Array.from({ length: month.days[0].weekday }).map((_, i) => <div key={`p-${i}`} className="p-3" />)}
                      {month.days.map((day, dIdx) => (
                        <button key={dIdx} disabled={!day.isWorking} onClick={() => { setSelection({ ...selection, date: day.dateIso }); setStep(5); }} className={`p-3 rounded-lg text-sm font-black transition-all aspect-square flex items-center justify-center ${!day.isWorking ? 'opacity-20 bg-gray-50 text-gray-300' : selection.date === day.dateIso ? 'bg-primary text-white shadow-xl scale-110' : 'bg-white border border-gray-100 text-gray-600 hover:border-primary hover:text-primary'}`}>
                          {day.dayNum}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-8 animate-fadeIn">
              <button onClick={() => setStep(4)} className="flex items-center gap-2 text-gray-400 font-black text-xs uppercase hover:text-primary"><ArrowLeft className="w-4 h-4" /> Voltar</button>
              <h2 className="text-2xl font-black text-gray-900 tracking-tight">Horário do Agendamento</h2>
              {availableTimeSlots.length === 0 ? (
                <div className="bg-gray-50 p-10 rounded-theme border border-dashed border-gray-200 text-center">
                   <p className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">Infelizmente não há horários livres para este dia.</p>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  {availableTimeSlots.map(t => (
                    <button key={t} onClick={() => { setSelection({ ...selection, time: t }); setStep(6); }} className={`py-5 rounded-theme border-2 font-black text-sm transition-all ${selection.time === t ? 'bg-primary border-primary text-white shadow-xl' : 'bg-white border-gray-100 text-gray-700 hover:border-primary'}`}>
                      {t}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {step === 6 && (
            <div className="space-y-8 animate-fadeIn">
              <button onClick={() => setStep(5)} className="flex items-center gap-2 text-gray-400 font-black text-xs uppercase hover:text-primary"><ArrowLeft className="w-4 h-4" /> Voltar</button>
              <h2 className="text-2xl font-black text-gray-900 tracking-tight">Finalizar Reserva</h2>
              <div className="bg-primary p-8 rounded-theme text-white shadow-2xl space-y-4">
                 <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-theme overflow-hidden border-2 border-white/20">
                       {selectedPro?.imageUrl ? <img src={selectedPro.imageUrl} className="w-full h-full object-cover" alt="Pro" /> : <UserCircle className="w-full h-full opacity-30" />}
                    </div>
                    <div>
                      <p className="text-xl font-black">{selectedService?.name}</p>
                      <p className="text-xs font-bold opacity-70">com {selectedPro?.name}</p>
                    </div>
                 </div>
                 <div className="flex gap-4 text-xs font-black bg-white/10 p-4 rounded-xl">
                    <span><CalendarIcon className="w-4 h-4 inline mr-1" /> {selection.date.split('-').reverse().join('/')}</span>
                    <span><Clock className="w-4 h-4 inline mr-1" /> {selection.time}</span>
                 </div>
              </div>
              <div className="space-y-4">
                <input type="text" placeholder="Seu Nome" value={selection.customerName} onChange={e => setSelection({...selection, customerName: e.target.value})} className="w-full p-6 bg-gray-50 rounded-theme font-bold border-none shadow-inner" />
                <input type="tel" placeholder="(00) 0 0000-0000" value={selection.customerPhone} onChange={e => setSelection({...selection, customerPhone: applyPhoneMask(e.target.value)})} className="w-full p-6 bg-gray-50 rounded-theme font-bold border-none shadow-inner" />
                <button onClick={handleBookingConfirm} disabled={!selection.customerName || selection.customerPhone.length < 15} className="w-full bg-primary text-white py-7 rounded-theme font-black text-xl hover:opacity-90 transition shadow-2xl disabled:opacity-50 uppercase tracking-widest">Confirmar Agora</button>
              </div>
            </div>
          )}

          {step === 7 && (
            <div className="text-center py-16 animate-scaleIn">
              <div className="w-24 h-24 bg-accent text-primary rounded-full mx-auto mb-10 flex items-center justify-center shadow-inner">
                <CheckCircle2 className="w-12 h-12" />
              </div>
              <h2 className="text-4xl font-black text-gray-900 tracking-tight mb-2">Sucesso!</h2>
              <p className="text-gray-400 font-bold mb-10">Sua reserva foi agendada e está garantida.</p>
              <button onClick={() => { setSelection({ categoryId: '', serviceId: '', professionalId: '', date: '', time: '', customerName: '', customerPhone: '' }); setStep(1); }} className="px-10 py-5 bg-primary text-white rounded-theme font-black uppercase text-sm tracking-widest shadow-xl">Voltar ao Início</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserPanel;
