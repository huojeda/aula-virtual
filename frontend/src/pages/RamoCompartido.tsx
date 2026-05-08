import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { BookOpen, FolderOpen, ArrowLeft, Lock } from 'lucide-react';
import fondoImg from '../assets/Fondo.png';

export default function RamoCompartido() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [nombreRamo, setNombreRamo] = useState('Cargando Ramo...');
  const [unidades, setUnidades] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [accesoDenegado, setAccesoDenegado] = useState(false);

  useEffect(() => {
    // 1. Verificamos si el alumno tiene el "Pase Temporal" en el navegador
    const tieneAcceso = sessionStorage.getItem(`acceso_concedido_ramo_${id}`);
    
    if (!tieneAcceso) {
      setAccesoDenegado(true);
      setCargando(false);
      return;
    }

    const fetchDatos = async () => {
      try {
        // Obtenemos el nombre del ramo
        const { data: ramo } = await supabase
          .from('ramos')
          .select('nombre')
          .eq('id', id)
          .single();
          
        if (ramo) setNombreRamo(ramo.nombre);

        // Obtenemos las unidades públicas de este ramo
        const { data: unidadesData, error } = await supabase
          .from('unidades')
          .select('*')
          .eq('ramo_id', id)
          .order('creado_at', { ascending: true });

        if (error) throw error;
        setUnidades(unidadesData || []);

      } catch (error) {
        console.error("Error cargando el ramo compartido:", error);
      } finally {
        setCargando(false);
      }
    };

    fetchDatos();
  }, [id]);

  if (accesoDenegado) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center p-4 bg-stone-100">
        <Lock className="h-16 w-16 text-stone-400 mb-4" />
        <h2 className="text-2xl font-bold text-stone-800">Acceso Restringido</h2>
        <p className="text-stone-500 mt-2">No tienes permiso para ver este material o tu sesión expiró.</p>
        <Link to="/ingresar-pin" className="mt-6 bg-[#8b7355] text-white px-6 py-2 rounded-xl font-bold">Volver a ingresar PIN</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col font-sans text-stone-800 relative overflow-hidden" style={{ backgroundImage: `url(${fondoImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="absolute inset-0 bg-stone-900/85 z-0"></div>

      <div className="z-10 w-full h-screen flex flex-col overflow-y-auto">
        <header className="bg-white/5 backdrop-blur-sm border-b border-white/10 px-8 py-5 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <Link to="/ingresar-pin" className="bg-white/10 p-2 rounded-xl text-white hover:bg-white/20 transition-colors">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-[#fcf9f2] flex items-center gap-3">
                <BookOpen className="h-6 w-6 text-[#8b7355]" /> {nombreRamo}
              </h1>
              <p className="text-sm text-stone-400 mt-1">Material de estudio compartido</p>
            </div>
          </div>
        </header>

        <div className="p-8 max-w-4xl mx-auto w-full mt-6">
          <div className="bg-[#e8dccb]/95 backdrop-blur-md rounded-3xl shadow-xl border border-[#e8dcc4] p-8">
            <h2 className="text-xl font-bold text-stone-800 mb-6 border-b border-stone-400/20 pb-4">
              Unidades Disponibles
            </h2>
            
            {cargando ? (
              <p className="text-center py-10 text-stone-600 animate-pulse font-medium">Cargando material...</p>
            ) : unidades.length === 0 ? (
              <div className="text-center py-12">
                <FolderOpen className="h-12 w-12 text-stone-400 mx-auto mb-4" />
                <p className="text-stone-600 font-medium text-lg">El profesor aún no ha subido unidades a este ramo.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {unidades.map((unidad) => (
                  <div 
                    key={unidad.id} 
                    // Cuando hagamos clic, pasaremos a la unidad, heredando el permiso
                    onClick={() => {
                      sessionStorage.setItem(`acceso_concedido_unidad_${unidad.id}`, 'true');
                      navigate(`/compartido/unidad/${unidad.id}`);
                    }} 
                    className="bg-white/70 hover:bg-white transition-all rounded-2xl p-5 border border-stone-200 shadow-sm group cursor-pointer flex items-center gap-4"
                  >
                    <div className="bg-[#8b7355]/10 p-3.5 rounded-xl text-[#8b7355] shadow-inner group-hover:scale-110 transition-transform">
                      <FolderOpen className="h-7 w-7" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-stone-800">{unidad.titulo}</h3>
                      <p className="text-sm text-stone-500 font-medium mt-1">Ver material de clase &rarr;</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}