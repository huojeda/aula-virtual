import { useState } from 'react';
import { 
  BookOpen, LayoutDashboard, LogOut, Calendar as CalendarIcon, 
  ChevronLeft, ChevronRight, Clock, Video, FileText, ListChecks, Bell
} from 'lucide-react';
import { Link } from 'react-router-dom';
import fondoImg from '../assets/Fondo.png';

export default function CalendarioAlumno() {
  // Eventos simulados para el mes actual
  const eventos = [
    { id: 1, fecha: 8, titulo: 'Entrega Guía Álgebra', tipo: 'tarea', hora: '23:59', ramo: 'Matemáticas 1° Medio' },
    { id: 2, fecha: 12, titulo: 'Prueba de Geometría', tipo: 'prueba', hora: '10:00', ramo: 'Matemáticas 1° Medio' },
    { id: 3, fecha: 15, titulo: 'Clase de Repaso (En vivo)', tipo: 'clase', hora: '16:00', ramo: 'Física 2° Medio' },
  ];

  // Días del mes (Simplificado para el prototipo visual)
  const diasMes = Array.from({ length: 31 }, (_, i) => i + 1);
  const diaActual = 6; // Día simulado como "Hoy"

  // Función para saber si un día tiene evento
  const tieneEvento = (dia: number) => eventos.some(e => e.fecha === dia);

  // Icono según el tipo de evento
  const getIconoEvento = (tipo: string) => {
    switch (tipo) {
      case 'tarea': return <FileText className="h-5 w-5 text-blue-600" />;
      case 'prueba': return <ListChecks className="h-5 w-5 text-emerald-600" />;
      case 'clase': return <Video className="h-5 w-5 text-red-600" />;
      default: return <Bell className="h-5 w-5 text-stone-600" />;
    }
  };

  return (
    <div className="min-h-screen flex font-sans text-stone-800 relative overflow-hidden" style={{ backgroundImage: `url(${fondoImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="absolute inset-0 bg-stone-900/85 z-0"></div>

      <div className="z-10 flex w-full h-screen">
        
        {/* Sidebar del Alumno */}
        <aside className="w-64 bg-stone-900/50 backdrop-blur-md border-r border-white/10 flex flex-col hidden md:flex">
          <div className="p-6 border-b border-white/10 flex items-center gap-3">
            <div className="bg-[#8b7355] p-2 rounded-xl shadow-sm"><BookOpen className="h-6 w-6 text-[#fcf9f2]" /></div>
            <span className="text-xl font-bold tracking-tight text-[#fcf9f2]">Aula Virtual</span>
          </div>
          <nav className="flex-1 p-4 space-y-2">
            {/* Inactivo */}
            <Link to="/dashboard-alumno" className="flex items-center gap-3 px-4 py-3 text-stone-300 hover:bg-white/10 hover:text-white rounded-xl transition-colors font-medium">
              <LayoutDashboard className="h-5 w-5" /> Mis Clases
            </Link>
            {/* Activo */}
            <Link to="/calendario-alumno" className="flex items-center gap-3 px-4 py-3 bg-[#8b7355]/80 text-white font-semibold rounded-xl shadow-sm transition-colors">
              <CalendarIcon className="h-5 w-5" /> Calendario
            </Link>
          </nav>
          <div className="p-4 border-t border-white/10">
            <Link to="/" className="flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-colors font-medium w-full">
              <LogOut className="h-5 w-5" /> Salir de Clases
            </Link>
          </div>
        </aside>

        {/* Contenido Principal */}
        <main className="flex-1 flex flex-col overflow-y-auto relative">
          <header className="bg-white/5 backdrop-blur-sm border-b border-white/10 px-8 py-5 flex items-center justify-between sticky top-0 z-20">
            <div>
              <h1 className="text-2xl font-bold text-[#fcf9f2]">Calendario Académico</h1>
              <p className="text-sm text-stone-400 mt-1">Organiza tus entregas y evaluaciones.</p>
            </div>
          </header>

          <div className="p-8 max-w-6xl mx-auto w-full">
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* COLUMNA IZQUIERDA: CALENDARIO VISUAL */}
              <div className="lg:col-span-2 bg-[#e8dccb]/90 backdrop-blur-md rounded-3xl shadow-xl border border-[#e8dcc4] p-8">
                
                {/* Cabecera del Mes */}
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-bold text-stone-800">Mayo 2026</h2>
                  <div className="flex gap-2">
                    <button className="p-2 bg-white/50 hover:bg-white rounded-xl transition-colors text-stone-600 shadow-sm border border-stone-200">
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button className="p-2 bg-white/50 hover:bg-white rounded-xl transition-colors text-stone-600 shadow-sm border border-stone-200">
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </div>
                </div>

                {/* Días de la semana */}
                <div className="grid grid-cols-7 gap-2 mb-4">
                  {['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'].map(dia => (
                    <div key={dia} className="text-center font-bold text-stone-500 text-sm">{dia}</div>
                  ))}
                </div>

                {/* Cuadrícula del mes */}
                <div className="grid grid-cols-7 gap-2 md:gap-4">
                  {/* Espacios vacíos para empezar el mes (Mayo 2026 empezó en Viernes) */}
                  <div className="h-16 md:h-24 rounded-2xl opacity-0"></div>
                  <div className="h-16 md:h-24 rounded-2xl opacity-0"></div>
                  <div className="h-16 md:h-24 rounded-2xl opacity-0"></div>
                  <div className="h-16 md:h-24 rounded-2xl opacity-0"></div>

                  {diasMes.map(dia => {
                    const esHoy = dia === diaActual;
                    const hayEvento = tieneEvento(dia);

                    return (
                      <div 
                        key={dia} 
                        className={`h-16 md:h-24 rounded-2xl p-2 border transition-all cursor-pointer relative group flex flex-col items-center md:items-start
                          ${esHoy ? 'bg-[#8b7355] border-[#8b7355] shadow-md text-white' : 'bg-white/60 border-white/40 hover:bg-white hover:shadow-md text-stone-700'}
                        `}
                      >
                        <span className={`font-bold ${esHoy ? 'text-white' : ''}`}>{dia}</span>
                        
                        {/* Puntito indicador de evento (Móvil) */}
                        {hayEvento && <div className={`w-2 h-2 rounded-full mt-1 md:hidden ${esHoy ? 'bg-white' : 'bg-[#8b7355]'}`}></div>}
                        
                        {/* Etiqueta de evento (Desktop) */}
                        {hayEvento && (
                          <div className={`hidden md:block mt-auto text-[10px] font-bold px-2 py-1 rounded w-full truncate text-center shadow-sm
                            ${esHoy ? 'bg-white/20 text-white' : 'bg-[#8b7355]/10 text-[#8b7355] border border-[#8b7355]/20'}
                          `}>
                            {eventos.filter(e => e.fecha === dia).length} Evento(s)
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* COLUMNA DERECHA: PRÓXIMOS EVENTOS */}
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-[#fcf9f2] mb-4">Próximos Eventos</h2>
                
                {eventos.map(evento => (
                  <div key={evento.id} className="bg-[#e8dccb]/80 backdrop-blur-md rounded-2xl p-5 shadow-lg border border-[#e8dcc4] hover:-translate-y-1 transition-transform cursor-pointer group">
                    <div className="flex items-start gap-4">
                      
                      {/* Fecha (Día grande) */}
                      <div className="bg-white/80 p-3 rounded-xl text-center min-w-[60px] shadow-sm border border-white">
                        <p className="text-xs text-stone-500 font-bold uppercase mb-0.5">May</p>
                        <p className="text-xl font-bold text-stone-800 leading-none">{evento.fecha}</p>
                      </div>

                      <div className="flex-1">
                        <h3 className="font-bold text-stone-800 text-lg leading-tight mb-1 group-hover:text-[#8b7355] transition-colors">{evento.titulo}</h3>
                        <p className="text-xs font-bold text-stone-500 mb-2 truncate">{evento.ramo}</p>
                        
                        <div className="flex items-center justify-between mt-3 pt-3 border-t border-stone-400/20">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-stone-600">
                            <Clock className="h-3.5 w-3.5" /> {evento.hora}
                          </div>
                          {getIconoEvento(evento.tipo)}
                        </div>
                      </div>
                      
                    </div>
                  </div>
                ))}

                {/* Tarjeta de anuncio */}
                <div className="bg-gradient-to-br from-[#8b7355] to-[#766248] rounded-2xl p-6 text-white shadow-xl mt-8">
                  <h3 className="font-bold text-lg mb-2 flex items-center gap-2">
                    <Bell className="h-5 w-5" /> ¡Mantente al día!
                  </h3>
                  <p className="text-sm text-stone-200">Revisa esta sección regularmente para no perderte ninguna entrega o clase en vivo.</p>
                </div>

              </div>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}