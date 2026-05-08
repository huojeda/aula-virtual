import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, FolderOpen, FileText, PlaySquare, ListChecks, 
  X, CheckCircle2, MonitorPlay, ExternalLink, Lock 
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import fondoImg from '../assets/Fondo.png';

export default function UnidadCompartida() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [nombreUnidad, setNombreUnidad] = useState('Cargando...');
  const [nombreRamo, setNombreRamo] = useState('Cargando...');
  const [materiales, setMateriales] = useState<any[]>([]);
  
  const [cargando, setCargando] = useState(true);
  const [accesoDenegado, setAccesoDenegado] = useState(false);

  // Estados para el VISOR (Modo Cine)
  const [visorAbierto, setVisorAbierto] = useState(false);
  const [materialSeleccionado, setMaterialSeleccionado] = useState<any>(null);

  useEffect(() => {
    // 1. Verificamos la seguridad (El pase temporal del PIN)
    const tieneAcceso = sessionStorage.getItem(`acceso_concedido_unidad_${id}`);
    
    if (!tieneAcceso) {
      setAccesoDenegado(true);
      setCargando(false);
      return;
    }

    // 2. Si tiene pase, cargamos los datos reales
    const fetchDatos = async () => {
      try {
        // Traemos la unidad y el nombre del ramo al que pertenece
        const { data: unidadData } = await supabase
          .from('unidades')
          .select('titulo, ramos(nombre)')
          .eq('id', id)
          .single();

        if (unidadData) {
          setNombreUnidad(unidadData.titulo);
          // @ts-ignore
          setNombreRamo(unidadData.ramos?.nombre || "Material de Estudio");
        }

        // Traemos los materiales
        const { data: materialesData, error } = await supabase
          .from('materiales')
          .select('*')
          .eq('unidad_id', id)
          .order('creado_at', { ascending: true });

        if (error) throw error;

        // Le agregamos la propiedad 'completado: false' a lo que viene de la BD
        const materialesConEstado = (materialesData || []).map(m => ({
          ...m,
          completado: false
        }));

        setMateriales(materialesConEstado);

      } catch (error) {
        console.error("Error cargando la unidad:", error);
      } finally {
        setCargando(false);
      }
    };

    fetchDatos();
  }, [id]);

  // Función mágica para convertir links de YouTube
  const getYouTubeEmbedUrl = (url: string) => {
    if (!url) return '';
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? `https://www.youtube.com/embed/${match[2]}` : url;
  };

  const abrirVisor = (material: any) => {
    if (material.categoria === 'prueba' || material.tipo?.toLowerCase().includes('prueba')) {
      alert("Aquí se abrirá la pantalla para rendir la prueba. ¡Lo haremos pronto!");
      return;
    }
    setMaterialSeleccionado(material);
    setVisorAbierto(true);
  };

  const toggleCompletado = (e: React.MouseEvent, idMaterial: number) => {
    e.stopPropagation(); 
    setMateriales(materiales.map(m => m.id === idMaterial ? { ...m, completado: !m.completado } : m));
  };

  const renderSeccion = (tituloSeccion: string, categoriaAbuscar: string, Icono: any, colorClase: string) => {
    // Busca coincidencias tanto en 'categoria' como en 'tipo' (para asegurar compatibilidad)
    const itemsFiltrados = materiales.filter(m => 
      m.categoria === categoriaAbuscar || 
      m.tipo?.toLowerCase().includes(categoriaAbuscar)
    );
    
    if (itemsFiltrados.length === 0) return null;

    return (
      <div className="mb-10 last:mb-0">
        <h3 className="text-lg font-bold text-stone-800 mb-4 flex items-center gap-2 border-b border-stone-400/20 pb-2">
          <Icono className={`h-5 w-5 ${colorClase}`} />
          {tituloSeccion}
        </h3>

        <div className="space-y-3">
          {itemsFiltrados.map((archivo) => (
            <div 
              key={archivo.id} 
              onClick={() => abrirVisor(archivo)}
              className={`bg-white/70 hover:bg-white transition-all rounded-2xl p-4 flex items-center justify-between border shadow-sm group cursor-pointer hover:-translate-y-0.5 ${archivo.completado ? 'border-emerald-400/50' : 'border-white/40'}`}
            >
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-xl shadow-sm ${
                  categoriaAbuscar === 'video' || categoriaAbuscar === 'youtube' ? 'bg-red-100 text-red-600' :
                  categoriaAbuscar === 'presentacion' ? 'bg-orange-100 text-orange-600' :
                  categoriaAbuscar === 'prueba' ? 'bg-emerald-100 text-emerald-600' :
                  'bg-blue-100 text-blue-600'
                }`}>
                  <Icono className="h-6 w-6" />
                </div>
                <div>
                  <h3 className={`font-bold transition-colors ${archivo.completado ? 'text-stone-500 line-through decoration-stone-300' : 'text-stone-800 group-hover:text-[#8b7355]'}`}>
                    {archivo.titulo}
                  </h3>
                  <p className="text-xs text-stone-500 font-medium mt-0.5 uppercase">
                    {archivo.tipo || 'Documento'}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <button 
                  onClick={(e) => toggleCompletado(e, archivo.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    archivo.completado 
                      ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' 
                      : 'bg-stone-100 text-stone-500 hover:bg-stone-200'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {archivo.completado ? 'Completado' : 'Marcar como visto'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // PANTALLA DE SEGURIDAD (Si no ingresaron el PIN)
  if (accesoDenegado) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center p-4 bg-stone-100">
        <Lock className="h-16 w-16 text-stone-400 mb-4" />
        <h2 className="text-2xl font-bold text-stone-800">Acceso Restringido a Unidad</h2>
        <p className="text-stone-500 mt-2">No tienes permiso para ver esta clase o tu sesión expiró.</p>
        <Link className="mt-6 bg-[#8b7355] text-white px-6 py-2 rounded-xl font-bold" to="/ingresar-pin">Volver a ingresar PIN</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col font-sans text-stone-800 relative overflow-hidden" style={{ backgroundImage: `url(${fondoImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="absolute inset-0 bg-stone-900/85 z-0"></div>

      <div className="z-10 w-full h-screen flex flex-col overflow-y-auto">
        <header className="bg-white/5 backdrop-blur-sm border-b border-white/10 px-8 py-5 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="bg-white/10 p-2 rounded-xl text-white hover:bg-white/20 transition-colors">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-[#fcf9f2] flex items-center gap-3">
                <FolderOpen className="h-6 w-6 text-[#8b7355]" />
                {nombreUnidad}
              </h1>
              <p className="text-sm text-stone-400 mt-1">{nombreRamo}</p>
            </div>
          </div>
        </header>

        <div className="p-8 max-w-4xl mx-auto w-full">
          <div className="bg-[#e8dccb]/90 backdrop-blur-md rounded-3xl shadow-xl border border-[#e8dcc4] p-8">
            
            {cargando ? (
               <p className="text-center py-10 text-stone-600 animate-pulse font-medium">Cargando la clase...</p>
            ) : materiales.length === 0 ? (
               <div className="text-center py-12">
                 <FileText className="h-12 w-12 text-stone-400 mx-auto mb-4" />
                 <p className="text-stone-600 font-medium text-lg">El profesor aún no ha subido materiales a esta unidad.</p>
               </div>
            ) : (
              <>
                {renderSeccion("Presentaciones de la Unidad", "presentacion", MonitorPlay, "text-orange-600")}
                {renderSeccion("Guías y Material de Lectura", "guia", FileText, "text-blue-600")}
                {renderSeccion("Documentos PDF", "pdf", FileText, "text-blue-600")}
                {renderSeccion("Cápsulas de Video", "video", PlaySquare, "text-red-600")}
                {renderSeccion("Videos de Apoyo", "youtube", PlaySquare, "text-red-600")}
                {renderSeccion("Evaluaciones", "prueba", ListChecks, "text-emerald-600")}
              </>
            )}

          </div>
        </div>
      </div>

      {/* VISOR MODO CINE (MODAL GIGANTE) */}
      {visorAbierto && materialSeleccionado && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 md:p-8 animate-in fade-in duration-300">
          
          <div className="w-full h-full max-w-6xl bg-[#fcf9f2] rounded-2xl overflow-hidden flex flex-col shadow-2xl relative">
            
            <div className="bg-stone-900 text-white px-6 py-4 flex justify-between items-center shrink-0">
              <h3 className="font-bold text-lg flex items-center gap-3 truncate">
                {(materialSeleccionado.categoria === 'video' || materialSeleccionado.tipo?.toLowerCase() === 'youtube') 
                  ? <PlaySquare className="h-5 w-5 text-red-500" /> 
                  : <FileText className="h-5 w-5 text-blue-500" />
                }
                {materialSeleccionado.titulo}
              </h3>
              <div className="flex items-center gap-4">
                <a 
                  href={materialSeleccionado.url || materialSeleccionado.url_archivo}
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-stone-300 hover:text-white flex items-center gap-2 text-sm font-medium transition-colors bg-white/10 px-3 py-1.5 rounded-lg"
                  title="Abrir en pestaña nueva si hay problemas"
                >
                  <ExternalLink className="h-4 w-4" /> Abrir Externo
                </a>
                <button 
                  onClick={() => setVisorAbierto(false)} 
                  className="bg-red-500 hover:bg-red-600 text-white p-1.5 rounded-lg transition-colors"
                  title="Cerrar visor"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>

            <div className="flex-1 w-full bg-stone-100 relative">
              {(materialSeleccionado.categoria === 'video' || materialSeleccionado.tipo?.toLowerCase() === 'youtube') ? (
                <iframe
                  src={getYouTubeEmbedUrl(materialSeleccionado.url || materialSeleccionado.url_archivo)}
                  title="YouTube video player"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full"
                ></iframe>
              ) : (
                <iframe
                  src={`${materialSeleccionado.url || materialSeleccionado.url_archivo}#toolbar=0`}
                  title="Visor de PDF"
                  className="absolute inset-0 w-full h-full border-none"
                ></iframe>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}