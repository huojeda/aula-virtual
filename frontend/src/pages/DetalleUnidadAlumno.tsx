import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, FolderOpen, FileText, PlaySquare, ListChecks, 
  X, CheckCircle2, MonitorPlay, ExternalLink, Clock,
  BookOpen, Table // <-- Íconos nuevos agregados
} from 'lucide-react';
import fondoImg from '../assets/Fondo.png';
import { supabase } from '../lib/supabase';

export default function DetalleUnidadAlumno() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [alumnoActual, setAlumnoActual] = useState<any>(null);
  const [nombreUnidad, setNombreUnidad] = useState("Cargando...");
  const [nombreRamo, setNombreRamo] = useState("Material de Estudio");
  const [materiales, setMateriales] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);

  // Estados para el VISOR (Modo Cine)
  const [visorAbierto, setVisorAbierto] = useState(false);
  const [materialSeleccionado, setMaterialSeleccionado] = useState<any>(null);
  
  const [pruebaActiva, setPruebaActiva] = useState<any>(null);
  const [respuestasAlumno, setRespuestasAlumno] = useState<Record<number, number>>({});
  const [enviandoPrueba, setEnviandoPrueba] = useState(false);
  const [pruebaCompletada, setPruebaCompletada] = useState<any>(null);

  useEffect(() => {
    // Validar sesión del alumno
    const alumnoGuardado = localStorage.getItem('alumnoActivo');
    if (!alumnoGuardado) {
      navigate('/acceso-alumno');
      return;
    }
    const alumnoData = JSON.parse(alumnoGuardado);
    setAlumnoActual(alumnoData);

    const fetchDatosUnidad = async () => {
      try {
        // 1. Traemos los datos de la Unidad y el Ramo
        const { data: unidadData } = await supabase
          .from('unidades')
          .select('titulo, ramos(nombre)')
          .eq('id', id)
          .single();

        if (unidadData) {
          setNombreUnidad(unidadData.titulo);
          // @ts-ignore
          if (unidadData.ramos?.nombre) setNombreRamo(unidadData.ramos.nombre);
        }

        // 2. Traemos los materiales de la base de datos
        const { data: materialesData, error } = await supabase
          .from('materiales')
          .select('*')
          .eq('unidad_id', id)
          .order('creado_at', { ascending: true });

        if (error) throw error;

        // 3. Traer el Progreso real del alumno en esta unidad
        const { data: progresoData, error: errorProg } = await supabase
          .from('progreso_alumnos')
          .select('material_id')
          .eq('alumno_id', alumnoData.id);

        if (errorProg) throw errorProg;

        // Hacemos un array solo con los IDs de los materiales completados
        const idsCompletados = (progresoData || []).map(p => p.material_id);

        // 4. Cruzamos la información
        const materialesMapeados = (materialesData || []).map(m => ({
          ...m,
          completado: idsCompletados.includes(m.id) // Leemos desde la DB
        }));

        setMateriales(materialesMapeados);
      } catch (error) {
        console.error("Error cargando la unidad:", error);
      } finally {
        setCargando(false);
      }
    };

    fetchDatosUnidad();
  }, [id, navigate]);

  const getYouTubeEmbedUrl = (url: string) => {
    if (!url) return '';
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? `https://www.youtube.com/embed/${match[2]}` : url;
  };

  const abrirVisor = (material: any) => {
    if (material.categoria === 'prueba' || material.tipo?.toLowerCase().includes('prueba')) {
      abrirPrueba(material);
      return;
    }
    setMaterialSeleccionado(material);
    setVisorAbierto(true);
  };

  const abrirPrueba = async (material: any) => {
    const pruebaId = material.url?.split('/').pop()?.trim();
    if (!pruebaId) {
      alert("El enlace a esta prueba está incompleto o es inválido.");
      return;
    }

    setCargando(true);
    try {
      const { data: prueba, error } = await supabase.from('pruebas').select('*').eq('id', pruebaId).single();
      if (error) throw error;

      const { data: yaRendida } = await supabase.from('respuestas_pruebas').select('*').eq('prueba_id', pruebaId).eq('alumno_id', alumnoActual?.id).maybeSingle();

      setPruebaCompletada(yaRendida || null);
      setRespuestasAlumno({});
      setPruebaActiva(prueba);
    } catch (error: any) {
      console.error("Detalle del error al cargar prueba:", error);
      alert("Error al cargar la prueba: " + (error.message || "Revisa la consola para más detalles."));
    } finally {
      setCargando(false);
    }
  };

  const enviarPrueba = async () => {
    if (!window.confirm("¿Seguro que deseas enviar tus respuestas?")) return;
    
    setEnviandoPrueba(true);
    try {
      let puntaje = 0;
      const totalPreguntas = pruebaActiva.preguntas.length;

      pruebaActiva.preguntas.forEach((pregunta: any) => {
        const respuestaId = respuestasAlumno[pregunta.id];
        const alternativaCorrecta = pregunta.alternativas.find((a: any) => a.esCorrecta);
        if (alternativaCorrecta && respuestaId === alternativaCorrecta.id) puntaje++;
      });

      let nota = 1.0 + (6.0 * (puntaje / totalPreguntas));
      nota = Math.min(Math.max(nota, 1.0), 7.0);

      const { data, error } = await supabase.from('respuestas_pruebas').insert([{
        prueba_id: pruebaActiva.id,
        alumno_id: alumnoActual.id,
        puntaje_obtenido: puntaje,
        nota: nota
      }]).select().single();

      if (error) throw error;

      const materialPrueba = materiales.find(m => m.url?.includes(pruebaActiva.id));
      if (materialPrueba && !materialPrueba.completado) await toggleCompletado(null, materialPrueba.id, true);

      setPruebaCompletada(data);
    } catch (error) {
      alert("Error al enviar la prueba. Intenta nuevamente.");
    } finally {
      setEnviandoPrueba(false);
    }
  };

  const toggleCompletado = async (e: React.MouseEvent | null, idMaterial: number, forzarEstado?: boolean) => {
    if (e) e.stopPropagation(); 
    
    const material = materiales.find(m => m.id === idMaterial);
    if (!material) return;

    const nuevoEstado = forzarEstado !== undefined ? forzarEstado : !material.completado;

    // 1. Actualización visual rápida (Optimista)
    setMateriales(materiales.map(m => m.id === idMaterial ? { ...m, completado: nuevoEstado } : m));

    // 2. Guardar en Supabase
    try {
      if (nuevoEstado) {
        await supabase.from('progreso_alumnos').insert([{
          alumno_id: alumnoActual.id,
          material_id: idMaterial
        }]);
      } else {
        await supabase.from('progreso_alumnos')
          .delete()
          .match({ alumno_id: alumnoActual.id, material_id: idMaterial });
      }
    } catch (error) {
      console.error("Error actualizando progreso:", error);
      // Revertir si falla
      setMateriales(materiales.map(m => m.id === idMaterial ? { ...m, completado: material.completado } : m));
    }
  };

  // Función para deducir el tipo real leyendo la extensión del archivo
  const obtenerEtiquetaTipo = (archivo: any) => {
    if (archivo.categoria === 'video' || archivo.categoria === 'youtube') return 'Video (YouTube)';
    if (!archivo.url) return archivo.tipo || 'Documento';
    
    const urlLower = archivo.url.toLowerCase();
    if (urlLower.endsWith('.pdf')) return 'Documento PDF';
    if (urlLower.match(/\.(doc|docx)$/)) return 'Documento Word';
    if (urlLower.match(/\.(ppt|pptx)$/)) return 'Presentación PowerPoint';
    if (urlLower.match(/\.(xls|xlsx)$/)) return 'Planilla Excel';
    
    return archivo.tipo; 
  };

  const renderSeccion = (tituloSeccion: string, categoriaAbuscar: string, Icono: any, colorClase: string) => {
    
    const itemsFiltrados = materiales.filter(m => m.categoria === categoriaAbuscar);
    if (itemsFiltrados.length === 0) return null;

    return (
      <div className="mb-10 last:mb-0">
        <h3 className="text-lg font-bold text-stone-800 mb-4 flex items-center gap-2 border-b border-stone-400/20 pb-2">
          <Icono className={`h-5 w-5 ${colorClase}`} />
          {tituloSeccion}
        </h3>

        <div className="space-y-3">
          {itemsFiltrados.map((archivo) => {
            
            // --- MAGIA VISUAL: DETERMINAMOS ÍCONO Y COLOR DINÁMICO ---
            const etiqueta = obtenerEtiquetaTipo(archivo).toLowerCase();
            let IconoArchivo = Icono;
            let colorFondoIcono = "";

            if (etiqueta.includes('pdf')) {
              IconoArchivo = BookOpen; 
              colorFondoIcono = "bg-red-100 text-red-600";
            } else if (etiqueta.includes('word')) {
              IconoArchivo = FileText;
              colorFondoIcono = "bg-blue-100 text-blue-600";
            } else if (etiqueta.includes('powerpoint')) {
              IconoArchivo = MonitorPlay;
              colorFondoIcono = "bg-orange-100 text-orange-600";
            } else if (etiqueta.includes('excel')) {
              IconoArchivo = Table;
              colorFondoIcono = "bg-emerald-100 text-emerald-600";
            } else {
              colorFondoIcono = 
                categoriaAbuscar === 'video' || categoriaAbuscar === 'youtube' ? 'bg-red-100 text-red-600' :
                categoriaAbuscar === 'presentacion' ? 'bg-orange-100 text-orange-600' :
                categoriaAbuscar === 'prueba' ? 'bg-emerald-100 text-emerald-600' :
                'bg-blue-100 text-blue-600';
            }
            // ---------------------------------------------------------

            return (
              <div 
                key={archivo.id} 
                onClick={() => abrirVisor(archivo)}
                className={`bg-white/70 hover:bg-white transition-all rounded-2xl p-4 flex items-center justify-between border shadow-sm group cursor-pointer hover:-translate-y-0.5 ${archivo.completado ? 'border-emerald-400/50' : 'border-white/40'}`}
              >
                <div className="flex items-center gap-4">
                  
                  {/* Aquí aplicamos el color y el ícono personalizado */}
                  <div className={`p-3 rounded-xl shadow-sm ${colorFondoIcono}`}>
                    <IconoArchivo className="h-6 w-6" />
                  </div>
                  
                  <div>
                    <h3 className={`font-bold transition-colors ${archivo.completado ? 'text-stone-500 line-through decoration-stone-300' : 'text-stone-800 group-hover:text-[#8b7355]'}`}>
                      {archivo.titulo}
                    </h3>
                    <p className="text-xs text-stone-500 font-medium mt-0.5 uppercase">
                      {obtenerEtiquetaTipo(archivo)}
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
            );
          })}
        </div>
      </div>
    );
  };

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
              <p className="text-center py-10 text-stone-600 animate-pulse font-medium">Cargando material...</p>
            ) : materiales.length === 0 ? (
              <div className="text-center py-12">
                 <FileText className="h-12 w-12 text-stone-400 mx-auto mb-4" />
                 <p className="text-stone-600 font-medium text-lg">El profesor aún no ha subido materiales a esta unidad.</p>
               </div>
            ) : (
              <>
                {renderSeccion("Presentaciones de la Unidad", "presentacion", MonitorPlay, "text-orange-600")}
                {renderSeccion("Guías y Material de Lectura", "guia", FileText, "text-blue-600")}
                {renderSeccion("Documentos", "pdf", FileText, "text-blue-600")}
                {renderSeccion("Cápsulas de Video", "video", PlaySquare, "text-red-600")}
                {renderSeccion("Videos Extras", "youtube", PlaySquare, "text-red-600")}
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
                  href={materialSeleccionado.url} 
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
                  src={getYouTubeEmbedUrl(materialSeleccionado.url)}
                  title="YouTube video player"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full"
                ></iframe>
              ) : (
                <iframe
                  src={
                    materialSeleccionado.url.toLowerCase().match(/\.(doc|docx|ppt|pptx|xls|xlsx)$/)
                      ? `https://docs.google.com/gview?url=${encodeURIComponent(materialSeleccionado.url)}&embedded=true`
                      : `${materialSeleccionado.url}#toolbar=0`
                  }
                  title={`Visor de ${materialSeleccionado.titulo}`}
                  className="absolute inset-0 w-full h-full border-none"
                ></iframe>
              )}
            </div>

          </div>
        </div>
      )}

      {/* VISOR DE PRUEBA */}
      {pruebaActiva && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 md:p-8 animate-in fade-in duration-300 overflow-y-auto">
          <div className="w-full max-w-4xl bg-[#fcf9f2] rounded-2xl flex flex-col shadow-2xl relative my-auto max-h-full">
            
            <div className="bg-[#8b7355] text-white px-6 py-4 flex justify-between items-center shrink-0 rounded-t-2xl">
              <h3 className="font-bold text-lg flex items-center gap-3"><ListChecks className="h-5 w-5" />{pruebaActiva.titulo}</h3>
              <button onClick={() => setPruebaActiva(null)} className="bg-white/20 hover:bg-white/30 text-white p-1.5 rounded-lg transition-colors"><X className="h-6 w-6" /></button>
            </div>

            <div className="p-6 md:p-10 flex-1 overflow-y-auto">
              {pruebaCompletada ? (
                <div className="text-center py-12">
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-100 rounded-full mb-6">
                    <CheckCircle2 className="h-10 w-10 text-emerald-500" />
                  </div>
                  <h2 className="text-2xl font-bold text-stone-800 mb-2">¡Prueba Completada!</h2>
                  <p className="text-stone-600 mb-8">Tus respuestas han sido registradas exitosamente.</p>
                  
                  <div className="flex justify-center gap-6 mb-8">
                    <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm w-40">
                      <p className="text-xs font-bold text-stone-400 uppercase mb-1">Nota Final</p>
                      <p className="text-4xl font-bold text-[#8b7355]">{pruebaCompletada.nota?.toFixed(1)}</p>
                    </div>
                    <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm w-40">
                      <p className="text-xs font-bold text-stone-400 uppercase mb-1">Puntaje</p>
                      <p className="text-4xl font-bold text-stone-700">{pruebaCompletada.puntaje_obtenido}</p>
                    </div>
                  </div>
                  
                  <button onClick={() => setPruebaActiva(null)} className="bg-stone-200 hover:bg-stone-300 text-stone-700 font-bold py-3 px-8 rounded-xl transition-colors">Volver a la unidad</button>
                </div>
              ) : (
                <div className="space-y-10">
                  <div className="bg-orange-50 border border-orange-200 text-orange-800 p-4 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Clock className="h-6 w-6 text-orange-500" />
                      <div>
                        <p className="font-bold">Tiempo asignado: {pruebaActiva.tiempo_minutos} minutos</p>
                        <p className="text-sm opacity-80">Asegúrate de responder todo antes de enviar.</p>
                      </div>
                    </div>
                  </div>

                  {pruebaActiva.preguntas?.map((pregunta: any, i: number) => (
                    <div key={pregunta.id} className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm">
                      <h4 className="font-bold text-lg text-stone-800 mb-6 flex items-start gap-3">
                        <span className="bg-stone-100 text-stone-500 px-3 py-1 rounded-lg text-sm shrink-0 mt-0.5">{i + 1}</span>
                        {pregunta.enunciado}
                      </h4>
                      <div className="space-y-3 pl-12">
                        {pregunta.alternativas.map((alt: any) => (
                          <label key={alt.id} className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${respuestasAlumno[pregunta.id] === alt.id ? 'border-[#8b7355] bg-[#8b7355]/5 shadow-sm' : 'border-stone-200 hover:bg-stone-50'}`}>
                            <input type="radio" name={`pregunta_${pregunta.id}`} value={alt.id} checked={respuestasAlumno[pregunta.id] === alt.id} onChange={() => setRespuestasAlumno({...respuestasAlumno, [pregunta.id]: alt.id})} className="w-5 h-5 accent-[#8b7355]" />
                            <span className="text-stone-700 font-medium">{alt.texto}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}

                  <div className="pt-6 border-t border-stone-200 flex justify-end">
                    <button onClick={enviarPrueba} disabled={enviandoPrueba || Object.keys(respuestasAlumno).length < pruebaActiva.preguntas?.length} className="bg-[#8b7355] hover:bg-[#766248] text-white font-bold py-3.5 px-8 rounded-xl transition-all shadow-md disabled:opacity-50 flex items-center gap-2">{enviandoPrueba ? 'Enviando...' : 'Enviar Respuestas'}</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}