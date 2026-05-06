import { BookOpen, LayoutDashboard, LogOut, Search, GraduationCap, Calendar } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import fondoImg from '../assets/Fondo.png';

export default function DashboardAlumno() {
  const navigate = useNavigate();

  // Datos simulados del alumno
  const ramosInscritos = [
    { id: 1, nombre: 'Matemáticas 1° Medio', profesor: 'Hugo Ojeda', progreso: 45 },
    { id: 2, nombre: 'Física 2° Medio', profesor: 'Hugo Ojeda', progreso: 12 },
  ];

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
            <Link to="/dashboard-alumno" className="flex items-center gap-3 px-4 py-3 bg-[#8b7355]/80 text-white font-semibold rounded-xl shadow-sm transition-colors">
              <LayoutDashboard className="h-5 w-5" /> Mis Clases
            </Link>
            <Link to="/calendario-alumno" className="flex items-center gap-3 px-4 py-3 text-stone-300 hover:bg-white/10 hover:text-white rounded-xl transition-colors font-medium">
              <Calendar className="h-5 w-5" /> Calendario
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
              <h1 className="text-2xl font-bold text-[#fcf9f2]">Mi Aula Virtual</h1>
              <p className="text-sm text-stone-400 mt-1">Bienvenido de vuelta, ponte al día con tus estudios.</p>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
              <input type="text" placeholder="Buscar mi ramo..." className="pl-10 pr-4 py-2.5 border border-white/20 rounded-xl bg-stone-900/50 text-white placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#8b7355] w-64 text-sm transition-all backdrop-blur-md"/>
            </div>
          </header>

          <div className="p-8 max-w-6xl mx-auto w-full">
            
            {/* Tarjeta del Perfil del Alumno */}
            <div className="bg-[#e8dccb]/80 backdrop-blur-md rounded-3xl shadow-xl border border-[#e8dcc4] p-6 mb-10 flex flex-col sm:flex-row items-center gap-6">
              <div className="w-20 h-20 bg-stone-700 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-inner border-4 border-[#fcf9f2]/50 shrink-0">
                CV
              </div>
              <div className="text-center sm:text-left">
                <h2 className="text-2xl font-bold text-stone-800 mb-1">Cristóbal Vera</h2>
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-6 text-stone-700 text-sm font-medium mt-1">
                  <span className="flex items-center justify-center sm:justify-start gap-1.5"><GraduationCap className="h-4 w-4 text-[#8b7355]" /> Alumno Regular</span>
                  <span className="flex items-center justify-center sm:justify-start gap-1.5">RUT: 19.456.789-0</span>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-[#fcf9f2] mb-6">Mis Ramos Inscritos</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {ramosInscritos.map((ramo) => (
                <div 
                  key={ramo.id} 
                  // AQUÍ EL ALUMNO ENTRARÁ A SU VERSIÓN DEL RAMO (Lo construiremos a continuación)
                  onClick={() => navigate(`/alumno/ramo/${ramo.id}`)} 
                  className="bg-[#e8dccb]/80 backdrop-blur-md rounded-3xl p-6 shadow-lg border border-[#e8dcc4] hover:shadow-2xl transition-all hover:-translate-y-1 group cursor-pointer"
                >
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5 bg-white/50 shadow-sm text-[#8b7355]">
                    <BookOpen className="h-7 w-7" />
                  </div>
                  
                  <h3 className="font-bold text-xl text-stone-800 mb-1 leading-tight">{ramo.nombre}</h3>
                  <p className="text-sm font-medium text-stone-600 mb-6">Profesor: {ramo.profesor}</p>
                  
                  {/* Barra de progreso simulada */}
                  <div className="w-full bg-white/40 rounded-full h-2.5 mb-2 overflow-hidden border border-white/20">
                    <div className="bg-[#8b7355] h-2.5 rounded-full transition-all duration-1000" style={{ width: `${ramo.progreso}%` }}></div>
                  </div>
                  <p className="text-xs font-bold text-stone-500 text-right">{ramo.progreso}% Completado</p>
                </div>
              ))}
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}