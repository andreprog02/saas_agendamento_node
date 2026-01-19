
import React, { useState, useRef, memo } from 'react';
import { 
  Plus, Trash2, Calendar, Users, Scissors, Clock, MapPin, 
  Settings, CheckCircle, AlertTriangle, X, Camera, Save, Coffee, DollarSign, Tag, Edit3, Palette, Check, Phone, User as UserIcon, CalendarDays, ChevronRight, LayoutGrid, TrendingUp, Users2,
  ArrowLeft, ChevronDown, Info, CalendarRange, Image as ImageIcon, CalendarCheck, Briefcase, Plane, UserCircle
} from 'lucide-react';
import { Service, Professional, SalonConfig, WeeklySchedule, ExceptionDate, Category, Booking } from '../types';
import { DAYS_OF_WEEK, THEMES } from '../constants';

const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean, onClose: () => void, title: string, children?: React.ReactNode }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
      <div className="bg-white w-full max-w-4xl rounded-theme shadow-2xl flex flex-col max-h-[95vh] overflow-hidden border border-gray-100 animate-scaleIn">
        <div className="px-8 py-5 border-b border-gray-100 flex items-center justify-between bg-primary text-white">
          <h2 className="text-sm font-black uppercase tracking-[0.2em]">{title}</h2>
          <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full transition"><X className="w-5 h-5" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-8 bg-gray-50/30">{children}</div>
      </div>
    </div>
  );
};

const ServiceForm = memo(({ 
  data, 
  categories, 
  onChange, 
  onSave 
}: { 
  data: Partial<Service>, 
  categories: Category[], 
  onChange: (updates: Partial<Service>) => void, 
  onSave: () => void 
}) => (
  <div className="space-y-6">
    <div>
      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-1 block">Nome do Serviço</label>
      <input 
        type="text" 
        value={data.name || ''} 
        placeholder="Ex: Corte de Cabelo"
        onChange={e => onChange({ name: e.target.value })} 
        className="w-full p-5 bg-white rounded-theme font-bold border-none focus:ring-2 focus:ring-primary shadow-sm" 
      />
    </div>
    <div>
      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-1 block">Descrição Curta</label>
      <input 
        type="text" 
        value={data.description || ''} 
        placeholder="Ex: Corte moderno com lavagem inclusa"
        onChange={e => onChange({ description: e.target.value })} 
        className="w-full p-5 bg-white rounded-theme font-bold border-none focus:ring-2 focus:ring-primary shadow-sm" 
      />
    </div>
    <div>
      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-1 block">Categoria</label>
      <select 
        value={data.categoryId || ''} 
        onChange={e => onChange({ categoryId: e.target.value })} 
        className="w-full p-5 bg-white rounded-theme font-bold border-none focus:ring-2 focus:ring-primary shadow-sm"
      >
        <option value="">Sem categoria</option>
        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
    </div>
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-1 block">Duração (Min)</label>
        <input 
          type="number" 
          value={data.duration || ''} 
          onChange={e => onChange({ duration: parseInt(e.target.value) || 0 })} 
          className="w-full p-5 bg-white rounded-theme font-bold border-none focus:ring-2 focus:ring-primary shadow-sm" 
        />
      </div>
      <div>
        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-1 block">Preço (R$)</label>
        <input 
          type="number" 
          value={data.price || ''} 
          onChange={e => onChange({ price: parseInt(e.target.value) || 0 })} 
          className="w-full p-5 bg-white rounded-theme font-bold border-none focus:ring-2 focus:ring-primary shadow-sm" 
        />
      </div>
    </div>
    <button 
      onClick={(e) => {
        e.preventDefault();
        onSave();
      }} 
      className="w-full py-5 bg-primary text-white font-black uppercase tracking-widest rounded-theme shadow-xl hover:opacity-90 transition active:scale-[0.98]"
    >
      <Save className="w-5 h-5 inline-block mr-2" /> Salvar Serviço
    </button>
  </div>
));

interface AdminPanelProps {
  services: Service[];
  setServices: React.Dispatch<React.SetStateAction<Service[]>>;
  professionals: Professional[];
  setProfessionals: React.Dispatch<React.SetStateAction<Professional[]>>;
  categories: Category[];
  setCategories: React.Dispatch<React.SetStateAction<Category[]>>;
  salonConfig: SalonConfig;
  setSalonConfig: React.Dispatch<React.SetStateAction<SalonConfig>>;
  bookings: Booking[];
  setBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ 
  services, setServices, 
  professionals, setProfessionals, 
  categories, setCategories,
  salonConfig, setSalonConfig,
  bookings, setBookings
}) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'bookings' | 'services' | 'professionals' | 'settings'>('dashboard');
  const [isProModalOpen, setIsProModalOpen] = useState(false);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [newService, setNewService] = useState<Partial<Service>>({ name: '', duration: 30, price: 0, categoryId: '', description: '' });
  const [editingPro, setEditingPro] = useState<Professional | null>(null);
  const [newPro, setNewPro] = useState<Partial<Professional>>({
    name: '', role: '', serviceIds: [], schedule: JSON.parse(JSON.stringify(salonConfig.baseSchedule)), exceptions: [], imageUrl: ''
  });
  
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);

  const [salonException, setSalonException] = useState<Partial<ExceptionDate>>({ 
    date: '', type: 'holiday', note: '', start: '09:00', end: '18:00' 
  });
  
  const [proException, setProException] = useState<Partial<ExceptionDate & { endDate?: string }>>({ 
    date: '', endDate: '', type: 'off_day', note: '', start: '09:00', end: '18:00' 
  });

  const [showSavedToast, setShowSavedToast] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const checkBookingsOnRange = (dateStart: string, dateEnd: string | undefined, proId?: string) => {
    const start = new Date(dateStart + 'T00:00:00');
    const end = dateEnd ? new Date(dateEnd + 'T23:59:59') : new Date(dateStart + 'T23:59:59');
    
    return bookings.filter(b => {
      const bDate = new Date(b.date + 'T00:00:00');
      const matchesDate = bDate >= start && bDate <= end;
      const matchesPro = proId ? b.professionalId === proId : true;
      return matchesDate && matchesPro;
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        if (editingPro) setEditingPro({...editingPro, imageUrl: base64});
        else setNewPro({...newPro, imageUrl: base64});
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddSalonException = () => {
    if (!salonException.date) return;
    const conflicts = checkBookingsOnRange(salonException.date, undefined);
    if (conflicts.length > 0) {
      setErrorMsg(`Existem ${conflicts.length} agendamentos no dia ${salonException.date}. Não é possível fechar o salão.`);
      return;
    }
    setSalonConfig({
      ...salonConfig,
      globalExceptions: [...salonConfig.globalExceptions, { ...salonException } as ExceptionDate]
    });
    setSalonException({ date: '', type: 'holiday', note: '', start: '09:00', end: '18:00' });
    setErrorMsg(null);
  };

  const handleAddProException = (currentPro: Professional) => {
    if (!proException.date) return;
    
    const datesToAdd: string[] = [];
    const start = new Date(proException.date + 'T00:00:00');
    const end = proException.endDate ? new Date(proException.endDate + 'T00:00:00') : start;
    
    let current = new Date(start);
    while (current <= end) {
      datesToAdd.push(current.toISOString().split('T')[0]);
      current.setDate(current.getDate() + 1);
    }

    const allConflicts = checkBookingsOnRange(proException.date, proException.endDate || proException.date, currentPro.id);
    if (allConflicts.length > 0) {
      setErrorMsg(`O profissional ${currentPro.name} já possui ${allConflicts.length} agendamentos neste período de folga.`);
      return;
    }

    const newExceptions: ExceptionDate[] = datesToAdd.map(d => ({
      date: d,
      type: proException.type as any,
      note: proException.note,
      start: proException.start,
      end: proException.end
    }));

    const updatedPro = {
      ...currentPro,
      exceptions: [...currentPro.exceptions, ...newExceptions]
    };

    if (editingPro) setEditingPro(updatedPro);
    else setNewPro(updatedPro);
    
    setProException({ date: '', endDate: '', type: 'off_day', note: '', start: '09:00', end: '18:00' });
    setErrorMsg(null);
  };

  const handleSaveService = () => {
    const data = editingService || newService;
    if (!data.name) {
      setErrorMsg("O nome do serviço é obrigatório.");
      return;
    }
    
    if (editingService) {
      setServices(prev => prev.map(s => s.id === editingService.id ? { ...editingService } as Service : s));
    } else {
      const fullService: Service = {
        ...data,
        id: Date.now().toString(),
        name: data.name || 'Serviço Sem Nome',
        duration: data.duration || 30,
        price: data.price || 0,
        description: data.description || '',
        categoryId: data.categoryId || ''
      } as Service;
      setServices(prev => [...prev, fullService]);
    }
    
    setEditingService(null);
    setIsServiceModalOpen(false);
    setNewService({ name: '', duration: 30, price: 0, categoryId: '', description: '' });
    setShowSavedToast(true);
    setTimeout(() => setShowSavedToast(false), 3000);
  };

  const handleSaveProfessional = () => {
    const data = editingPro || newPro;
    if (!data.name) return;
    if (editingPro) {
      setProfessionals(prev => prev.map(p => p.id === editingPro.id ? { ...editingPro } : p));
    } else {
      setProfessionals(prev => [...prev, { ...data, id: Date.now().toString() } as Professional]);
    }
    setEditingPro(null);
    setIsProModalOpen(false);
    setNewPro({ name: '', role: '', serviceIds: [], schedule: JSON.parse(JSON.stringify(salonConfig.baseSchedule)), exceptions: [], imageUrl: '' });
    setShowSavedToast(true);
    setTimeout(() => setShowSavedToast(false), 3000);
  };

  const handleUpdateBooking = () => {
    if (!editingBooking) return;
    setBookings(prev => prev.map(b => b.id === editingBooking.id ? editingBooking : b));
    setEditingBooking(null);
  };

  const totalRevenue = bookings.reduce((acc, b) => {
    const s = services.find(serv => serv.id === b.serviceId);
    return acc + (s?.price || 0);
  }, 0);

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 relative">
      {showSavedToast && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-green-600 text-white px-8 py-4 rounded-theme shadow-2xl z-[200] flex items-center gap-3 animate-fadeIn">
          <CheckCircle className="w-5 h-5" />
          <span className="font-black uppercase text-xs tracking-widest">Sucesso!</span>
        </div>
      )}

      {errorMsg && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 bg-red-600 text-white px-6 py-4 rounded-theme shadow-2xl z-[200] flex items-center gap-3 animate-fadeIn">
          <AlertTriangle className="w-5 h-5" />
          <span className="font-bold text-xs">{errorMsg}</span>
          <button onClick={() => setErrorMsg(null)} className="ml-4 hover:opacity-70"><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* MODAL EDIÇÃO DE AGENDAMENTO */}
      <Modal 
        isOpen={!!editingBooking} 
        onClose={() => setEditingBooking(null)} 
        title="Editar Agendamento"
      >
        {editingBooking && (
          <div className="space-y-6">
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Data</label>
              <input 
                type="date" 
                value={editingBooking.date} 
                onChange={e => setEditingBooking({...editingBooking, date: e.target.value})} 
                className="w-full p-4 bg-gray-50 rounded-theme font-bold border-none" 
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Profissional</label>
              <select 
                value={editingBooking.professionalId} 
                onChange={e => setEditingBooking({...editingBooking, professionalId: e.target.value})} 
                className="w-full p-4 bg-gray-50 rounded-theme font-bold border-none"
              >
                {professionals.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Serviço</label>
              <select 
                value={editingBooking.serviceId} 
                onChange={e => setEditingBooking({...editingBooking, serviceId: e.target.value})} 
                className="w-full p-4 bg-gray-50 rounded-theme font-bold border-none"
              >
                {services.map(s => (
                  <option key={s.id} value={s.id}>{s.name} - R$ {s.price}</option>
                ))}
              </select>
            </div>
            <button 
              onClick={handleUpdateBooking} 
              className="w-full py-5 bg-primary text-white font-black uppercase tracking-widest rounded-theme shadow-xl hover:opacity-90 transition active:scale-95"
            >
              Atualizar Agendamento
            </button>
          </div>
        )}
      </Modal>

      {/* MODAL SERVIÇOS - NOVO / EDITAR */}
      <Modal 
        isOpen={isServiceModalOpen || !!editingService} 
        onClose={() => { setIsServiceModalOpen(false); setEditingService(null); }} 
        title={editingService ? "Editar Serviço" : "Novo Serviço"}
      >
        <ServiceForm 
          data={editingService || newService} 
          categories={categories}
          onChange={(updates) => {
            if (editingService) setEditingService({...editingService, ...updates});
            else setNewService({...newService, ...updates});
          }}
          onSave={handleSaveService}
        />
      </Modal>

      {/* MODAL EDIÇÃO DE PROFISSIONAL COMPLETO */}
      <Modal 
        isOpen={isProModalOpen || !!editingPro} 
        onClose={() => { setIsProModalOpen(false); setEditingPro(null); setErrorMsg(null); }} 
        title={editingPro ? `Perfil de ${editingPro.name}` : "Novo Especialista"}
      >
        <div className="space-y-12">
          {/* SEÇÃO 1: Identidade */}
          <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight mb-8 flex items-center gap-3">
               <UserCircle className="w-5 h-5 text-primary" /> Informações Básicas
            </h3>
            <div className="flex flex-col md:flex-row gap-10 items-start">
              <div className="relative group">
                <div className="w-32 h-32 rounded-3xl overflow-hidden border-4 border-gray-50 shadow-inner bg-gray-100 flex items-center justify-center">
                  {(editingPro?.imageUrl || newPro.imageUrl) ? (
                    <img src={editingPro?.imageUrl || newPro.imageUrl} className="w-full h-full object-cover" alt="Preview" />
                  ) : (
                    <UserIcon className="w-12 h-12 text-gray-300" />
                  )}
                  <button onClick={() => fileInputRef.current?.click()} className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white rounded-3xl">
                    <Camera className="w-6 h-6" />
                  </button>
                  <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
                </div>
                <div className="mt-2 text-center">
                   <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Alterar Foto</p>
                </div>
              </div>
              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">Nome do Profissional</label>
                  <input 
                    type="text" 
                    placeholder="Ex: João da Silva"
                    value={editingPro ? editingPro.name : newPro.name} 
                    onChange={e => editingPro ? setEditingPro({...editingPro, name: e.target.value}) : setNewPro({...newPro, name: e.target.value})} 
                    className="w-full p-4 bg-gray-50 rounded-xl font-bold border-none focus:ring-2 focus:ring-primary shadow-inner" 
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">Especialidade / Cargo</label>
                  <input 
                    type="text" 
                    placeholder="Ex: Barbeiro Sênior"
                    value={editingPro ? editingPro.role : newPro.role} 
                    onChange={e => editingPro ? setEditingPro({...editingPro, role: e.target.value}) : setNewPro({...newPro, role: e.target.value})} 
                    className="w-full p-4 bg-gray-50 rounded-xl font-bold border-none focus:ring-2 focus:ring-primary shadow-inner" 
                  />
                </div>
              </div>
            </div>
          </div>

          {/* SEÇÃO 2: Escala Semanal */}
          <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight mb-8 flex items-center gap-3">
               <Clock className="w-5 h-5 text-primary" /> Grade de Escala Semanal
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(editingPro?.schedule || newPro.schedule || []).map((day, idx) => (
                <div key={idx} className={`flex items-center justify-between p-4 rounded-xl border transition-all ${day.isOpen ? 'bg-white border-primary/20 shadow-sm' : 'bg-gray-50 border-gray-100 opacity-60'}`}>
                  <div className="flex items-center gap-3">
                    <input 
                      type="checkbox" 
                      checked={day.isOpen} 
                      onChange={e => {
                        const newSched = [...((editingPro || newPro).schedule || [])];
                        newSched[idx] = { ...day, isOpen: e.target.checked };
                        editingPro ? setEditingPro({...editingPro, schedule: newSched}) : setNewPro({...newPro, schedule: newSched});
                      }} 
                      className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary" 
                    />
                    <span className="text-xs font-black text-gray-700 w-20">{DAYS_OF_WEEK[day.day]}</span>
                  </div>
                  {day.isOpen && (
                    <div className="flex items-center gap-2">
                      <input type="time" value={day.start} onChange={e => {
                        const newSched = [...((editingPro || newPro).schedule || [])];
                        newSched[idx] = { ...day, start: e.target.value };
                        editingPro ? setEditingPro({...editingPro, schedule: newSched}) : setNewPro({...newPro, schedule: newSched});
                      }} className="bg-gray-100 border-none text-[10px] font-black p-2 rounded-lg shadow-inner" />
                      <span className="text-[10px] font-black text-gray-300">ÁS</span>
                      <input type="time" value={day.end} onChange={e => {
                        const newSched = [...((editingPro || newPro).schedule || [])];
                        newSched[idx] = { ...day, end: e.target.value };
                        editingPro ? setEditingPro({...editingPro, schedule: newSched}) : setNewPro({...newPro, schedule: newSched});
                      }} className="bg-gray-100 border-none text-[10px] font-black p-2 rounded-lg shadow-inner" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* SEÇÃO 3: Férias e Ausências */}
          <div className="bg-indigo-50/30 p-8 rounded-2xl border border-indigo-100 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-black text-indigo-900 uppercase tracking-tight flex items-center gap-3">
                <Plane className="w-5 h-5 text-indigo-600" /> Gestão de Férias & Folgas
              </h3>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              {/* Form de Adição */}
              <div className="lg:col-span-5 space-y-4">
                <div className="bg-white p-6 rounded-2xl border border-indigo-100 shadow-sm space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[9px] font-black text-gray-400 block mb-1">INÍCIO</label>
                      <input type="date" value={proException.date} onChange={e => setProException({...proException, date: e.target.value})} className="w-full p-3 rounded-xl bg-gray-50 text-xs font-bold border-none" />
                    </div>
                    <div>
                      <label className="text-[9px] font-black text-gray-400 block mb-1">FIM (OPCIONAL)</label>
                      <input type="date" value={proException.endDate} onChange={e => setProException({...proException, endDate: e.target.value})} className="w-full p-3 rounded-xl bg-gray-50 text-xs font-bold border-none" />
                    </div>
                  </div>
                  <div>
                    <label className="text-[9px] font-black text-gray-400 block mb-1">TIPO</label>
                    <select value={proException.type} onChange={e => setProException({...proException, type: e.target.value as any})} className="w-full p-3 rounded-xl bg-gray-50 text-xs font-bold border-none">
                      <option value="off_day">Ausência Inteira (Férias/Folga)</option>
                      <option value="special_hours">Folga Parcial (Horário)</option>
                    </select>
                  </div>
                  {proException.type === 'special_hours' && (
                    <div className="flex items-center gap-2 bg-indigo-50/50 p-3 rounded-xl border border-indigo-100">
                      <input type="time" value={proException.start} onChange={e => setProException({...proException, start: e.target.value})} className="bg-transparent text-xs font-black border-none focus:ring-0 p-0" />
                      <span className="text-[10px] font-black text-indigo-300">ATÉ</span>
                      <input type="time" value={proException.end} onChange={e => setProException({...proException, end: e.target.value})} className="bg-transparent text-xs font-black border-none focus:ring-0 p-0" />
                    </div>
                  )}
                  <input type="text" placeholder="Motivo (Ex: Viagem, Médico...)" value={proException.note} onChange={e => setProException({...proException, note: e.target.value})} className="w-full p-3 rounded-xl bg-gray-50 text-xs font-bold border-none shadow-inner" />
                  <button onClick={() => handleAddProException((editingPro || newPro) as Professional)} className="w-full py-4 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-lg hover:brightness-110 active:scale-95 transition-all">
                    Bloquear Datas na Agenda
                  </button>
                </div>
              </div>

              {/* Lista do que já foi cadastrado */}
              <div className="lg:col-span-7 space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {(editingPro || newPro).exceptions?.length === 0 ? (
                  <div className="text-center py-20 border-2 border-dashed border-indigo-200 rounded-2xl bg-white/50">
                    <CalendarRange className="w-8 h-8 text-indigo-100 mx-auto mb-2" />
                    <p className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Nenhuma ausência registrada</p>
                  </div>
                ) : (
                  (editingPro || newPro).exceptions.sort((a,b) => a.date.localeCompare(b.date)).map((ex, i) => (
                    <div key={i} className="group bg-white border border-indigo-100 p-4 rounded-2xl shadow-sm flex items-center justify-between hover:border-indigo-300 transition-all">
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-xl flex flex-col items-center justify-center min-w-[55px] ${ex.type === 'off_day' ? 'bg-indigo-600 text-white' : 'bg-indigo-100 text-indigo-600'}`}>
                          <span className="text-xs font-black leading-none">{ex.date.split('-')[2]}</span>
                          <span className="text-[8px] font-black uppercase opacity-80">
                            {new Date(ex.date + 'T00:00:00').toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-black text-gray-800 leading-tight">{ex.note || (ex.type === 'off_day' ? 'Folga' : 'Horário Reduzido')}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[9px] font-black text-indigo-400 uppercase tracking-tighter">
                              {ex.type === 'off_day' ? 'DIA INTEIRO' : `DAS ${ex.start} ÀS ${ex.end}`}
                            </span>
                          </div>
                        </div>
                      </div>
                      <button 
                        onClick={() => {
                          const next = (editingPro || newPro).exceptions.filter((_, idx) => idx !== i);
                          editingPro ? setEditingPro({...editingPro, exceptions: next}) : setNewPro({...newPro, exceptions: next});
                        }} 
                        className="p-2 text-gray-300 hover:text-red-500 transition-all bg-gray-50 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Botão Salvar Principal do Modal */}
          <div className="pt-6 border-t border-gray-100 flex justify-end">
            <button 
              onClick={handleSaveProfessional} 
              className="bg-primary text-white flex items-center gap-3 px-12 py-5 rounded-theme font-black uppercase tracking-widest text-sm shadow-2xl hover:brightness-110 active:scale-95 transition-all group"
            >
              <Save className="w-5 h-5 group-hover:rotate-12 transition-transform" />
              Salvar Perfil do Especialista
            </button>
          </div>
        </div>
      </Modal>

      <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight uppercase">Dashboard Administrativo</h1>
          <p className="text-gray-500 font-medium italic">Gestão Inteligente {salonConfig.name}</p>
        </div>
        <div className="flex bg-white p-1.5 rounded-theme shadow-sm border border-gray-100 flex-wrap">
          {['dashboard', 'bookings', 'services', 'professionals', 'settings'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab as any)} className={`px-5 py-2.5 rounded-theme font-bold text-sm transition-all ${activeTab === tab ? 'bg-primary text-white shadow-lg' : 'text-gray-400 hover:text-gray-800'}`}>
              {tab.charAt(0).toUpperCase() + tab.slice(1).replace('professionals', 'Equipe').replace('bookings', 'Agenda').replace('services', 'Serviços')}
            </button>
          ))}
        </div>
      </header>

      {/* DASHBOARD TAB */}
      {activeTab === 'dashboard' && (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
          <div className="bg-white p-8 rounded-theme shadow-sm border border-gray-100">
             <div className="p-3 bg-accent text-primary rounded-xl w-fit mb-6"><Calendar className="w-6 h-6" /></div>
             <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Reservas</p>
             <h3 className="text-4xl font-black text-gray-900">{bookings.length}</h3>
          </div>
          <div className="bg-white p-8 rounded-theme shadow-sm border border-gray-100">
             <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl w-fit mb-6"><TrendingUp className="w-6 h-6" /></div>
             <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Faturamento Estimado</p>
             <h3 className="text-4xl font-black text-gray-900">R$ {totalRevenue}</h3>
          </div>
          <div className="bg-white p-8 rounded-theme shadow-sm border border-gray-100">
             <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl w-fit mb-6"><Users2 className="w-6 h-6" /></div>
             <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Membros Equipe</p>
             <h3 className="text-4xl font-black text-gray-900">{professionals.length}</h3>
          </div>
        </section>
      )}

      {/* PROFESSIONALS TAB */}
      {activeTab === 'professionals' && (
        <section className="space-y-8 animate-fadeIn">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-black text-gray-800 tracking-tight uppercase">Equipe de Especialistas</h2>
            <button onClick={() => setIsProModalOpen(true)} className="flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-theme font-black uppercase text-xs tracking-widest shadow-lg hover:scale-105 transition"><Plus className="w-4 h-4" /> Novo Membro</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {professionals.map(p => (
              <div key={p.id} className="bg-white rounded-theme shadow-sm border border-gray-100 overflow-hidden flex flex-col items-center text-center group p-10 relative">
                <div className="w-28 h-28 rounded-3xl overflow-hidden border-4 border-white shadow-xl mb-6 bg-gray-50 flex items-center justify-center">
                  {p.imageUrl ? (
                    <img src={p.imageUrl} className="w-full h-full object-cover" alt={p.name} />
                  ) : (
                    <UserIcon className="w-12 h-12 text-gray-200" />
                  )}
                </div>
                <h3 className="text-2xl font-black text-gray-900 leading-none mb-1">{p.name}</h3>
                <p className="text-[10px] font-black text-primary uppercase mb-6 tracking-widest">{p.role}</p>
                
                <div className="flex flex-wrap justify-center gap-1.5 mb-8">
                  {p.serviceIds.slice(0, 3).map(sid => (
                    <span key={sid} className="text-[8px] font-black text-gray-400 bg-gray-50 px-2 py-1 rounded border border-gray-100">{services.find(s => s.id === sid)?.name}</span>
                  ))}
                </div>

                <div className="flex gap-2 w-full">
                  <button onClick={() => setEditingPro({ ...p })} className="flex-1 py-3 bg-gray-900 text-white rounded-theme text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg hover:brightness-110 transition-all"><Edit3 className="w-3 h-3" /> Gerenciar</button>
                  <button onClick={() => setProfessionals(professionals.filter(pr => pr.id !== p.id))} className="p-3 text-red-400 bg-red-50 rounded-theme hover:bg-red-500 hover:text-white transition"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SERVICES TAB */}
      {activeTab === 'services' && (
        <section className="space-y-8 animate-fadeIn">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-black text-gray-800 tracking-tight uppercase">Serviços Oferecidos</h2>
            <button 
              onClick={() => {
                setEditingService(null);
                setNewService({ name: '', duration: 30, price: 0, categoryId: '', description: '' });
                setIsServiceModalOpen(true);
              }} 
              className="flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-theme font-black uppercase text-xs tracking-widest shadow-lg hover:scale-105 active:scale-95 transition-all"
            >
              <Plus className="w-4 h-4" /> Novo Serviço
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map(s => (
              <div key={s.id} className="bg-white p-8 rounded-theme shadow-sm border border-gray-100 relative group">
                <div className="absolute top-6 right-6 flex gap-2 opacity-0 group-hover:opacity-100 transition">
                  <button onClick={() => setEditingService({ ...s })} className="p-2.5 text-primary bg-accent rounded-xl"><Edit3 className="w-4 h-4" /></button>
                  <button onClick={() => setServices(services.filter(serv => serv.id !== s.id))} className="p-2.5 text-red-500 bg-red-50 rounded-xl"><Trash2 className="w-4 h-4" /></button>
                </div>
                <h3 className="text-xl font-black text-gray-900 mb-6">{s.name}</h3>
                <p className="text-[10px] font-bold text-gray-400 mb-4 line-clamp-2">{s.description}</p>
                <div className="flex items-center gap-4">
                   <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-lg text-xs font-black text-gray-500"><Clock className="w-3.5 h-3.5" /> {s.duration} MIN</div>
                   <div className="flex items-center gap-2 bg-accent px-3 py-2 rounded-lg text-xs font-black text-primary"><DollarSign className="w-3.5 h-3.5" /> R$ {s.price}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* BOOKINGS TAB */}
      {activeTab === 'bookings' && (
        <section className="space-y-6 animate-fadeIn">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-black text-gray-800 tracking-tight uppercase">Agenda Detalhada</h2>
          </div>
          {bookings.length === 0 ? (
            <div className="bg-white p-20 rounded-theme border border-dashed border-gray-200 text-center text-gray-400 font-bold uppercase text-xs tracking-widest">Nenhuma reserva encontrada.</div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {bookings.map(b => (
                <div key={b.id} className="bg-white p-6 rounded-theme shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-primary transition-colors">
                  <div className="flex items-center gap-6 flex-1">
                    <div className="bg-primary/5 text-primary px-5 py-4 rounded-theme border border-primary/10 text-center min-w-[110px]">
                      <span className="block text-xl font-black">{b.startTime}</span>
                      <span className="block text-[10px] font-black uppercase opacity-60">{b.date.split('-').reverse().join('/')}</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-2 flex-1">
                      <div>
                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Cliente</p>
                        <h4 className="font-black text-gray-900">{b.customerName}</h4>
                        <p className="text-xs font-bold text-gray-500 flex items-center gap-1"><Phone className="w-3 h-3" /> {b.customerPhone}</p>
                      </div>
                      <div>
                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Serviço</p>
                        <p className="text-sm font-black text-primary">{services.find(s => s.id === b.serviceId)?.name || 'N/A'}</p>
                        <p className="text-[10px] font-bold text-gray-400">R$ {services.find(s => s.id === b.serviceId)?.price || 0}</p>
                      </div>
                      <div>
                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Profissional</p>
                        <p className="text-sm font-black text-gray-700">{professionals.find(p => p.id === b.professionalId)?.name || 'N/A'}</p>
                        <p className="text-[10px] font-bold text-gray-400 italic">{professionals.find(p => p.id === b.professionalId)?.role}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setEditingBooking(b)} 
                      className="p-3 text-primary bg-accent rounded-theme hover:bg-primary hover:text-white transition shadow-sm"
                      title="Editar Agendamento"
                    >
                      <Edit3 className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={() => setBookings(bookings.filter(bk => bk.id !== b.id))} 
                      className="p-3 text-red-400 bg-red-50 rounded-theme hover:bg-red-500 hover:text-white transition shadow-sm"
                      title="Excluir Agendamento"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* SETTINGS TAB */}
      {activeTab === 'settings' && (
        <section className="space-y-12 animate-fadeIn pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4 space-y-10">
              <div className="bg-white p-8 rounded-theme shadow-sm border border-gray-100">
                <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight mb-8 flex items-center gap-3">
                   <Settings className="w-5 h-5 text-primary" /> Geral
                </h3>
                <div className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 tracking-widest">Nome da Unidade</label>
                    <input type="text" value={salonConfig.name} onChange={(e) => setSalonConfig({ ...salonConfig, name: e.target.value })} className="w-full rounded-theme border-none bg-gray-50 p-4 font-bold text-gray-800 shadow-inner" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 tracking-widest">Localização</label>
                    <textarea value={salonConfig.address} onChange={(e) => setSalonConfig({ ...salonConfig, address: e.target.value })} className="w-full rounded-theme border-none bg-gray-50 p-4 font-bold text-gray-800 shadow-inner h-24 resize-none" />
                  </div>
                </div>
              </div>

              <div className="bg-white p-8 rounded-theme shadow-sm border border-gray-100">
                <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight mb-8 flex items-center gap-3">
                   <Palette className="w-5 h-5 text-primary" /> Visual
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {THEMES.map(theme => (
                    <button 
                      key={theme.id} 
                      onClick={() => setSalonConfig({ ...salonConfig, themeId: theme.id })} 
                      className={`p-3 rounded-xl border-2 transition-all relative group ${salonConfig.themeId === theme.id ? 'border-primary bg-primary/5' : 'border-gray-50 bg-gray-50'}`}
                    >
                      <div className="flex flex-col gap-2">
                        <div className="flex gap-1">
                          <div className="w-full h-4 rounded-sm" style={{ backgroundColor: theme.primary }}></div>
                          <div className="w-full h-4 rounded-sm border border-gray-200" style={{ backgroundColor: theme.background }}></div>
                        </div>
                        <span className={`text-[9px] font-black uppercase text-center truncate ${salonConfig.themeId === theme.id ? 'text-primary' : 'text-gray-400'}`}>
                          {theme.name}
                        </span>
                      </div>
                      {salonConfig.themeId === theme.id && (
                        <div className="absolute -top-2 -right-2 bg-primary text-white p-1 rounded-full shadow-lg">
                          <Check className="w-3 h-3" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 space-y-10">
              <div className="bg-white p-8 rounded-theme shadow-sm border border-gray-100">
                <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight mb-8 flex items-center gap-3">
                   <Clock className="w-5 h-5 text-primary" /> Escala de Funcionamento
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {salonConfig.baseSchedule.map((day, idx) => (
                    <div key={idx} className={`flex items-center justify-between p-5 rounded-xl border transition-all ${day.isOpen ? 'bg-white border-gray-100 shadow-sm' : 'bg-gray-50 border-gray-100 opacity-60'}`}>
                      <div className="flex items-center gap-4">
                        <div 
                          onClick={() => {
                            const newSched = [...salonConfig.baseSchedule];
                            newSched[idx] = { ...day, isOpen: !day.isOpen };
                            setSalonConfig({ ...salonConfig, baseSchedule: newSched });
                          }}
                          className={`w-10 h-6 rounded-full relative cursor-pointer transition-colors ${day.isOpen ? 'bg-primary' : 'bg-gray-300'}`}
                        >
                          <div className={`absolute top-1 bg-white w-4 h-4 rounded-full transition-all ${day.isOpen ? 'left-5' : 'left-1'}`} />
                        </div>
                        <span className="text-sm font-black text-gray-700">{DAYS_OF_WEEK[day.day]}</span>
                      </div>
                      
                      {day.isOpen ? (
                        <div className="flex items-center gap-2">
                          <input type="time" value={day.start} onChange={e => {
                            const newSched = [...salonConfig.baseSchedule];
                            newSched[idx] = { ...day, start: e.target.value };
                            setSalonConfig({ ...salonConfig, baseSchedule: newSched });
                          }} className="bg-gray-50 border-none text-[10px] font-black rounded px-2 py-1 shadow-inner" />
                          <span className="text-gray-300 font-bold text-[10px]">ÁS</span>
                          <input type="time" value={day.end} onChange={e => {
                            const newSched = [...salonConfig.baseSchedule];
                            newSched[idx] = { ...day, end: e.target.value };
                            setSalonConfig({ ...salonConfig, baseSchedule: newSched });
                          }} className="bg-gray-50 border-none text-[10px] font-black rounded px-2 py-1 shadow-inner" />
                        </div>
                      ) : (
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Fechado</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white p-8 rounded-theme shadow-sm border border-gray-100">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                  <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight flex items-center gap-3">
                    <CalendarCheck className="w-5 h-5 text-primary" /> Feriados & Datas Especiais
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100 space-y-4 h-fit">
                    <div className="space-y-4">
                      <div>
                        <label className="text-[9px] font-black text-gray-400 block mb-1">DATA</label>
                        <input type="date" value={salonException.date} onChange={e => setSalonException({...salonException, date: e.target.value})} className="w-full rounded-xl bg-white p-3 font-bold text-xs border-none shadow-sm" />
                      </div>
                      <div>
                        <label className="text-[9px] font-black text-gray-400 block mb-1">TIPO</label>
                        <select value={salonException.type} onChange={e => setSalonException({...salonException, type: e.target.value as any})} className="w-full rounded-xl bg-white p-3 font-bold text-xs border-none shadow-sm">
                          <option value="holiday">Feriado Inteiro</option>
                          <option value="special_hours">Horário Especial</option>
                        </select>
                      </div>
                      {salonException.type === 'special_hours' && (
                        <div className="flex items-center gap-3 bg-white p-3 rounded-xl shadow-sm">
                          <input type="time" value={salonException.start} onChange={e => setSalonException({...salonException, start: e.target.value})} className="bg-transparent text-xs font-black border-none focus:ring-0 p-0" />
                          <span className="text-gray-300 font-black text-[10px]">ATÉ</span>
                          <input type="time" value={salonException.end} onChange={e => setSalonException({...salonException, end: e.target.value})} className="bg-transparent text-xs font-black border-none focus:ring-0 p-0" />
                        </div>
                      )}
                      <input type="text" placeholder="Motivo..." value={salonException.note} onChange={e => setSalonException({...salonException, note: e.target.value})} className="w-full rounded-xl bg-white p-3 font-bold text-xs border-none shadow-sm" />
                      <button onClick={handleAddSalonException} className="w-full bg-primary text-white py-4 rounded-xl font-black uppercase text-[10px] tracking-widest shadow-lg">Bloquear Salão</button>
                    </div>
                  </div>

                  <div className="space-y-3 max-h-[450px] overflow-y-auto pr-2 custom-scrollbar">
                    {salonConfig.globalExceptions.length === 0 ? (
                      <div className="text-center py-20 border-2 border-dashed border-gray-100 rounded-2xl">
                        <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Nenhuma exceção</p>
                      </div>
                    ) : (
                      salonConfig.globalExceptions.sort((a,b) => a.date.localeCompare(b.date)).map((ex, i) => (
                        <div key={i} className="group bg-white border border-gray-100 p-4 rounded-2xl shadow-sm flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className={`p-3 rounded-xl flex flex-col items-center justify-center min-w-[55px] ${ex.type === 'holiday' ? 'bg-red-50 text-red-500' : 'bg-indigo-50 text-indigo-500'}`}>
                              <span className="text-xs font-black leading-none">{ex.date.split('-')[2]}</span>
                              <span className="text-[8px] font-black uppercase opacity-60">{new Date(ex.date + 'T00:00:00').toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}</span>
                            </div>
                            <div>
                              <p className="text-sm font-black text-gray-800 leading-tight">{ex.note || 'Bloqueio'}</p>
                              <p className="text-[9px] font-black text-gray-400 uppercase tracking-tighter">{ex.type === 'holiday' ? 'DIA FECHADO' : `DAS ${ex.start} ÀS ${ex.end}`}</p>
                            </div>
                          </div>
                          <button onClick={() => setSalonConfig({ ...salonConfig, globalExceptions: salonConfig.globalExceptions.filter((_, idx) => idx !== i) })} className="opacity-0 group-hover:opacity-100 p-2 text-gray-300 hover:text-red-500 transition-all"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="fixed bottom-8 right-8 z-[90]">
            <button onClick={() => { setShowSavedToast(true); setTimeout(() => setShowSavedToast(false), 3000); }} className="bg-primary text-white flex items-center gap-3 px-10 py-5 rounded-full font-black uppercase tracking-widest text-sm shadow-2xl hover:scale-105 active:scale-95 transition-all group border-4 border-white">
              <Save className="w-5 h-5" /> Salvar Alterações
            </button>
          </div>
        </section>
      )}
    </div>
  );
};

export default AdminPanel;
