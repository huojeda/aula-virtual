import { useState } from 'react';
import { BookOpen, LayoutDashboard, Users, Settings, LogOut, Plus, Search, MoreVertical, Mail, GraduationCap, X, Pencil, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import fondoImg from '../assets/Fondo.png';

export default function DashboardProfesor() {
  const navigate = useNavigate();

  const [ramos, setRamos] = useState([
    { id: 1, nombre: 'Matemáticas 1° Medio', unidades: 4, alumnos: 32 },
    { id: 2, nombre: 'Física 2° Medio', unidades: 2, alumnos: 28 },
    { id: 3, nombre: 'Taller de Programación', unidades: 5, alumnos: 15 },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [nuevoNombreRamo, setNuevoNombreRamo] = useState('');
  const [menuAbiertoId, setMenuAbiertoId] = useState<number | null>(null);

  const handleCrearRamo = (e: React.FormEvent) => {
    e.preventDefault();
    const nuevoRamo = { id: Date.now(), nombre: nuevoNombreRamo, unidades: 0, alumnos: 0 };
    setRamos([...ramos, nuevoRamo]);
    setIsModalOpen(false);
    setNuevoNombreRamo('');
  };

  const handleEliminarRamo = (id: number) => {
    setRamos(ramos.filter(ramo => ramo.id !== id));
    setMenuAbiertoId(null);
  };

  return (
    <div className="min-h-screen flex font-sans text-stone-800 relative overflow-hidden" style={{ backgroundImage: `url(${fondoImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="absolute inset-0 bg-stone-900/85 z-0"></div>

      <div className="z-10 flex w-full h-screen">
        
        {/* Sidebar */}
        <aside className="w-64 bg-stone-900/50 backdrop-blur-md border-r border-white/10 flex flex-col hidden md:flex">
          <div className="p-6 border-b border-white/10 flex items-center gap-3">
            <div className="bg-[#8b7355] p-2 rounded-xl shadow-sm"><BookOpen className="h-6 w-6 text-[#fcf9f2]" /></div>
            <span className="text-xl font-bold tracking-tight text-[#fcf9f2]">Aula Virtual</span>
          </div>
          <nav className="flex-1 p-4 space-y-2">
            {/* Activo */}
            <Link to="/dashboard-profesor" className="flex items-center gap-3 px-4 py-3 bg-[#8b7355]/80 text-white font-semibold rounded-xl shadow-sm transition-colors">
              <LayoutDashboard className="h-5 w-5" /> Mis Ramos
            </Link>
            {/* Inactivo */}
            <Link to="/alumnos-profesor" className="flex items-center gap-3 px-4 py-3 text-stone-300 hover:bg-white/10 hover:text-white rounded-xl transition-colors font-medium">
              <Users className="h-5 w-5" /> Alumnos
            </Link>
            <a href="#" className="flex items-center gap-3 px-4 py-3 text-stone-300 hover:bg-white/10 hover:text-white rounded-xl transition-colors font-medium">
              <Settings className="h-5 w-5" /> Configuración
            </a>
          </nav>
          <div className="p-4 border-t border-white/10">
            <Link to="/" className="flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-colors font-medium w-full">
              <LogOut className="h-5 w-5" /> Cerrar Sesión
            </Link>
          </div>
        </aside>

        <main className="flex-1 flex flex-col overflow-y-auto relative">
          <header className="bg-white/5 backdrop-blur-sm border-b border-white/10 px-8 py-5 flex items-center justify-between sticky top-0 z-20">
            <div>
              <h1 className="text-2xl font-bold text-[#fcf9f2]">Panel de Control</h1>
              <p className="text-sm text-stone-400 mt-1">Gestiona tu material y alumnos.</p>
            </div>
          </header>

          <div className="p-8 max-w-6xl mx-auto w-full">
            
            {/* TARJETA DE PERFIL RESTAURADA */}
            <div className="bg-[#e8dccb]/80 backdrop-blur-md rounded-3xl shadow-xl border border-[#e8dcc4] p-6 mb-10 flex flex-col sm:flex-row items-center gap-6">
              <div className="w-24 h-24 bg-[#8b7355] rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-inner border-4 border-[#fcf9f2]/50 shrink-0">
                HO
              </div>
              <div className="text-center sm:text-left">
                <h2 className="text-3xl font-bold text-stone-800 mb-1">Hugo Ojeda</h2>
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-6 text-stone-700 text-sm font-medium mt-2">
                  <span className="flex items-center justify-center sm:justify-start gap-1.5"><GraduationCap className="h-4.5 w-4.5 text-[#8b7355]" /> Profesor Titular</span>
                  <span className="flex items-center justify-center sm:justify-start gap-1.5"><Mail className="h-4.5 w-4.5 text-[#8b7355]" /> hugo.ojeda@aulavirtual.cl</span>
                </div>
              </div>
              <div className="sm:ml-auto flex gap-4 mt-4 sm:mt-0">
                <div className="bg-white/50 rounded-2xl p-4 text-center min-w-[100px] border border-white/40 shadow-sm">
                  <p className="text-2xl font-bold text-[#8b7355]">{ramos.length}</p>
                  <p className="text-xs text-stone-700 font-bold uppercase tracking-wider mt-1">Ramos</p>
                </div>
                <div className="bg-white/50 rounded-2xl p-4 text-center min-w-[100px] border border-white/40 shadow-sm">
                  <p className="text-2xl font-bold text-[#8b7355]">75</p>
                  <p className="text-xs text-stone-700 font-bold uppercase tracking-wider mt-1">Alumnos</p>
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-[#fcf9f2]">Tus Ramos</h2>
              <button onClick={() => setIsModalOpen(true)} className="bg-[#8b7355] hover:bg-[#766248] text-white px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-md">
                <Plus className="h-5 w-5" /> Nuevo Ramo
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {ramos.map((ramo) => (
                <div key={ramo.id} onClick={() => navigate(`/ramo/${ramo.id}`)} className="bg-[#e8dccb]/80 backdrop-blur-md rounded-3xl p-6 shadow-lg border border-[#e8dcc4] hover:shadow-2xl transition-all hover:-translate-y-1 relative group cursor-pointer">
                  
                  <button 
                    onClick={(e) => { e.stopPropagation(); setMenuAbiertoId(menuAbiertoId === ramo.id ? null : ramo.id); }}
                    className="absolute top-4 right-4 text-stone-500 hover:text-stone-800 bg-white/40 rounded-lg p-1.5 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                  >
                    <MoreVertical className="h-5 w-5" />
                  </button>

                  {menuAbiertoId === ramo.id && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={(e) => { e.stopPropagation(); setMenuAbiertoId(null); }}></div>
                      <div className="absolute top-14 right-4 w-44 bg-white rounded-2xl shadow-xl border border-stone-200 py-2 z-50 overflow-hidden">
                        <button onClick={(e) => { e.stopPropagation(); setMenuAbiertoId(null); }} className="w-full text-left px-4 py-2.5 text-sm font-bold text-stone-700 hover:bg-stone-100 flex items-center gap-2 transition-colors">
                          <Pencil className="h-4 w-4" /> Editar Ramo
                        </button>
                        <div className="h-px bg-stone-200 my-1"></div>
                        <button onClick={(e) => { e.stopPropagation(); handleEliminarRamo(ramo.id); }} className="w-full text-left px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors">
                          <Trash2 className="h-4 w-4" /> Eliminar
                        </button>
                      </div>
                    </>
                  )}

                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5 bg-[#8b7355]/20 shadow-inner">
                    <BookOpen className="h-7 w-7 text-[#8b7355]" />
                  </div>
                  <h3 className="font-bold text-xl text-stone-800 mb-2 leading-tight">{ramo.nombre}</h3>
                  <div className="flex items-center justify-between mt-6 text-sm font-semibold text-stone-700 border-t border-stone-400/20 pt-4">
                    <span className="flex items-center gap-2"><BookOpen className="h-4 w-4 text-[#8b7355]" /> {ramo.unidades} Unidades</span>
                    <span className="flex items-center gap-2"><Users className="h-4 w-4 text-[#8b7355]" /> {ramo.alumnos} Alumnos</span>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </main>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#fcf9f2] rounded-3xl p-8 max-w-md w-full shadow-2xl border border-[#e8dcc4] relative animate-in fade-in zoom-in-95 duration-200">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-6 right-6 text-stone-400 hover:text-stone-700 transition-colors">
              <X className="h-6 w-6" />
            </button>
            <h2 className="text-2xl font-bold text-stone-800 mb-6 flex items-center gap-2">
              <BookOpen className="h-6 w-6 text-[#8b7355]" /> Crear Nuevo Ramo
            </h2>
            <form onSubmit={handleCrearRamo} className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-2">Nombre del Ramo</label>
                <input type="text" required value={nuevoNombreRamo} onChange={(e) => setNuevoNombreRamo(e.target.value)} placeholder="Ej: Historia de Chile" className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-white text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#8b7355] focus:border-transparent transition-all"/>
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-3 rounded-xl font-bold text-stone-600 bg-stone-200 hover:bg-stone-300 transition-colors">Cancelar</button>
                <button type="submit" className="flex-1 px-4 py-3 rounded-xl font-bold text-white bg-[#8b7355] hover:bg-[#766248] shadow-md transition-colors">Guardar Ramo</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}