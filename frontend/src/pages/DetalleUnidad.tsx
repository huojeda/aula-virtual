import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, FolderOpen, FileText, Plus, Link as LinkIcon, 
  MoreVertical, FileDown, X, Lock, Copy, 
  Pencil, Trash2, PlaySquare, MonitorPlay, ListChecks, UploadCloud,
  BookOpen, Table // <-- Íconos nuevos agregados aquí
} from 'lucide-react';
import fondoImg from '../assets/Fondo.png';
import { supabase } from '../lib/supabase';

// FUNCIÓN PARA LIMPIAR NOMBRES DE ARCHIVOS ANTES DE SUBIR
const sanitizarNombreArchivo = (nombreOriginal: string) => {
  const ultimoPunto = nombreOriginal.lastIndexOf('.');
  if (ultimoPunto === -1) return nombreOriginal; // Por si suben un archivo sin extensión
  
  const nombreSinExtension = nombreOriginal.substring(0, ultimoPunto);
  const extension = nombreOriginal.substring(ultimoPunto); 

  let nombreLimpio = nombreSinExtension
    .normalize("NFD")                   
    .replace(/[\u0300-\u036f]/g, "")    
    .replace(/\s+/g, '_')               
    .replace(/[^a-zA-Z0-9_-]/g, '')     
    .toLowerCase();                     

  return `${nombreLimpio}${extension}`;
};

// FUNCIÓN PARA DEDUCIR EL TIPO REAL DE ARCHIVO VISUALMENTE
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

export default function DetalleUnidad() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [nombreUnidad, setNombreUnidad] = useState('Cargando...');
  const [pinUnidad, setPinUnidad] = useState('...');
  const [materiales, setMateriales] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [subiendo, setSubiendo] = useState(false);

  const dominioActual = window.location.host;
  const linkUnidadVisible = `${dominioActual}/ingresar-pin`;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [nuevoTitulo, setNuevoTitulo] = useState('');
  const [nuevaCategoria, setNuevaCategoria] = useState('guia'); 
  const [nuevoEnlaceVideo, setNuevoEnlaceVideo] = useState('');
  
  const [archivoFisico, setArchivoFisico] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [arrastrando, setArrastrando] = useState(false);
  const [menuArchivoAbierto, setMenuArchivoAbierto] = useState<number | null>(null);

  const fetchDatosUnidad = async () => {
    setCargando(true);
    try {
      const { data: unidadData } = await supabase.from('unidades').select('titulo, pin').eq('id', id).single();
      if (unidadData) {
        setNombreUnidad(unidadData.titulo);
        setPinUnidad(unidadData.pin);
      }

      const { data: materialesData, error } = await supabase
        .from('materiales')
        .select('*')
        .eq('unidad_id', id)
        .order('creado_at', { ascending: true });

      if (error) throw error;
      setMateriales(materialesData || []);
    } catch (error) {
      console.error("Error cargando unidad:", error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    fetchDatosUnidad();
  }, [id]);

  // FUNCIÓN PARA COPIAR AL PORTAPAPELES
  const copiarLink = async () => {
    try {
      const urlAcceso = `${window.location.origin}/ingresar-pin`;
      const textoACopiar = `¡Hola! Ingresa a "${nombreUnidad}" aquí: ${urlAcceso}\nTu PIN de acceso es: ${pinUnidad}`;
      
      await navigator.clipboard.writeText(textoACopiar);
      alert(`¡Link y PIN copiados al portapapeles!`);
    } catch (err) {
      console.error('Error al copiar:', err);
    }
  };

  const handleAgregarMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubiendo(true);
    
    // --- LÓGICA MEJORADA DE TIPOS DE ARCHIVO ---
    let tipoMaterial = 'Documento';
    if (nuevaCategoria === 'video') {
      tipoMaterial = 'YouTube';
    } else if (archivoFisico) {
      const extension = archivoFisico.name.split('.').pop()?.toLowerCase();
      if (extension === 'pdf') tipoMaterial = 'PDF';
      else if (extension === 'doc' || extension === 'docx') tipoMaterial = 'Word';
      else if (extension === 'ppt' || extension === 'pptx') tipoMaterial = 'PowerPoint';
      else if (extension === 'xls' || extension === 'xlsx') tipoMaterial = 'Excel';
      else tipoMaterial = extension ? extension.toUpperCase() : 'Archivo';
    }

    let urlFinal = nuevaCategoria === 'video' ? nuevoEnlaceVideo : '';

    try {
      if (nuevaCategoria !== 'video') {
        if (!archivoFisico) {
          alert("Por favor, selecciona o arrastra un archivo.");
          setSubiendo(false);
          return;
        }

        // --- SANITIZACIÓN APLICADA ---
        const nombreLimpio = sanitizarNombreArchivo(archivoFisico.name);
        const nombreUnico = `${Date.now()}_${nombreLimpio}`;
        const rutaArchivo = `${id}/${nombreUnico}`;
        
        // 1. Subir a Storage
        const { error: uploadError } = await supabase.storage
          .from('materiales')
          .upload(rutaArchivo, archivoFisico);

        if (uploadError) throw uploadError;

        // 2. Obtener Link
        const { data: publicUrlData } = supabase.storage.from('materiales').getPublicUrl(rutaArchivo);
        urlFinal = publicUrlData.publicUrl;
      }

      // 3. Guardar en Base de Datos
      const { data, error } = await supabase.from('materiales').insert([
        {
          unidad_id: id,
          titulo: nuevoTitulo,
          tipo: tipoMaterial,
          categoria: nuevaCategoria,
          url: urlFinal
        }
      ]).select();

      if (error) throw error;

      setMateriales([...materiales, data[0]]);
      setIsModalOpen(false);
      setNuevoTitulo('');
      setNuevoEnlaceVideo('');
      setNuevaCategoria('guia');
      setArchivoFisico(null);
    } catch (error: any) {
      alert("Error al subir el material: " + (error.message || "Revisa la base de datos"));
    } finally {
      setSubiendo(false);
    }
  };

  const handleEliminarArchivo = async (materialId: any) => {
    if (!window.confirm("¿Estás seguro de eliminar este material?")) return;
    try {
      const { error } = await supabase.from('materiales').delete().eq('id', materialId);
      if (error) throw error;
      setMateriales(materiales.filter(m => m.id !== materialId));
      setMenuArchivoAbierto(null);
    } catch (error) {
      alert("Error al eliminar material");
    }
  };

  const handleEditarArchivo = async (materialId: any, tituloActual: string) => {
    const nuevoNombre = window.prompt("Ingresa el nuevo nombre:", tituloActual);
    if (!nuevoNombre || nuevoNombre.trim() === "" || nuevoNombre === tituloActual) {
      setMenuArchivoAbierto(null);
      return;
    }
    try {
      const { error } = await supabase.from('materiales').update({ titulo: nuevoNombre }).eq('id', materialId);
      if (error) throw error;
      setMateriales(materiales.map(m => m.id === materialId ? { ...m, titulo: nuevoNombre } : m));
    } catch (error) {
      alert("Error al editar");
    }
    setMenuArchivoAbierto(null);
  };

  const formatearFecha = (fechaDb: string) => {
    return new Date(fechaDb).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }).replace('.', '');
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setArrastrando(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setArrastrando(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setArrastrando(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setArchivoFisico(e.dataTransfer.files[0]);
    }
  };

  const renderSeccion = (tituloSeccion: string, categoriaAbuscar: string, Icono: any, colorClase: string) => {
    const itemsFiltrados = materiales.filter(m => m.categoria === categoriaAbuscar);
    if (itemsFiltrados.length === 0) return null;

    return (
      <div className="mb-10 last:mb-0 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <h3 className="text-lg font-bold text-stone-800 mb-4 flex items-center gap-2 border-b border-stone-400/20 pb-2">
          <Icono className={`h-5 w-5 ${colorClase}`} />
          {tituloSeccion}
          <span className="ml-auto text-xs font-bold text-stone-400 bg-white/50 px-2 py-1 rounded-md">
            {itemsFiltrados.length}
          </span>
        </h3>

        <div className="space-y-3">
          {itemsFiltrados.map((archivo) => {
            
            // --- MAGIA VISUAL: DETERMINAMOS ÍCONO Y COLOR DINÁMICO ---
            const etiqueta = obtenerEtiquetaTipo(archivo).toLowerCase();
            let IconoArchivo = Icono;
            let colorFondoIcono = "";

            if (etiqueta.includes('pdf')) {
              IconoArchivo = BookOpen; // Ícono distinto para PDF
              colorFondoIcono = "bg-red-100 text-red-600"; // PDF siempre en Rojo
            } else if (etiqueta.includes('word')) {
              IconoArchivo = FileText;
              colorFondoIcono = "bg-blue-100 text-blue-600"; // Word en Azul
            } else if (etiqueta.includes('powerpoint')) {
              IconoArchivo = MonitorPlay;
              colorFondoIcono = "bg-orange-100 text-orange-600"; // PPT en Naranjo
            } else if (etiqueta.includes('excel')) {
              IconoArchivo = Table;
              colorFondoIcono = "bg-emerald-100 text-emerald-600"; // Excel en Verde
            } else {
              // Si es video, prueba, o no detectado, usa los colores originales por defecto
              colorFondoIcono = 
                categoriaAbuscar === 'video' ? 'bg-red-100 text-red-600' :
                categoriaAbuscar === 'presentacion' ? 'bg-orange-100 text-orange-600' :
                categoriaAbuscar === 'prueba' ? 'bg-emerald-100 text-emerald-600' :
                'bg-stone-100 text-stone-600';
            }
            // ---------------------------------------------------------

            return (
              <div key={archivo.id} className="bg-white/60 hover:bg-white/90 transition-colors rounded-2xl p-4 flex items-center justify-between border border-white/40 shadow-sm group">
                <div className="flex items-center gap-4">
                  
                  {/* Aquí aplicamos el color y el ícono personalizado */}
                  <div className={`p-3 rounded-xl shadow-sm ${colorFondoIcono}`}>
                    <IconoArchivo className="h-6 w-6" />
                  </div>

                  <div>
                    <h3 className="font-bold text-stone-800">{archivo.titulo}</h3>
                    <p className="text-xs text-stone-500 font-medium mt-0.5">
                      {categoriaAbuscar === 'video' 
                        ? 'Enlace Externo' 
                        : `Subido el ${formatearFecha(archivo.creado_at)}`} • <span className="uppercase">{obtenerEtiquetaTipo(archivo)}</span>
                    </p>
                  </div>
                </div>
                
                <div className="flex gap-2 relative">
                  {categoriaAbuscar === 'prueba' ? (
                    <button 
                      onClick={() => navigate(`/resultados-prueba/${archivo.url?.split('/').pop() || archivo.id}`)}
                      className="p-2.5 text-emerald-600 hover:text-emerald-700 bg-emerald-100 hover:bg-emerald-200 rounded-xl transition-colors inline-flex" 
                      title="Ver Resultados"
                    >
                      <ListChecks className="h-5 w-5" />
                    </button>
                  ) : (
                    <a 
                      href={archivo.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="p-2.5 text-stone-400 hover:text-[#8b7355] hover:bg-[#8b7355]/10 rounded-xl transition-colors inline-flex" 
                      title={categoriaAbuscar === 'video' ? "Ver Video" : "Descargar Archivo"}
                    >
                      {categoriaAbuscar === 'video' ? <LinkIcon className="h-5 w-5" /> : <FileDown className="h-5 w-5" />}
                    </a>
                  )}
                  
                  <button onClick={() => setMenuArchivoAbierto(menuArchivoAbierto === archivo.id ? null : archivo.id)} className="p-2.5 text-stone-400 hover:text-stone-800 hover:bg-stone-200 rounded-xl transition-colors">
                    <MoreVertical className="h-5 w-5" />
                  </button>

                  {menuArchivoAbierto === archivo.id && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setMenuArchivoAbierto(null)}></div>
                      <div className="absolute top-12 right-0 w-44 bg-white rounded-2xl shadow-xl border border-stone-200 py-2 z-50 overflow-hidden">
                        <button onClick={() => handleEditarArchivo(archivo.id, archivo.titulo)} className="w-full text-left px-4 py-2.5 text-sm font-bold text-stone-700 hover:bg-stone-100 flex items-center gap-2">
                          <Pencil className="h-4 w-4" /> Editar
                        </button>
                        <div className="h-px bg-stone-200 my-1"></div>
                        <button onClick={() => handleEliminarArchivo(archivo.id)} className="w-full text-left px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 flex items-center gap-2">
                          <Trash2 className="h-4 w-4" /> Eliminar
                        </button>
                      </div>
                    </>
                  )}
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
              <p className="text-sm text-stone-400 mt-1">Gestión de Materiales</p>
            </div>
          </div>
          
          <div className="flex gap-3">
            <button onClick={() => navigate(`/unidad/${id}/crear-prueba`)} className="bg-stone-800 border border-stone-600 hover:bg-stone-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-sm">
              <ListChecks className="h-5 w-5" /> Crear Prueba
            </button>
            <button onClick={() => setIsModalOpen(true)} className="bg-[#8b7355] hover:bg-[#766248] text-white px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-md">
              <Plus className="h-5 w-5" /> Agregar Material
            </button>
          </div>
        </header>

        <div className="p-8 max-w-5xl mx-auto w-full">
          <div className="bg-[#e8dccb]/90 backdrop-blur-md border border-[#8b7355]/30 rounded-3xl p-6 mb-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-lg">
            <div>
              <h3 className="text-[#8b7355] font-bold text-sm uppercase tracking-wider mb-1 flex items-center gap-2">
                <LinkIcon className="h-4 w-4" /> Link Directo a esta Unidad
              </h3>
              <p className="text-stone-700 text-sm font-medium">Comparte esto si solo quieres dar acceso a estos archivos específicos.</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <div className="bg-white/80 px-4 py-2.5 rounded-xl border border-[#e8dcc4] flex items-center justify-between gap-4 shadow-sm flex-1 md:flex-none">
                <span className="font-mono text-sm text-stone-600 truncate max-w-[200px]">{linkUnidadVisible}</span>
                <button onClick={copiarLink} className="text-stone-400 hover:text-[#8b7355] transition-colors" title="Copiar Link y PIN">
                  <Copy className="h-4 w-4" />
                </button>
              </div>
              <div className="bg-white/80 px-4 py-2.5 rounded-xl border border-[#e8dcc4] flex items-center justify-between gap-4 shadow-sm flex-1 md:flex-none">
                <div className="flex items-center gap-2"><Lock className="h-4 w-4 text-stone-400" /><span className="text-xs font-bold text-stone-500 uppercase">PIN:</span></div>
                <span className="font-mono font-bold text-lg text-[#8b7355] tracking-widest">{pinUnidad}</span>
              </div>
            </div>
          </div>

          <div className="bg-[#e8dccb]/80 backdrop-blur-md rounded-3xl shadow-xl border border-[#e8dcc4] p-8">
            {cargando ? (
              <p className="text-center py-10 text-stone-600 font-medium animate-pulse">Cargando material...</p>
            ) : (
              <>
                {renderSeccion("Presentaciones de la Unidad", "presentacion", MonitorPlay, "text-orange-600")}
                {renderSeccion("Guías y Documentos", "guia", FileText, "text-blue-600")}
                {renderSeccion("Cápsulas de Video", "video", PlaySquare, "text-red-600")}
                {renderSeccion("Pruebas y Controles", "prueba", ListChecks, "text-emerald-600")}

                {materiales.length === 0 && (
                  <div className="text-center py-12">
                    <div className="bg-white/40 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                      <FolderOpen className="h-8 w-8 text-stone-400" />
                    </div>
                    <p className="text-stone-600 font-medium">Aún no hay material en esta unidad.</p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#fcf9f2] rounded-3xl p-8 max-w-md w-full shadow-2xl border border-[#e8dcc4] relative animate-in fade-in zoom-in-95 duration-200">
            <button onClick={() => { setIsModalOpen(false); setArchivoFisico(null); }} className="absolute top-6 right-6 text-stone-400 hover:text-stone-700 transition-colors" disabled={subiendo}>
              <X className="h-6 w-6" />
            </button>
            <h2 className="text-2xl font-bold text-stone-800 mb-6 flex items-center gap-2">
              <UploadCloud className="h-6 w-6 text-[#8b7355]" /> Agregar Material
            </h2>

            <form onSubmit={handleAgregarMaterial} className="space-y-5">
              
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-2">¿Qué tipo de material vas a subir?</label>
                <div className="grid grid-cols-3 gap-3">
                  <button type="button" disabled={subiendo} onClick={() => setNuevaCategoria('guia')} className={`py-2 px-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${nuevaCategoria === 'guia' ? 'bg-blue-50 border-blue-400 text-blue-700 shadow-sm' : 'bg-white border-stone-200 text-stone-500 hover:bg-stone-50'}`}>
                    <FileText className="h-5 w-5" /> <span className="text-xs font-bold">Guía/Doc</span>
                  </button>
                  <button type="button" disabled={subiendo} onClick={() => setNuevaCategoria('presentacion')} className={`py-2 px-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${nuevaCategoria === 'presentacion' ? 'bg-orange-50 border-orange-400 text-orange-700 shadow-sm' : 'bg-white border-stone-200 text-stone-500 hover:bg-stone-50'}`}>
                    <MonitorPlay className="h-5 w-5" /> <span className="text-xs font-bold">PPT</span>
                  </button>
                  <button type="button" disabled={subiendo} onClick={() => setNuevaCategoria('video')} className={`py-2 px-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${nuevaCategoria === 'video' ? 'bg-red-50 border-red-400 text-red-700 shadow-sm' : 'bg-white border-stone-200 text-stone-500 hover:bg-stone-50'}`}>
                    <PlaySquare className="h-5 w-5" /> <span className="text-xs font-bold">Video</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-stone-700 mb-2">Título del Material</label>
                <input type="text" required disabled={subiendo} value={nuevoTitulo} onChange={(e) => setNuevoTitulo(e.target.value)} placeholder="Ej: Ecuaciones de 1° Grado" className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-white text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#8b7355] transition-all"/>
              </div>

              {nuevaCategoria === 'video' ? (
                <div className="animate-in fade-in slide-in-from-top-2">
                  <label className="block text-sm font-bold text-stone-700 mb-2">Enlace de YouTube</label>
                  <div className="relative">
                    <PlaySquare className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
                    <input type="url" required disabled={subiendo} value={nuevoEnlaceVideo} onChange={(e) => setNuevoEnlaceVideo(e.target.value)} placeholder="https://youtube.com/..." className="w-full pl-10 pr-4 py-3 rounded-xl border border-stone-300 bg-white text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#8b7355] transition-all"/>
                  </div>
                </div>
              ) : (
                <div className="animate-in fade-in slide-in-from-top-2">
                  <label className="block text-sm font-bold text-stone-700 mb-2">Archivo ({nuevaCategoria === 'guia' ? 'PDF/Word' : 'PDF/PPT'})</label>
                  
                  <input 
                    type="file" 
                    className="hidden" 
                    ref={fileInputRef} 
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) setArchivoFisico(e.target.files[0]);
                    }}
                  />
                  
                  <div 
                    onClick={() => !subiendo && fileInputRef.current?.click()}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`w-full border-2 border-dashed ${archivoFisico ? 'border-[#8b7355] bg-[#8b7355]/10' : arrastrando ? 'border-[#8b7355] bg-[#8b7355]/20 scale-[1.02]' : 'border-stone-300 bg-stone-50 hover:bg-stone-100'} rounded-xl p-5 text-center transition-all cursor-pointer group`}
                  >
                    <UploadCloud className={`h-8 w-8 mx-auto mb-2 transition-colors ${archivoFisico || arrastrando ? 'text-[#8b7355]' : 'text-stone-400 group-hover:text-[#8b7355]'}`} />
                    <p className="text-sm font-bold text-stone-700 pointer-events-none">
                      {archivoFisico ? archivoFisico.name : 'Haz clic o arrastra tu archivo aquí'}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex gap-4 pt-2 border-t border-stone-200 mt-4">
                <button type="button" onClick={() => { setIsModalOpen(false); setArchivoFisico(null); }} disabled={subiendo} className="flex-1 px-4 py-3 rounded-xl font-bold text-stone-600 bg-stone-200 hover:bg-stone-300 transition-colors disabled:opacity-50">Cancelar</button>
                <button type="submit" disabled={subiendo} className="flex-1 px-4 py-3 rounded-xl font-bold text-white bg-[#8b7355] hover:bg-[#766248] shadow-md transition-colors disabled:opacity-70 flex items-center justify-center gap-2">
                  {subiendo ? (
                    <><UploadCloud className="h-4 w-4 animate-bounce" /> Subiendo...</>
                  ) : (
                    'Agregar Material'
                  )}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </div>
  );
}