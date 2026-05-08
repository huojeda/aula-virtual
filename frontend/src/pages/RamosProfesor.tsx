import { useState, useEffect } from 'react';
import { BookOpen, Plus, Search, MoreVertical, Link as LinkIcon, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function RamosProfesor() {
  const [ramos, setRamos] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevoColor, setNuevoColor] = useState('bg-blue-100');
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

      const { data, error } = await supabase
        .from('ramos')
        .insert([{ nombre: nuevoNombre, color: nuevoColor, profesor_id: user.id }])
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

  const copiarLink = async (ramo: any) => {
    try {
      const urlAcceso = `${window.location.origin}/ingresar-pin`;
      const textoACopiar = `¡Hola! Ingresa al material de "${ramo.nombre}" aquí: ${urlAcceso}\nTu PIN de acceso es: ${ramo.pin}`;
      await navigator.clipboard.writeText(textoACopiar);
      alert(`¡Link y PIN copiados al portapapeles!`);
    } catch (err) {
      console.error('Error al copiar:', err);
    }
    setMenuAbiertoId(null);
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
                      <button onClick={() => copiarLink(ramo)} className="w-full text-left px-4 py-2.5 text-sm font-bold text-stone-700 hover:bg-stone-100 flex items-center gap-2">
                        <LinkIcon className="h-4 w-4" /> Copiar Link/PIN
                      </button>
                    </div>
                  </>
                )}
              </div>
              <Link to={`/ramo/${ramo.id}`} className="block h-full">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-5 shadow-sm border border-black/5 ${ramo.color}`}>
                  <BookOpen className="h-7 w-7 opacity-80" />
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
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-2">Color del Ícono</label>
                <div className="flex gap-3">
                  {['bg-blue-100 text-blue-600', 'bg-red-100 text-red-600', 'bg-emerald-100 text-emerald-600', 'bg-purple-100 text-purple-600', 'bg-orange-100 text-orange-600'].map((colorClass) => (
                    <button key={colorClass} type="button" onClick={() => setNuevoColor(colorClass)} className={`w-10 h-10 rounded-xl transition-all border-2 flex items-center justify-center ${colorClass} ${nuevoColor === colorClass ? 'border-stone-800 scale-110 shadow-md' : 'border-transparent hover:scale-105'}`}>
                      {nuevoColor === colorClass && <div className="w-2 h-2 rounded-full bg-current"></div>}
                    </button>
                  ))}
                </div>
              </div>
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