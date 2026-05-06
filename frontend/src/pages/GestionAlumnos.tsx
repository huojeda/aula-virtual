import { useState } from 'react';
import { 
  BookOpen, LayoutDashboard, Users, Settings, LogOut, Plus, Search, 
  MoreHorizontal, Mail, IdCard, X, UserPlus, Pencil, Trash2 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import fondoImg from '../assets/Fondo.png';

export default function GestionAlumnos() {
  // 1. Convertimos los alumnos en un Estado modificable
  const [alumnos, setAlumnos] = useState([
    { id: 1, nombre: 'Cristóbal Vera', rut: '19.456.789-0', email: 'cvera@correo.cl', ramos: 3 },
    { id: 2, nombre: 'Gunther Schwember', rut: '18.123.456-7', email: 'gschwember@correo.cl', ramos: 2 },
    { id: 3, nombre: 'Ana Silva', rut: '21.333.444-5', email: 'ana.silva@correo.cl', ramos: 1 },
  ]);

  // 2. Estados para el Modal de agregar alumno
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevoRut, setNuevoRut] = useState('');
  const [nuevoEmail, setNuevoEmail] = useState('');

  // 3. Estado para el menú de los 3 puntitos
  const [menuAbiertoId, setMenuAbiertoId] = useState<number | null>(null);

  // Función para guardar el nuevo alumno
  const handleAgregarAlumno = (e: React.FormEvent) => {
    e.preventDefault();
    const nuevoAlumno = {
      id: Date.now(),
      nombre: nuevoNombre,
      rut: nuevoRut,
      email: nuevoEmail,
      ramos: 0 // Empieza sin ramos inscritos
    };
    
    // Lo agregamos al principio de la lista
    setAlumnos([nuevoAlumno, ...alumnos]);
    
    // Limpiamos y cerramos
    setIsModalOpen(false);
    setNuevoNombre('');
    setNuevoRut('');
    setNuevoEmail('');
  };

  // Función para eliminar un alumno
  const handleEliminarAlumno = (id: number) => {
    setAlumnos(alumnos.filter(alumno => alumno.id !== id));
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
            <Link to="/dashboard-profesor" className="flex items-center gap-3 px-4 py-3 text-stone-300 hover:bg-white/10 hover:text-white rounded-xl transition-colors font-medium">
              <LayoutDashboard className="h-5 w-5" /> Mis Ramos
            </Link>
            <Link to="/alumnos-profesor" className="flex items-center gap-3 px-4 py-3 bg-[#8b7355]/80 text-white font-semibold rounded-xl shadow-sm transition-colors">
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

        {/* Contenido Principal */}
        <main className="flex-1 flex flex-col overflow-y-auto relative">
          <header className="bg-white/5 backdrop-blur-sm border-b border-white/10 px-8 py-5 flex items-center justify-between sticky top-0 z-20">
            <div>
              <h1 className="text-2xl font-bold text-[#fcf9f2]">Directorio de Alumnos</h1>
              <p className="text-sm text-stone-400 mt-1">Administra el acceso de tus estudiantes.</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
                <input type="text" placeholder="Buscar por RUT o Nombre..." className="pl-10 pr-4 py-2.5 border border-white/20 rounded-xl bg-stone-900/50 text-white placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#8b7355] w-72 text-sm transition-all backdrop-blur-md"/>
              </div>
            </div>
          </header>

          <div className="p-8 max-w-6xl mx-auto w-full">
            
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-[#fcf9f2]">Todos los Alumnos ({alumnos.length})</h2>
              {/* Botón Actualizado */}
              <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-[#8b7355] hover:bg-[#766248] text-white px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-md"
              >
                <Plus className="h-5 w-5" /> Agregar Alumno
              </button>
            </div>

            {/* Tabla */}
            <div className="bg-[#e8dccb]/80 backdrop-blur-md rounded-3xl shadow-xl border border-[#e8dcc4] overflow-visible">
              <div className="overflow-x-visible">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-white/40 border-b border-white/50 text-stone-600 text-sm">
                      <th className="py-4 px-6 font-bold">Nombre del Alumno</th>
                      <th className="py-4 px-6 font-bold">RUT</th>
                      <th className="py-4 px-6 font-bold">Correo Electrónico</th>
                      <th className="py-4 px-6 font-bold text-center">Ramos Inscritos</th>
                      <th className="py-4 px-6 font-bold text-center">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/30">
                    {alumnos.map((alumno) => (
                      <tr key={alumno.id} className="hover:bg-white/40 transition-colors group">
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-[#8b7355]/20 flex items-center justify-center text-[#8b7355] font-bold shadow-inner">
                              {alumno.nombre.charAt(0)}
                            </div>
                            <span className="font-bold text-stone-800">{alumno.nombre}</span>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <span className="flex items-center gap-2 text-stone-600 text-sm font-mono"><IdCard className="h-4 w-4" /> {alumno.rut}</span>
                        </td>
                        <td className="py-4 px-6">
                          <span className="flex items-center gap-2 text-stone-600 text-sm"><Mail className="h-4 w-4" /> {alumno.email}</span>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <span className="inline-flex items-center justify-center bg-white/60 px-3 py-1 rounded-lg text-sm font-bold text-[#8b7355] border border-white shadow-sm">
                            {alumno.ramos}
                          </span>
                        </td>
                        
                        {/* Menú de Acciones (3 puntitos) */}
                        <td className="py-4 px-6 text-center relative">
                          <button 
                            onClick={() => setMenuAbiertoId(menuAbiertoId === alumno.id ? null : alumno.id)}
                            className="p-2 text-stone-400 hover:text-stone-800 hover:bg-white/60 rounded-lg transition-colors"
                          >
                            <MoreHorizontal className="h-5 w-5" />
                          </button>

                          {/* Menú Desplegable */}
                          {menuAbiertoId === alumno.id && (
                            <>
                              <div className="fixed inset-0 z-40" onClick={() => setMenuAbiertoId(null)}></div>
                              
                              {/* Lo posicionamos a la izquierda del botón para que no se salga de la pantalla */}
                                <div className="absolute top-12 right-12 w-48 bg-white rounded-2xl shadow-xl border border-stone-200 py-2 z-50 overflow-hidden">
                                
                                {/* NUEVA OPCIÓN: Asignar Ramos */}
                                <button 
                                    onClick={() => setMenuAbiertoId(null)}
                                    className="w-full text-left px-4 py-2.5 text-sm font-bold text-[#8b7355] hover:bg-stone-100 flex items-center gap-2 transition-colors"
                                >
                                    <BookOpen className="h-4 w-4" /> Asignar Ramos
                                </button>
                                
                                <div className="h-px bg-stone-200 my-1"></div>
                                
                                <button 
                                    onClick={() => setMenuAbiertoId(null)}
                                    className="w-full text-left px-4 py-2.5 text-sm font-bold text-stone-700 hover:bg-stone-100 flex items-center gap-2 transition-colors"
                                >
                                    <Pencil className="h-4 w-4" /> Editar Alumno
                                </button>
                                
                                <div className="h-px bg-stone-200 my-1"></div>
                                
                                <button 
                                    onClick={() => handleEliminarAlumno(alumno.id)}
                                    className="w-full text-left px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                                >
                                    <Trash2 className="h-4 w-4" /> Eliminar
                                </button>
                                </div>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        </main>
      </div>

      {/* MODAL: Agregar Alumno */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#fcf9f2] rounded-3xl p-8 max-w-md w-full shadow-2xl border border-[#e8dcc4] relative animate-in fade-in zoom-in-95 duration-200">
            
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-6 right-6 text-stone-400 hover:text-stone-700 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>

            <h2 className="text-2xl font-bold text-stone-800 mb-6 flex items-center gap-2">
              <UserPlus className="h-6 w-6 text-[#8b7355]" />
              Agregar Alumno
            </h2>

            <form onSubmit={handleAgregarAlumno} className="space-y-4">
              
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-1.5">Nombre Completo</label>
                <input
                  type="text"
                  required
                  value={nuevoNombre}
                  onChange={(e) => setNuevoNombre(e.target.value)}
                  placeholder="Ej: Juan Pérez"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#8b7355] focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-stone-700 mb-1.5">RUT</label>
                <input
                  type="text"
                  required
                  value={nuevoRut}
                  onChange={(e) => setNuevoRut(e.target.value)}
                  placeholder="Ej: 12.345.678-9"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#8b7355] focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-stone-700 mb-1.5">Correo Electrónico</label>
                <input
                  type="email"
                  required
                  value={nuevoEmail}
                  onChange={(e) => setNuevoEmail(e.target.value)}
                  placeholder="Ej: alumno@colegio.cl"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#8b7355] focus:border-transparent transition-all"
                />
              </div>

              <div className="flex gap-4 pt-5 border-t border-stone-200 mt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-3 rounded-xl font-bold text-stone-600 bg-stone-200 hover:bg-stone-300 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 rounded-xl font-bold text-white bg-[#8b7355] hover:bg-[#766248] shadow-md transition-colors"
                >
                  Guardar Alumno
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}