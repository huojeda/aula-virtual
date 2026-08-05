import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, BookOpen, Plus, Link as LinkIcon, 
  MoreVertical, X, Lock, Copy, Pencil, Trash2, FolderOpen
} from 'lucide-react';
import fondoImg from '../assets/Fondo.png';
import { supabase } from '../lib/supabase';

export default function DetalleRamo() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [unidades, setUnidades] = useState<any[]>([]);
  const [nombreRamo, setNombreRamo] = useState('Cargando...');
  
  const [pinRamo, setPinRamo] = useState('----');
  const [cargando, setCargando] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [nuevoTitulo, setNuevoTitulo] = useState('');
  const [menuUnidadAbierto, setMenuUnidadAbierto] = useState<number | null>(null);

  const dominioActual = window.location.host;

  const fetchDatosRamo = async () => {
    setCargando(true);
    try {
      const { data: ramoData } = await supabase.from('ramos').select('nombre, pin').eq('id', id).single();
      if (ramoData) {
        setNombreRamo(ramoData.nombre);
        setPinRamo(ramoData.pin || '----');
      }

      const { data: unidadesData, error } = await supabase.from('unidades').select('*').eq('ramo_id', id).order('creado_at', { ascending: true });
      if (error) throw error;
      
      const { data: materialesData } = await supabase.from('materiales').select('unidad_id');

      const unidadesConConteo = (unidadesData || []).map(u => {
         const cantArchivos = (materialesData || []).filter(m => m.unidad_id === u.id).length;
         return { ...u, cantidadArchivos: cantArchivos };
      });

      setUnidades(unidadesConConteo || []);
    } catch (error) {
      console.error("Error cargando datos:", error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    fetchDatosRamo();
  }, [id]);

  // FUNCIÓN PARA COPIAR SOLO EL LINK
  const copiarSoloLink = async (e?: React.MouseEvent) => {
    if (e) e.stopPropagation(); // Evita que se abra la unidad si hacemos clic
    try {
      const urlAcceso = `${window.location.origin}/ingresar-pin`;
      await navigator.clipboard.writeText(urlAcceso);
      alert('¡Link copiado al portapapeles!');
    } catch (err) {
      console.error('Error al copiar link:', err);
    }
  };

  // FUNCIÓN PARA COPIAR SOLO EL PIN
  const copiarSoloPin = async (pinParaCopiar: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation(); // Evita que se abra la unidad si hacemos clic
    try {
      await navigator.clipboard.writeText(pinParaCopiar);
      alert(`¡PIN ${pinParaCopiar} copiado al portapapeles!`);
    } catch (err) {
      console.error('Error al copiar PIN:', err);
    }
  };

  const handleCrearUnidad = async (e: React.FormEvent) => {
    e.preventDefault();
    const pinAleatorio = Math.random().toString(36).substring(2, 6).toUpperCase();
    try {
      const { data, error } = await supabase.from('unidades').insert([{ titulo: nuevoTitulo, ramo_id: id, pin: pinAleatorio }]).select();
      if (error) throw error;
      
      const nuevaUnidad = { ...data[0], cantidadArchivos: 0 };
      setUnidades([...unidades, nuevaUnidad]);
      
      setIsModalOpen(false);
      setNuevoTitulo('');
    } catch (error) {
      alert("Error al crear la unidad en la base de datos");
    }
  };

  const handleEditarUnidad = async (unidadId: any, tituloActual: string) => {
    const nuevoTitulo = window.prompt("Ingresa el nuevo nombre de la unidad:", tituloActual);
    
    if (!nuevoTitulo || nuevoTitulo.trim() === "" || nuevoTitulo === tituloActual) {
      setMenuUnidadAbierto(null);
      return;
    }

    try {
      const { error } = await supabase.from('unidades').update({ titulo: nuevoTitulo }).eq('id', unidadId);
      if (error) throw error;
      setUnidades(unidades.map(u => u.id === unidadId ? { ...u, titulo: nuevoTitulo } : u));
    } catch (error) {
      alert("Error al editar la unidad");
    }
    setMenuUnidadAbierto(null);
  };

  const handleEliminarUnidad = async (unidadId: any) => {
    if (!window.confirm("¿Estás seguro de eliminar esta unidad? Se borrarán todos sus archivos.")) {
      setMenuUnidadAbierto(null);
      return;
    }

    try {
      const { error } = await supabase.from('unidades').delete().eq('id', unidadId);
      if (error) throw error;
      setUnidades(unidades.filter(u => u.id !== unidadId));
      setMenuUnidadAbierto(null);
    } catch (error) {
      alert("Error al eliminar");
    }
  };

  const handleEliminarRamoCompleto = async () => {
    if (!window.confirm("¿Estás seguro de eliminar este ramo y TODAS sus unidades? Esta acción no se puede deshacer.")) {
      return;
    }

    try {
      const { error } = await supabase.from('ramos').delete().eq('id', id);
      if (error) throw error;
      
      navigate('/ramos-profesor');
    } catch (error: any) {
      console.error("Error al eliminar ramo:", error);
      alert("Error al eliminar el ramo: " + error.message);
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-stone-800 relative overflow-hidden" style={{ backgroundImage: `url(${fondoImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="absolute inset-0 bg-stone-900/85 z-0"></div>

      <div className="z-10 w-full h-screen flex flex-col overflow-y-auto">
        <header className="bg-white/5 backdrop-blur-sm border-b border-white/10 px-8 py-5 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <Link to="/ramos-profesor" className="bg-white/10 p-2 rounded-xl text-white hover:bg-white/20 transition-colors"><ArrowLeft className="h-5 w-5" /></Link>
            <div>
              <h1 className="text-2xl font-bold text-[#fcf9f2] flex items-center gap-3"><BookOpen className="h-6 w-6 text-[#8b7355]" /> {nombreRamo}</h1>
              <p className="text-sm text-stone-400 mt-1">ID del Curso: #{id}</p>
            </div>
          </div>
          <button onClick={() => setIsModalOpen(true)} className="bg-[#8b7355] hover:bg-[#766248] text-white px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-md"><Plus className="h-5 w-5" /> Nueva Unidad</button>
        </header>

        <div className="p-8 max-w-5xl mx-auto w-full">
          <div className="bg-[#e8dccb]/90 backdrop-blur-md border border-[#8b7355]/30 rounded-3xl p-6 mb-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-lg">
            <div>
              <h3 className="text-[#8b7355] font-bold text-sm uppercase tracking-wider mb-1 flex items-center gap-2"><LinkIcon className="h-4 w-4" /> Acceso al Ramo Completo</h3>
              <p className="text-stone-700 text-sm font-medium">Este link da acceso a todas las unidades del ramo.</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              {/* BOTÓN Y LINK DEL RAMO */}
              <div className="bg-white/80 px-4 py-2.5 rounded-xl border border-[#e8dcc4] flex items-center justify-between gap-4 shadow-sm flex-1 md:flex-none">
                <span className="font-mono text-sm text-stone-600 truncate max-w-[200px]">{dominioActual}/ingresar-pin</span>
                <button onClick={copiarSoloLink} className="text-stone-400 hover:text-[#8b7355]" title="Copiar Link"><Copy className="h-4 w-4" /></button>
              </div>
              
              {/* BOTÓN Y PIN DEL RAMO */}
              <div className="bg-white/80 px-4 py-2.5 rounded-xl border border-[#e8dcc4] flex items-center justify-between gap-4 shadow-sm flex-1 md:flex-none">
                <div className="flex items-center gap-2"><Lock className="h-4 w-4 text-stone-400" /><span className="text-xs font-bold text-stone-500 uppercase">PIN:</span></div>
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-lg text-[#8b7355] tracking-widest">{pinRamo}</span>
                  <button onClick={(e) => copiarSoloPin(pinRamo, e)} className="text-stone-400 hover:text-[#8b7355]" title="Copiar PIN"><Copy className="h-4 w-4" /></button>
                </div>
              </div>

              <button 
                onClick={handleEliminarRamoCompleto} 
                className="bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2.5 rounded-xl border border-red-200 flex items-center justify-center gap-2 shadow-sm transition-colors flex-1 md:flex-none"
                title="Eliminar Ramo Completo"
              >
                <Trash2 className="h-5 w-5" />
                <span className="font-bold text-sm hidden md:block">Eliminar</span>
              </button>
            </div>
          </div>

          <div className="bg-[#e8dccb]/80 backdrop-blur-md rounded-3xl shadow-xl border border-[#e8dcc4] p-8">
            <h2 className="text-xl font-bold text-stone-800 mb-6 border-b border-stone-400/20 pb-4">Unidades de Estudio</h2>
            {cargando ? (
              <p className="text-center py-10 text-stone-600 animate-pulse font-medium">Conectando con la base de datos...</p>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {unidades.map((unidad) => (
                  <div key={unidad.id} onClick={() => navigate(`/unidad/${unidad.id}`)} className="bg-white/60 hover:bg-white/90 transition-all rounded-2xl p-5 border border-white/40 shadow-sm group cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="bg-[#8b7355]/10 p-3.5 rounded-xl text-[#8b7355] shadow-inner"><FolderOpen className="h-7 w-7" /></div>
                      <div>
                        <h3 className="font-bold text-lg text-stone-800">{unidad.titulo}</h3>
                        <p className="text-sm text-stone-500 font-medium mt-0.5">
                          {unidad.cantidadArchivos || 0} archivos en esta unidad
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 bg-white/50 p-2 rounded-xl border border-stone-200" onClick={(e) => e.stopPropagation()}>
                      {/* BOTÓN Y LINK DE LA UNIDAD */}
                      <div className="flex items-center gap-2 px-3 border-r border-stone-300">
                        <LinkIcon className="h-4 w-4 text-stone-400" />
                        <span className="text-xs font-mono text-stone-600 truncate w-24">{dominioActual}/ingresar-pin</span>
                        <button onClick={copiarSoloLink} className="text-stone-400 hover:text-[#8b7355]" title="Copiar Link Unidad"><Copy className="h-3.5 w-3.5" /></button>
                      </div>
                      
                      {/* BOTÓN Y PIN DE LA UNIDAD */}
                      <div className="flex items-center gap-2 px-2 border-r border-stone-300">
                        <Lock className="h-4 w-4 text-stone-400" />
                        <span className="font-mono font-bold text-[#8b7355] tracking-widest">{unidad.pin}</span>
                        <button onClick={(e) => copiarSoloPin(unidad.pin, e)} className="text-stone-400 hover:text-[#8b7355]" title="Copiar PIN Unidad"><Copy className="h-3.5 w-3.5" /></button>
                      </div>

                      <div className="relative px-1">
                        <button onClick={() => setMenuUnidadAbierto(menuUnidadAbierto === unidad.id ? null : unidad.id)} className="p-1.5 text-stone-400 hover:text-stone-800 hover:bg-stone-200 rounded-lg transition-colors"><MoreVertical className="h-5 w-5" /></button>
                        {menuUnidadAbierto === unidad.id && (
                          <>
                            <div className="fixed inset-0 z-40" onClick={() => setMenuUnidadAbierto(null)}></div>
                            <div className="absolute top-10 right-0 w-44 bg-white rounded-2xl shadow-xl border border-stone-200 py-2 z-50 overflow-hidden">
                              <button onClick={() => handleEditarUnidad(unidad.id, unidad.titulo)} className="w-full text-left px-4 py-2.5 text-sm font-bold text-stone-700 hover:bg-stone-100 flex items-center gap-2">
                                <Pencil className="h-4 w-4" /> Editar Nombre
                              </button>
                              <div className="h-px bg-stone-200 my-1"></div>
                              <button onClick={() => handleEliminarUnidad(unidad.id)} className="w-full text-left px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 flex items-center gap-2">
                                <Trash2 className="h-4 w-4" /> Eliminar Unidad
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {!cargando && unidades.length === 0 && (
              <div className="text-center py-12">
                <div className="bg-white/40 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"><FolderOpen className="h-8 w-8 text-stone-400" /></div>
                <p className="text-stone-600 font-medium">Aún no has creado unidades para este ramo.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#fcf9f2] rounded-3xl p-8 max-w-md w-full shadow-2xl border border-[#e8dcc4] relative animate-in fade-in zoom-in-95 duration-200">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-6 right-6 text-stone-400 hover:text-stone-700 transition-colors"><X className="h-6 w-6" /></button>
            <h2 className="text-2xl font-bold text-stone-800 mb-6 flex items-center gap-2"><FolderOpen className="h-6 w-6 text-[#8b7355]" /> Crear Nueva Unidad</h2>
            <form onSubmit={handleCrearUnidad} className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-2">Nombre de la Unidad</label>
                <input type="text" required value={nuevoTitulo} onChange={(e) => setNuevoTitulo(e.target.value)} placeholder="Ej: Unidad 3: Fracciones" className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-white text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#8b7355] focus:border-transparent transition-all"/>
              </div>
              <p className="text-xs text-stone-500 font-medium">El Link y PIN de seguridad se generarán automáticamente.</p>
              <div className="flex gap-4 pt-4 border-t border-stone-200">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-3 rounded-xl font-bold text-stone-600 bg-stone-200 hover:bg-stone-300 transition-colors">Cancelar</button>
                <button type="submit" className="flex-1 px-4 py-3 rounded-xl font-bold text-white bg-[#8b7355] hover:bg-[#766248] shadow-md transition-colors">Crear Unidad</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}