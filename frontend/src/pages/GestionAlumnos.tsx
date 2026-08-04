import { useState, useEffect } from 'react';
import { BookOpen, Plus, Search, MoreHorizontal, Mail, IdCard, X, UserPlus, Pencil, Trash2, Save, TrendingUp } from 'lucide-react';
import { supabase } from '../lib/supabase'; 

export default function GestionAlumnos() {
  const [alumnos, setAlumnos] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevoRut, setNuevoRut] = useState('');
  const [nuevoEmail, setNuevoEmail] = useState('');

  const [menuAbiertoId, setMenuAbiertoId] = useState<string | null>(null);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [alumnoEditando, setAlumnoEditando] = useState<any>(null);
  const [editNombre, setEditNombre] = useState('');
  const [editRut, setEditRut] = useState('');
  const [editEmail, setEditEmail] = useState('');
  
  const [todosLosRamos, setTodosLosRamos] = useState<any[]>([]);
  const [ramosDelAlumno, setRamosDelAlumno] = useState<string[]>([]);
  const [guardandoCambios, setGuardandoCambios] = useState(false);

  // --- NUEVOS ESTADOS PARA EL MODAL DE PROGRESO ---
  const [isProgresoModalOpen, setIsProgresoModalOpen] = useState(false);
  const [alumnoProgreso, setAlumnoProgreso] = useState<any>(null);
  const [ramosProgreso, setRamosProgreso] = useState<any[]>([]);
  const [cargandoProgreso, setCargandoProgreso] = useState(false);

  useEffect(() => {
    const fetchAlumnos = async () => {
      try {
        const { data: alumnosData, error } = await supabase.from('alumnos').select('*').order('creado_at', { ascending: false });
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
    fetchAlumnos();
  }, []);

  const handleAgregarAlumno = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const numerosRut = nuevoRut.replace(/\D/g, '');
      const passwordPorDefecto = numerosRut.substring(0, 4) || '1234';

      const { data, error } = await supabase
        .from('alumnos')
        .insert([{ nombre: nuevoNombre, rut: nuevoRut, email: nuevoEmail, profesor_id: user.id, password: passwordPorDefecto }])
        .select();

      if (error) throw error;
      if (data) {
        setAlumnos([{ ...data[0], ramos: 0 }, ...alumnos]);
        setIsModalOpen(false); setNuevoNombre(''); setNuevoRut(''); setNuevoEmail('');
        alert(`¡Alumno agregado!\n🔑 Contraseña temporal de ${nuevoNombre}: ${passwordPorDefecto}`);
      }
    } catch (error: any) { alert("Error al agregar alumno: " + error.message); }
  };

  const handleEliminarAlumno = async (id: string) => {
    if (!window.confirm("¿Seguro de eliminar este alumno?")) { setMenuAbiertoId(null); return; }
    try {
      await supabase.from('alumnos').delete().eq('id', id);
      setAlumnos(alumnos.filter(a => a.id !== id));
    } catch (error) { alert("Error al eliminar"); }
    setMenuAbiertoId(null);
  };

  const abrirModalEditar = async (alumno: any) => {
    setAlumnoEditando(alumno); setEditNombre(alumno.nombre); setEditRut(alumno.rut); setEditEmail(alumno.email);
    setMenuAbiertoId(null); setIsEditModalOpen(true);
    try {
      const { data: ramosData } = await supabase.from('ramos').select('id, nombre').order('creado_at', { ascending: false });
      setTodosLosRamos(ramosData || []);
      const { data: asignadosData } = await supabase.from('alumnos_ramos').select('ramo_id').eq('alumno_id', alumno.id);
      setRamosDelAlumno((asignadosData || []).map(a => a.ramo_id));
    } catch (error) { console.error("Error", error); }
  };

  const toggleRamo = (ramoId: string) => setRamosDelAlumno(prev => prev.includes(ramoId) ? prev.filter(id => id !== ramoId) : [...prev, ramoId]);

  const guardarEdicionCompleta = async (e: React.FormEvent) => {
    e.preventDefault(); setGuardandoCambios(true);
    try {
      await supabase.from('alumnos').update({ nombre: editNombre, rut: editRut, email: editEmail }).eq('id', alumnoEditando.id);
      await supabase.from('alumnos_ramos').delete().eq('alumno_id', alumnoEditando.id);
      if (ramosDelAlumno.length > 0) {
        await supabase.from('alumnos_ramos').insert(ramosDelAlumno.map(ramoId => ({ alumno_id: alumnoEditando.id, ramo_id: ramoId })));
      }
      setAlumnos(alumnos.map(a => a.id === alumnoEditando.id ? { ...a, nombre: editNombre, rut: editRut, email: editEmail, ramos: ramosDelAlumno.length } : a));
      setIsEditModalOpen(false);
    } catch (error) { alert("Error al guardar"); } finally { setGuardandoCambios(false); }
  };

  // --- NUEVA FUNCIÓN PARA CALCULAR EL PROGRESO ON-DEMAND ---
  const abrirModalProgreso = async (alumno: any) => {
    setMenuAbiertoId(null);
    setAlumnoProgreso(alumno);
    setIsProgresoModalOpen(true);
    setCargandoProgreso(true);

    try {
      // 1. Ramos del alumno
      const { data: ramosData, error: ramosError } = await supabase
        .from('alumnos_ramos')
        .select(`ramo_id, ramos (id, nombre)`)
        .eq('alumno_id', alumno.id);

      if (ramosError) throw ramosError;

      const ramosMapeados = (ramosData || []).map((insc: any) => {
        // Extraemos de forma súper segura, independiente de cómo responda Supabase
        const dataRamo = Array.isArray(insc.ramos) ? insc.ramos[0] : insc.ramos;
        return {
          id: insc.ramo_id, // GARANTIZADO que viene porque lo pedimos en el select
          nombre: dataRamo?.nombre || 'Ramo sin nombre',
        }
      }).filter((r: any) => r.id);

      if (ramosMapeados.length > 0) {
        const idsRamos = ramosMapeados.map((r: any) => r.id);

        // 2. Unidades de esos ramos
        const { data: unidadesData } = await supabase
          .from('unidades')
          .select('id, ramo_id')
          .in('ramo_id', idsRamos);
          
        const idsUnidades = (unidadesData || []).map((u: any) => u.id);

        // 3. Materiales de esas unidades
        let materialesData: any[] = [];
        if (idsUnidades.length > 0) {
          const { data: matData } = await supabase
            .from('materiales')
            .select('id, unidad_id')
            .in('unidad_id', idsUnidades);
          materialesData = matData || [];
        }

        // 4. Vistos por ESTE alumno específicamente
        const { data: progresoData, error: progError } = await supabase
          .from('progreso_alumnos')
          .select('material_id')
          .eq('alumno_id', alumno.id);
          
        if (progError) {
          console.error("Error leyendo progreso:", progError);
          // Si hay error aquí, suele ser por Políticas de Seguridad (RLS) en Supabase
        }
        
        const idsVistos = (progresoData || []).map((p: any) => p.material_id);

        // --- ESTO ES LO QUE NOS DIRÁ LA VERDAD ---
        console.log("ID del alumno:", alumno.id);
        console.log("Materiales vistos traídos de la BD:", idsVistos);
        console.log("Materiales totales del ramo:", materialesData.map(m => m.id));
        // ----------------------------------------

        // 5. Matemática cruzada BLINDADA (Forzando String para evitar problemas de tipos)
        const ramosConProgreso = ramosMapeados.map((ramo: any) => {
          // Filtramos unidades forzando String
          const unidadesDelRamo = (unidadesData || [])
            .filter((u: any) => String(u.ramo_id) === String(ramo.id))
            .map((u: any) => String(u.id));
            
          // Filtramos materiales forzando String
          const materialesDelRamo = materialesData
            .filter((m: any) => unidadesDelRamo.includes(String(m.unidad_id)));
          
          const totalMateriales = materialesDelRamo.length;
          
          // Filtramos vistos forzando String
          const vistosMateriales = materialesDelRamo
            .filter((m: any) => idsVistos.some(v => String(v) === String(m.id))).length;

          let porcentaje = 0;
          if (totalMateriales > 0) {
            porcentaje = Math.round((vistosMateriales / totalMateriales) * 100);
          }

          return { 
            ...ramo, 
            progreso: porcentaje, 
            totalMateriales, 
            vistosMateriales 
          };
        });

        setRamosProgreso(ramosConProgreso);
      } else {
        setRamosProgreso([]);
      }
    } catch (error) {
      console.error("Error calculando progreso:", error);
    } finally {
      setCargandoProgreso(false);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto w-full animate-in fade-in duration-300">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="relative w-full sm:w-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
          <input type="text" placeholder="Buscar por RUT o Nombre..." className="pl-10 pr-4 py-2.5 border border-white/20 rounded-xl bg-stone-900/50 text-white placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#8b7355] w-full sm:w-72 text-sm transition-all backdrop-blur-md"/>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="w-full sm:w-auto bg-[#8b7355] hover:bg-[#766248] text-white px-5 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-md">
          <Plus className="h-5 w-5" /> Agregar Alumno
        </button>
      </div>

      <div className="bg-[#e8dccb]/80 backdrop-blur-md rounded-3xl shadow-xl border border-[#e8dcc4] overflow-visible">
        <div className="overflow-visible">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/40 border-b border-white/50 text-stone-600 text-sm">
                <th className="py-4 px-3 sm:px-6 font-bold">Nombre del Alumno</th>
                <th className="py-4 px-3 sm:px-6 font-bold">RUT</th>
                <th className="py-4 px-6 font-bold hidden md:table-cell">Correo Electrónico</th>
                <th className="py-4 px-3 sm:px-6 font-bold text-center">Ramos</th>
                <th className="py-4 px-3 sm:px-6 font-bold text-center">Acciones</th>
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
                    <td className="py-4 px-3 sm:px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 shrink-0 rounded-full bg-[#8b7355]/20 flex items-center justify-center text-[#8b7355] font-bold shadow-inner uppercase">{alumno.nombre.charAt(0)}</div>
                        <span className="font-bold text-stone-800">{alumno.nombre}</span>
                      </div>
                    </td>
                    <td className="py-4 px-3 sm:px-6"><span className="flex items-center gap-2 text-stone-600 text-sm font-mono"><IdCard className="h-4 w-4 shrink-0" /> {alumno.rut}</span></td>
                    <td className="py-4 px-6 hidden md:table-cell"><span className="flex items-center gap-2 text-stone-600 text-sm"><Mail className="h-4 w-4 shrink-0" /> {alumno.email}</span></td>
                    <td className="py-4 px-3 sm:px-6 text-center"><span className="inline-flex items-center justify-center bg-white/60 px-3 py-1 rounded-lg text-sm font-bold text-[#8b7355] border border-white shadow-sm">{alumno.ramos}</span></td>
                    <td className="py-4 px-3 sm:px-6 text-center relative">
                      <button onClick={() => setMenuAbiertoId(menuAbiertoId === alumno.id ? null : alumno.id)} className="p-2 text-stone-400 hover:text-stone-800 hover:bg-white/60 rounded-lg transition-colors">
                        <MoreHorizontal className="h-5 w-5" />
                      </button>
                      {menuAbiertoId === alumno.id && (
                        <>
                          <div className="fixed inset-0 z-40" onClick={() => setMenuAbiertoId(null)}></div>
                          <div className="absolute top-12 right-6 md:right-12 w-48 bg-white rounded-2xl shadow-xl border border-stone-200 py-2 z-50 overflow-hidden">
                            {/* NUEVO BOTÓN DE PROGRESO */}
                            <button onClick={() => abrirModalProgreso(alumno)} className="w-full text-left px-4 py-2.5 text-sm font-bold text-blue-600 hover:bg-stone-100 flex items-center gap-2"><TrendingUp className="h-4 w-4" /> Ver Progreso</button>
                            <div className="h-px bg-stone-200 my-1"></div>
                            
                            <button onClick={() => abrirModalEditar(alumno)} className="w-full text-left px-4 py-2.5 text-sm font-bold text-[#8b7355] hover:bg-stone-100 flex items-center gap-2"><Pencil className="h-4 w-4" /> Editar Ramos/Perfil</button>
                            <div className="h-px bg-stone-200 my-1"></div>
                            <button onClick={() => handleEliminarAlumno(alumno.id)} className="w-full text-left px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 flex items-center gap-2"><Trash2 className="h-4 w-4" /> Eliminar Alumno</button>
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

      {/* MODAL AGREGAR ALUMNO */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#fcf9f2] rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl border border-[#e8dcc4] relative animate-in fade-in zoom-in-95 duration-200">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-6 right-6 text-stone-400 hover:text-stone-700 transition-colors"><X className="h-6 w-6" /></button>
            <h2 className="text-xl md:text-2xl font-bold text-stone-800 mb-6 flex items-center gap-2"><UserPlus className="h-6 w-6 text-[#8b7355]" /> Agregar Alumno</h2>
            <form onSubmit={handleAgregarAlumno} className="space-y-4">
              <div><label className="block text-sm font-bold text-stone-700 mb-1.5">Nombre Completo</label><input type="text" required value={nuevoNombre} onChange={(e) => setNuevoNombre(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-[#8b7355]" /></div>
              <div><label className="block text-sm font-bold text-stone-700 mb-1.5">RUT</label><input type="text" required value={nuevoRut} onChange={(e) => setNuevoRut(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-[#8b7355]" /></div>
              <div><label className="block text-sm font-bold text-stone-700 mb-1.5">Correo Electrónico</label><input type="email" required value={nuevoEmail} onChange={(e) => setNuevoEmail(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-[#8b7355]" /></div>
              <div className="bg-blue-50/50 p-3 rounded-xl border border-blue-100 mt-2"><p className="text-xs text-stone-600 font-medium"><span className="font-bold text-[#8b7355]">Nota:</span> Contraseña inicial serán los primeros 4 números del RUT.</p></div>
              <div className="flex gap-4 pt-4 border-t border-stone-200 mt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-3 rounded-xl font-bold text-stone-600 bg-stone-200 hover:bg-stone-300">Cancelar</button>
                <button type="submit" className="flex-1 px-4 py-3 rounded-xl font-bold text-white bg-[#8b7355] hover:bg-[#766248]">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SÚPER MODAL EDITAR */}
      {isEditModalOpen && alumnoEditando && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-[#fcf9f2] rounded-3xl p-6 md:p-8 max-w-3xl w-full shadow-2xl border border-[#e8dcc4] relative animate-in fade-in zoom-in-95 duration-200 my-8">
            <button onClick={() => setIsEditModalOpen(false)} disabled={guardandoCambios} className="absolute top-6 right-6 text-stone-400 hover:text-stone-700"><X className="h-6 w-6" /></button>
            <h2 className="text-xl md:text-2xl font-bold text-stone-800 mb-6 flex items-center gap-2"><Pencil className="h-6 w-6 text-[#8b7355]" /> Editar Perfil</h2>
            <form onSubmit={guardarEdicionCompleta}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                <div className="space-y-4">
                  <h3 className="font-bold text-stone-700 border-b border-stone-200 pb-2 flex items-center gap-2"><IdCard className="h-5 w-5 text-[#8b7355]"/> Datos</h3>
                  <div><label className="block text-xs font-bold text-stone-500 uppercase">Nombre</label><input type="text" required value={editNombre} onChange={(e) => setEditNombre(e.target.value)} disabled={guardandoCambios} className="w-full px-4 py-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-[#8b7355]" /></div>
                  <div><label className="block text-xs font-bold text-stone-500 uppercase">RUT</label><input type="text" required value={editRut} onChange={(e) => setEditRut(e.target.value)} disabled={guardandoCambios} className="w-full px-4 py-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-[#8b7355]" /></div>
                  <div><label className="block text-xs font-bold text-stone-500 uppercase">Email</label><input type="email" required value={editEmail} onChange={(e) => setEditEmail(e.target.value)} disabled={guardandoCambios} className="w-full px-4 py-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-[#8b7355]" /></div>
                </div>
                <div className="space-y-4">
                  <h3 className="font-bold text-stone-700 border-b border-stone-200 pb-2 flex items-center gap-2"><BookOpen className="h-5 w-5 text-[#8b7355]"/> Ramos</h3>
                  <div className="space-y-2 max-h-[220px] overflow-y-auto pr-2">
                    {todosLosRamos.map(ramo => (
                      <label key={ramo.id} className="flex items-center gap-3 p-3 rounded-xl bg-white border border-stone-200 hover:bg-stone-50 cursor-pointer">
                        <input type="checkbox" className="w-5 h-5 accent-[#8b7355]" checked={ramosDelAlumno.includes(ramo.id)} onChange={() => toggleRamo(ramo.id)} disabled={guardandoCambios} />
                        <span className="font-bold text-stone-700 text-sm">{ramo.nombre}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex gap-4 pt-6 border-t border-stone-200 mt-6">
                <button type="button" onClick={() => setIsEditModalOpen(false)} disabled={guardandoCambios} className="flex-1 px-4 py-3 rounded-xl font-bold text-stone-600 bg-stone-200 hover:bg-stone-300 disabled:opacity-50">Cancelar</button>
                <button type="submit" disabled={guardandoCambios} className="flex-1 px-4 py-3 rounded-xl font-bold text-white bg-[#8b7355] hover:bg-[#766248] flex justify-center items-center gap-2 disabled:opacity-70">{guardandoCambios ? "Guardando..." : <><Save className="h-5 w-5" /> Guardar</>}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* NUEVO MODAL: VER PROGRESO */}
      {isProgresoModalOpen && alumnoProgreso && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-[#fcf9f2] rounded-3xl p-6 md:p-8 max-w-2xl w-full shadow-2xl border border-[#e8dcc4] relative animate-in fade-in zoom-in-95 duration-200 my-8">
            <button onClick={() => setIsProgresoModalOpen(false)} className="absolute top-6 right-6 text-stone-400 hover:text-stone-700"><X className="h-6 w-6" /></button>
            
            <div className="mb-6">
              <h2 className="text-xl md:text-2xl font-bold text-stone-800 flex items-center gap-2">
                <TrendingUp className="h-6 w-6 text-blue-600" /> Progreso Académico
              </h2>
              <p className="text-stone-500 font-medium mt-1">Alumno: <span className="text-stone-800 font-bold">{alumnoProgreso.nombre}</span></p>
            </div>

            {cargandoProgreso ? (
              <div className="py-12 text-center">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#8b7355] mx-auto mb-4"></div>
                <p className="text-stone-500 font-medium">Calculando avance...</p>
              </div>
            ) : ramosProgreso.length === 0 ? (
              <div className="bg-white/50 border border-dashed border-[#e8dcc4] rounded-2xl p-8 text-center">
                <BookOpen className="h-10 w-10 text-stone-300 mx-auto mb-3" />
                <p className="text-stone-600 font-medium">Este alumno no está inscrito en ningún ramo todavía.</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-2">
                {ramosProgreso.map(ramo => (
                  <div key={ramo.id} className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm">
                    <div className="flex justify-between items-end mb-3">
                      <div>
                        <h3 className="font-bold text-stone-800 text-lg">{ramo.nombre}</h3>
                        <p className="text-xs text-stone-500 font-medium mt-0.5">
                          {ramo.vistosMateriales} de {ramo.totalMateriales} materiales completados
                        </p>
                      </div>
                      <span className={`text-xl font-bold ${ramo.progreso === 100 ? 'text-emerald-500' : 'text-[#8b7355]'}`}>
                        {ramo.progreso}%
                      </span>
                    </div>
                    
                    <div className="w-full bg-stone-100 rounded-full h-2.5 overflow-hidden">
                      <div 
                        className={`h-2.5 rounded-full transition-all duration-1000 ${ramo.progreso === 100 ? 'bg-emerald-500' : 'bg-[#8b7355]'}`} 
                        style={{ width: `${ramo.progreso}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-6 border-t border-stone-200 mt-6 text-right">
              <button onClick={() => setIsProgresoModalOpen(false)} className="px-6 py-2.5 rounded-xl font-bold text-stone-600 bg-stone-200 hover:bg-stone-300 transition-colors">
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}