import { useState, useEffect } from 'react';
import { 
  BookOpen, LayoutDashboard, Users, Settings, LogOut, Plus, Search, 
  MoreHorizontal, Mail, IdCard, X, UserPlus, Pencil, Trash2, Save 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import fondoImg from '../assets/Fondo.png';
import { supabase } from '../lib/supabase'; 

export default function GestionAlumnos() {
  const [alumnos, setAlumnos] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);

  // Modal Agregar Alumno
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevoRut, setNuevoRut] = useState('');
  const [nuevoEmail, setNuevoEmail] = useState('');

  const [menuAbiertoId, setMenuAbiertoId] = useState<string | null>(null);

  // NUEVOS ESTADOS: Súper Modal de Edición
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [alumnoEditando, setAlumnoEditando] = useState<any>(null);
  
  const [editNombre, setEditNombre] = useState('');
  const [editRut, setEditRut] = useState('');
  const [editEmail, setEditEmail] = useState('');
  
  const [todosLosRamos, setTodosLosRamos] = useState<any[]>([]);
  const [ramosDelAlumno, setRamosDelAlumno] = useState<string[]>([]);
  const [guardandoCambios, setGuardandoCambios] = useState(false);

  // 1. BUSCAR ALUMNOS Y CONTAR RAMOS
  const fetchAlumnos = async () => {
    setCargando(true);
    try {
      const { data: alumnosData, error } = await supabase
        .from('alumnos')
        .select('*')
        .order('creado_at', { ascending: false });

      if (error) throw error;
      
      const { data: inscripcionesData } = await supabase.from('alumnos_ramos').select('alumno_id');

      const alumnosConRamos = (alumnosData || []).map(a => {
         const cantRamos = (inscripcionesData || []).filter(i => i.alumno_id === a.id).length;
         return { ...a, ramos: cantRamos };
      });
      
      setAlumnos(alumnosConRamos);
    } catch (error) {
      console.error("Error cargando alumnos:", error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    fetchAlumnos();
  }, []);

  // 2. CREAR ALUMNO NUEVO CON CONTRASEÑA POR DEFECTO
  const handleAgregarAlumno = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return alert("Sesión no encontrada");

      // LOGICA DE CONTRASEÑA: Sacamos solo los números del RUT y tomamos los primeros 4
      const numerosRut = nuevoRut.replace(/\D/g, '');
      const passwordPorDefecto = numerosRut.substring(0, 4) || '1234';

      const { data, error } = await supabase
        .from('alumnos')
        .insert([{ 
          nombre: nuevoNombre, 
          rut: nuevoRut, 
          email: nuevoEmail, 
          profesor_id: user.id,
          password: passwordPorDefecto // ¡Guardamos la contraseña!
        }])
        .select();

      if (error) throw error;

      if (data) {
        setAlumnos([{ ...data[0], ramos: 0 }, ...alumnos]);
        setIsModalOpen(false);
        setNuevoNombre('');
        setNuevoRut('');
        setNuevoEmail('');

        // Le avisamos al profesor cuál es la contraseña
        alert(`¡Alumno agregado exitosamente!\n\n🔑 La contraseña temporal de ${nuevoNombre} es: ${passwordPorDefecto}\n\nPor favor, entrégale su RUT y esta contraseña para que inicie sesión.`);
      }
    } catch (error: any) {
      alert("Error al agregar alumno: " + error.message);
    }
  };

  // 3. ELIMINAR ALUMNO
  const handleEliminarAlumno = async (id: string) => {
    if (!window.confirm("¿Estás seguro de eliminar a este alumno del sistema?")) {
      setMenuAbiertoId(null);
      return;
    }

    try {
      const { error } = await supabase.from('alumnos').delete().eq('id', id);
      if (error) throw error;
      setAlumnos(alumnos.filter(a => a.id !== id));
    } catch (error) {
      alert("Error al eliminar alumno");
    }
    setMenuAbiertoId(null);
  };

  // 4. ABRIR EL SÚPER MODAL DE EDICIÓN
  const abrirModalEditar = async (alumno: any) => {
    setAlumnoEditando(alumno);
    setEditNombre(alumno.nombre);
    setEditRut(alumno.rut);
    setEditEmail(alumno.email);
    setMenuAbiertoId(null);
    setIsEditModalOpen(true);
    
    try {
      // Cargamos todos los ramos
      const { data: ramosData } = await supabase.from('ramos').select('id, nombre').order('creado_at', { ascending: false });
      setTodosLosRamos(ramosData || []);

      // Cargamos en cuáles está inscrito este alumno para marcarlos automáticamente
      const { data: asignadosData } = await supabase.from('alumnos_ramos').select('ramo_id').eq('alumno_id', alumno.id);
      setRamosDelAlumno((asignadosData || []).map(a => a.ramo_id));
    } catch (error) {
      console.error("Error al cargar datos", error);
    }
  };

  // 5. MARCAR/DESMARCAR RAMOS EN EL MODAL
  const toggleRamo = (ramoId: string) => {
    if (ramosDelAlumno.includes(ramoId)) {
      setRamosDelAlumno(ramosDelAlumno.filter(id => id !== ramoId));
    } else {
      setRamosDelAlumno([...ramosDelAlumno, ramoId]);
    }
  };

  // 6. GUARDAR TODO (Datos y Ramos)
  const guardarEdicionCompleta = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardandoCambios(true);
    try {
      // 1. Actualizamos los datos personales
      await supabase.from('alumnos').update({ 
        nombre: editNombre, 
        rut: editRut, 
        email: editEmail 
      }).eq('id', alumnoEditando.id);

      // 2. Limpiamos sus ramos anteriores y guardamos los nuevos
      await supabase.from('alumnos_ramos').delete().eq('alumno_id', alumnoEditando.id);
      if (ramosDelAlumno.length > 0) {
        const insertData = ramosDelAlumno.map(ramoId => ({
          alumno_id: alumnoEditando.id,
          ramo_id: ramoId
        }));
        await supabase.from('alumnos_ramos').insert(insertData);
      }

      // 3. Actualizamos la vista de la tabla
      setAlumnos(alumnos.map(a => a.id === alumnoEditando.id ? { 
        ...a, 
        nombre: editNombre, 
        rut: editRut, 
        email: editEmail, 
        ramos: ramosDelAlumno.length 
      } : a));
      
      setIsEditModalOpen(false);
    } catch (error) {
      alert("Error al guardar los cambios");
      console.error(error);
    } finally {
      setGuardandoCambios(false);
    }
  };

  return (
    <div className="min-h-screen flex font-sans text-stone-800 relative overflow-hidden" style={{ backgroundImage: `url(${fondoImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="absolute inset-0 bg-stone-900/85 z-0"></div>

      <div className="z-10 flex w-full h-screen">
        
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
              <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-[#8b7355] hover:bg-[#766248] text-white px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-md"
              >
                <Plus className="h-5 w-5" /> Agregar Alumno
              </button>
            </div>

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
                    {cargando ? (
                      <tr><td colSpan={5} className="py-10 text-center text-stone-600 font-medium animate-pulse">Cargando directorio...</td></tr>
                    ) : alumnos.length === 0 ? (
                      <tr><td colSpan={5} className="py-10 text-center text-stone-600 font-medium">No tienes alumnos registrados aún.</td></tr>
                    ) : (
                      alumnos.map((alumno) => (
                        <tr key={alumno.id} className="hover:bg-white/40 transition-colors group">
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-[#8b7355]/20 flex items-center justify-center text-[#8b7355] font-bold shadow-inner uppercase">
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
                          
                          <td className="py-4 px-6 text-center relative">
                            <button 
                              onClick={() => setMenuAbiertoId(menuAbiertoId === alumno.id ? null : alumno.id)}
                              className="p-2 text-stone-400 hover:text-stone-800 hover:bg-white/60 rounded-lg transition-colors"
                            >
                              <MoreHorizontal className="h-5 w-5" />
                            </button>

                            {menuAbiertoId === alumno.id && (
                              <>
                                <div className="fixed inset-0 z-40" onClick={() => setMenuAbiertoId(null)}></div>
                                <div className="absolute top-12 right-12 w-48 bg-white rounded-2xl shadow-xl border border-stone-200 py-2 z-50 overflow-hidden">
                                  
                                  {/* UN SOLO BOTÓN PARA EDITAR TODO */}
                                  <button 
                                      onClick={() => abrirModalEditar(alumno)} 
                                      className="w-full text-left px-4 py-2.5 text-sm font-bold text-[#8b7355] hover:bg-stone-100 flex items-center gap-2 transition-colors"
                                  >
                                      <Pencil className="h-4 w-4" /> Editar Ramos/Perfil
                                  </button>
                                  
                                  <div className="h-px bg-stone-200 my-1"></div>
                                  
                                  <button 
                                      onClick={() => handleEliminarAlumno(alumno.id)}
                                      className="w-full text-left px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                                  >
                                      <Trash2 className="h-4 w-4" /> Eliminar Alumno
                                  </button>
                                </div>
                              </>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        </main>
      </div>

      {/* MODAL: Agregar Alumno (Simple) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#fcf9f2] rounded-3xl p-8 max-w-md w-full shadow-2xl border border-[#e8dcc4] relative animate-in fade-in zoom-in-95 duration-200">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-6 right-6 text-stone-400 hover:text-stone-700 transition-colors"><X className="h-6 w-6" /></button>
            <h2 className="text-2xl font-bold text-stone-800 mb-6 flex items-center gap-2"><UserPlus className="h-6 w-6 text-[#8b7355]" /> Agregar Alumno</h2>
            <form onSubmit={handleAgregarAlumno} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-1.5">Nombre Completo</label>
                <input type="text" required value={nuevoNombre} onChange={(e) => setNuevoNombre(e.target.value)} placeholder="Ej: Juan Pérez" className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#8b7355] transition-all" />
              </div>
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-1.5">RUT</label>
                <input type="text" required value={nuevoRut} onChange={(e) => setNuevoRut(e.target.value)} placeholder="Ej: 12.345.678-9" className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#8b7355] transition-all" />
              </div>
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-1.5">Correo Electrónico</label>
                <input type="email" required value={nuevoEmail} onChange={(e) => setNuevoEmail(e.target.value)} placeholder="Ej: alumno@colegio.cl" className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#8b7355] transition-all" />
              </div>

              {/* Mensaje Informativo de Contraseña */}
              <div className="bg-blue-50/50 p-3 rounded-xl border border-blue-100 mt-2">
                <p className="text-xs text-stone-600 font-medium">
                  <span className="font-bold text-[#8b7355]">Nota:</span> La contraseña inicial del alumno serán los primeros 4 números de su RUT. Se generará automáticamente.
                </p>
              </div>

              <div className="flex gap-4 pt-4 border-t border-stone-200 mt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-3 rounded-xl font-bold text-stone-600 bg-stone-200 hover:bg-stone-300 transition-colors">Cancelar</button>
                <button type="submit" className="flex-1 px-4 py-3 rounded-xl font-bold text-white bg-[#8b7355] hover:bg-[#766248] shadow-md transition-colors">Guardar Alumno</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SÚPER MODAL: Editar Perfil Completo (Datos + Ramos) */}
      {isEditModalOpen && alumnoEditando && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#fcf9f2] rounded-3xl p-8 max-w-3xl w-full shadow-2xl border border-[#e8dcc4] relative animate-in fade-in zoom-in-95 duration-200">
            <button onClick={() => setIsEditModalOpen(false)} disabled={guardandoCambios} className="absolute top-6 right-6 text-stone-400 hover:text-stone-700 transition-colors"><X className="h-6 w-6" /></button>
            
            <h2 className="text-2xl font-bold text-stone-800 mb-6 flex items-center gap-2">
              <Pencil className="h-6 w-6 text-[#8b7355]" />
              Editar Perfil del Alumno
            </h2>

            <form onSubmit={guardarEdicionCompleta}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* LADO IZQUIERDO: DATOS PERSONALES */}
                <div className="space-y-4">
                  <h3 className="font-bold text-stone-700 border-b border-stone-200 pb-2 flex items-center gap-2">
                    <IdCard className="h-5 w-5 text-[#8b7355]"/> Datos Personales
                  </h3>
                  <div>
                    <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1.5">Nombre Completo</label>
                    <input type="text" required value={editNombre} onChange={(e) => setEditNombre(e.target.value)} disabled={guardandoCambios} className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#8b7355] transition-all" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1.5">RUT</label>
                    <input type="text" required value={editRut} onChange={(e) => setEditRut(e.target.value)} disabled={guardandoCambios} className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#8b7355] transition-all" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1.5">Correo Electrónico</label>
                    <input type="email" required value={editEmail} onChange={(e) => setEditEmail(e.target.value)} disabled={guardandoCambios} className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#8b7355] transition-all" />
                  </div>
                </div>

                {/* LADO DERECHO: RAMOS INSCRITOS */}
                <div className="space-y-4">
                  <h3 className="font-bold text-stone-700 border-b border-stone-200 pb-2 flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-[#8b7355]"/> Ramos Inscritos
                  </h3>
                  <div className="space-y-2 max-h-[220px] overflow-y-auto pr-2">
                    {todosLosRamos.length === 0 ? (
                      <p className="text-stone-500 text-sm italic py-2">No tienes ramos creados aún.</p>
                    ) : (
                      todosLosRamos.map(ramo => (
                        <label key={ramo.id} className="flex items-center gap-3 p-3 rounded-xl bg-white border border-stone-200 hover:border-[#8b7355]/50 hover:bg-stone-50 cursor-pointer transition-all">
                          <input
                            type="checkbox"
                            className="w-5 h-5 accent-[#8b7355] cursor-pointer"
                            checked={ramosDelAlumno.includes(ramo.id)}
                            onChange={() => toggleRamo(ramo.id)}
                            disabled={guardandoCambios}
                          />
                          <span className="font-bold text-stone-700 text-sm">{ramo.nombre}</span>
                        </label>
                      ))
                    )}
                  </div>
                  <p className="text-xs text-stone-500 italic mt-2">
                    * Marca las casillas para dar acceso al estudiante.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 pt-6 border-t border-stone-200 mt-6">
                <button type="button" onClick={() => setIsEditModalOpen(false)} disabled={guardandoCambios} className="flex-1 px-4 py-3 rounded-xl font-bold text-stone-600 bg-stone-200 hover:bg-stone-300 transition-colors disabled:opacity-50">Cancelar</button>
                <button type="submit" disabled={guardandoCambios} className="flex-1 px-4 py-3 rounded-xl font-bold text-white bg-[#8b7355] hover:bg-[#766248] shadow-md transition-colors flex justify-center items-center gap-2 disabled:opacity-70">
                  {guardandoCambios ? "Guardando..." : <><Save className="h-5 w-5" /> Guardar Cambios</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}