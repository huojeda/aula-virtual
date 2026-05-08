import { useEffect, useState } from 'react';
import { BookOpen, Search, GraduationCap } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function RamosAlumno() {
  const navigate = useNavigate();
  const [alumno, setAlumno] = useState<any>(null);
  const [ramosInscritos, setRamosInscritos] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const alumnoGuardado = localStorage.getItem('alumnoActivo');
    if (!alumnoGuardado) return;

    const alumnoData = JSON.parse(alumnoGuardado);
    setAlumno(alumnoData);

    const fetchRamos = async () => {
      try {
        const { data, error } = await supabase
          .from('alumnos_ramos')
          .select(`ramo_id, ramos (id, nombre)`)
          .eq('alumno_id', alumnoData.id);

        if (error) throw error;
        const ramosMapeados = (data || []).map((insc: any) => ({
          id: insc.ramos?.id,
          nombre: insc.ramos?.nombre || 'Ramo sin nombre',
          profesor: 'Profesor Titular', 
          progreso: 0 
        })).filter(r => r.id); 

        setRamosInscritos(ramosMapeados);
      } catch (error) {
        console.error("Error cargando los ramos:", error);
      } finally {
        setCargando(false);
      }
    };
    fetchRamos();
  }, []);

  if (!alumno) return null;

  const iniciales = alumno.nombre ? alumno.nombre.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() : 'AL';

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto w-full animate-in fade-in duration-300">
      
      <div className="mb-8 relative w-full sm:w-auto">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
        <input type="text" placeholder="Buscar mi ramo..." className="pl-10 pr-4 py-2.5 border border-white/20 rounded-xl bg-stone-900/50 text-white placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#8b7355] w-full sm:w-64 text-sm transition-all backdrop-blur-md"/>
      </div>

      

      <h2 className="text-xl md:text-2xl font-bold text-[#fcf9f2] mb-6">Mis Ramos Inscritos</h2>

      {cargando ? (
        <p className="text-stone-400 text-center py-10 animate-pulse font-medium">Buscando tus clases...</p>
      ) : ramosInscritos.length === 0 ? (
        <div className="bg-[#e8dccb]/50 border border-dashed border-[#8b7355]/30 rounded-3xl p-10 text-center">
          <BookOpen className="h-12 w-12 text-[#8b7355]/50 mx-auto mb-4" />
          <p className="text-stone-600 font-medium text-lg">Aún no estás matriculado en ningún ramo.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {ramosInscritos.map((ramo) => (
            <div key={ramo.id} onClick={() => navigate(`/alumno/ramo/${ramo.id}`)} className="bg-[#e8dccb]/80 backdrop-blur-md rounded-3xl p-6 shadow-lg border border-[#e8dcc4] hover:shadow-2xl transition-all hover:-translate-y-1 group cursor-pointer flex flex-col h-full">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5 bg-white/50 shadow-sm text-[#8b7355]">
                <BookOpen className="h-7 w-7" />
              </div>
              <h3 className="font-bold text-xl text-stone-800 mb-1 leading-tight">{ramo.nombre}</h3>
              <p className="text-sm font-medium text-stone-600 mb-6">Profesor: {ramo.profesor}</p>
              <div className="mt-auto">
                <div className="w-full bg-white/40 rounded-full h-2.5 mb-2 overflow-hidden border border-white/20">
                  <div className="bg-[#8b7355] h-2.5 rounded-full transition-all duration-1000" style={{ width: `${ramo.progreso}%` }}></div>
                </div>
                <p className="text-xs font-bold text-stone-500 text-right">{ramo.progreso}% Completado</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}