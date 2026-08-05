import { useState, useEffect } from 'react';
import { BookOpen, Plus, Search, MoreVertical, Link as LinkIcon, X, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Trash2, Copy } from 'lucide-react';

export default function RamosProfesor() {
  const [ramos, setRamos] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [menuAbiertoId, setMenuAbiertoId] = useState<string | null>(null);

  useEffect(() => {
    const fetchRamos = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data, error } = await supabase
          .from('ramos')
          .select(`*, unidades (count)`)
          .eq('profesor_id', user.id)
          .order('creado_at', { ascending: false });

        if (error) throw error;
        setRamos(data || []);
      } catch (error) {
        console.error("Error cargando ramos:", error);
      } finally {
        setCargando(false);
      }
    };
    fetchRamos();
  }, []);

  const handleAgregarRamo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // 1. GENERAMOS EL PIN DE 4 CARACTERES PARA EL RAMO
      const pinAleatorio = Math.random().toString(36).substring(2, 6).toUpperCase();

      const { data, error } = await supabase
        .from('ramos')
        .insert([{ 
          nombre: nuevoNombre, 
          profesor_id: user.id,
          pin: pinAleatorio // 2. LO ENVIAMOS A LA BASE DE DATOS
        }])
        .select();

      if (error) throw error;

      if (data) {
        setRamos([{ ...data[0], unidades: [{ count: 0 }] }, ...ramos]);
        setIsModalOpen(false);
        setNuevoNombre('');
      }
    } catch (error: any) {
      alert("Error al agregar el ramo: " + error.message);
    }
  };

  // FUNCIÓN PARA COPIAR SOLO EL LINK UNIVERSAL
  const copiarSoloLink = async (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      const urlAcceso = `${window.location.origin}/ingresar-pin`;
      await navigator.clipboard.writeText(urlAcceso);
      alert('¡Link de acceso copiado al portapapeles!');
      setMenuAbiertoId(null);
    } catch (err) {
      console.error('Error al copiar link:', err);
    }
  };

  // FUNCIÓN PARA COPIAR SOLO EL PIN DEL RAMO
  const copiarSoloPin = async (pinParaCopiar: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      await navigator.clipboard.writeText(pinParaCopiar);
      alert(`¡PIN ${pinParaCopiar} copiado al portapapeles!`);
      setMenuAbiertoId(null);
    } catch (err) {
      console.error('Error al copiar PIN:', err);
    }
  };

  const handleEliminarRamo = async (ramoId: string) => {
    const confirmar = window.confirm("¿Estás seguro de eliminar este ramo y todo su contenido? Esta acción no se puede deshacer.");
    if (!confirmar) return;

    try {
      const { error } = await supabase
        .from('ramos')
        .delete()
        .eq('id', ramoId);

      if (error) throw error;

      // Quita el ramo de la UI sin recargar
      setRamos(ramos.filter(r => r.id !== ramoId));
      setMenuAbiertoId(null);
    } catch (err: any) {
      console.error('Error al eliminar:', err);
      alert("Error al eliminar el ramo: " + err.message);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto w-full animate-in fade-in duration-300">
      
      {/* Barra de herramientas */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div className="relative w-full sm:w-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
          <input type="text" placeholder="Buscar ramo..." className="pl-10 pr-4 py-2.5 border border-white/20 rounded-xl bg-stone-900/50 text-white placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#8b7355] w-full sm:w-64 text-sm transition-all backdrop-blur-md"/>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="w-full sm:w-auto bg-[#8b7355] hover:bg-[#766248] text-white px-4 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-md shrink-0">
          <Plus className="h-5 w-5" /> Nuevo Ramo
        </button>
      </div>

      {cargando ? (
        <p className="text-stone-400 text-center py-10 font-medium animate-pulse">Cargando tus ramos...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {ramos.map((ramo) => (
            <div key={ramo.id} className="bg-[#e8dccb]/80 backdrop-blur-md rounded-3xl p-6 shadow-lg border border-[#e8dcc4] hover:shadow-2xl transition-all hover:-translate-y-1 group relative">
              <div className="absolute top-4 right-4">
                <button onClick={(e) => { e.preventDefault(); setMenuAbiertoId(menuAbiertoId === ramo.id ? null : ramo.id); }} className="p-2 text-stone-500 hover:text-stone-800 hover:bg-white/50 rounded-lg transition-colors">
                  <MoreVertical className="h-5 w-5" />
                </button>
                {menuAbiertoId === ramo.id && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setMenuAbiertoId(null)}></div>
                    <div className="absolute top-10 right-0 w-48 bg-white rounded-2xl shadow-xl border border-stone-200 py-2 z-50 overflow-hidden">
                      {/* NUEVOS BOTONES SEPARADOS PARA EL MENÚ DEL RAMO */}
                      <button onClick={(e) => copiarSoloLink(e)} className="w-full text-left px-4 py-2.5 text-sm font-bold text-stone-700 hover:bg-stone-100 flex items-center gap-2">
                        <LinkIcon className="h-4 w-4" /> Copiar Link Acceso
                      </button>
                      <button onClick={(e) => copiarSoloPin(ramo.pin || '----', e)} className="w-full text-left px-4 py-2.5 text-sm font-bold text-[#8b7355] hover:bg-stone-100 flex items-center gap-2">
                        <Lock className="h-4 w-4" /> Copiar PIN: {ramo.pin || '----'}
                      </button>
                      <div className="h-px bg-stone-200 my-1"></div>
                      <button onClick={() => handleEliminarRamo(ramo.id)} className="w-full text-left px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 flex items-center gap-2">
                        <Trash2 className="h-4 w-4" /> Eliminar Ramo
                      </button>
                    </div>
                  </>
                )}
              </div>
              <Link to={`/ramo/${ramo.id}`} className="block h-full">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-5 shadow-sm border border-black/5 ${ramo.color || 'bg-white'}`}>
                  <BookOpen className="h-7 w-7 text-stone-700 opacity-80" />
                </div>
                <h3 className="font-bold text-xl text-stone-800 mb-2 leading-tight pr-8">{ramo.nombre}</h3>
                <div className="flex items-center gap-2 mb-6">
                  <span className="bg-white/60 text-stone-600 text-xs font-bold px-2.5 py-1 rounded-md border border-white/40 shadow-sm">
                    {ramo.unidades[0]?.count || 0} Unidades
                  </span>
                </div>
              </Link>
            </div>
          ))}
          {ramos.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center py-16 bg-[#e8dccb]/30 rounded-3xl border-2 border-dashed border-[#8b7355]/30">
              <BookOpen className="h-16 w-16 text-stone-400 mb-4" />
              <h3 className="text-xl font-bold text-stone-700">Aún no tienes ramos</h3>
              <p className="text-stone-500 mt-2">Haz clic en "Nuevo Ramo" para empezar.</p>
            </div>
          )}
        </div>
      )}

      {/* Modal: Crear Ramo */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#fcf9f2] rounded-3xl p-8 max-w-md w-full shadow-2xl border border-[#e8dcc4] relative animate-in fade-in zoom-in-95 duration-200">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-6 right-6 text-stone-400 hover:text-stone-700 transition-colors"><X className="h-6 w-6" /></button>
            <h2 className="text-2xl font-bold text-stone-800 mb-6 flex items-center gap-2"><BookOpen className="h-6 w-6 text-[#8b7355]" />Crear Nuevo Ramo</h2>
            <form onSubmit={handleAgregarRamo} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-1.5">Nombre del Ramo</label>
                <input type="text" required value={nuevoNombre} onChange={(e) => setNuevoNombre(e.target.value)} placeholder="Ej: Matemáticas" className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#8b7355] transition-all" />
              </div>
              <p className="text-xs text-stone-500 font-medium mt-2">El Link y PIN de seguridad se generarán automáticamente.</p>
              <div className="flex gap-4 pt-4 border-t border-stone-200 mt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-3 rounded-xl font-bold text-stone-600 bg-stone-200 hover:bg-stone-300 transition-colors">Cancelar</button>
                <button type="submit" className="flex-1 px-4 py-3 rounded-xl font-bold text-white bg-[#8b7355] hover:bg-[#766248] shadow-md transition-colors">Crear Ramo</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}