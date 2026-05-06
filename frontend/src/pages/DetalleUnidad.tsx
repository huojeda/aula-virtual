import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, FolderOpen, FileText, Plus, Link as LinkIcon, 
  MoreVertical, FileDown, X, Lock, Copy, 
  Pencil, Trash2, PlaySquare, MonitorPlay, ListChecks, UploadCloud
} from 'lucide-react';
import fondoImg from '../assets/Fondo.png';

export default function DetalleUnidad() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const nombreUnidad = "Unidad 1: Álgebra Básica";
  const pinUnidad = "5589";
  const linkUnidad = "aulavirtual.cl/u/alg-1";

  // 1. AHORA CADA MATERIAL TIENE UNA CATEGORÍA
  const [materiales, setMateriales] = useState([
    { id: 1, titulo: 'Presentación: Introducción al Álgebra', tipo: 'PDF', fecha: '06 May 2026', categoria: 'presentacion' },
    { id: 2, titulo: 'Guía 1: Ecuaciones de 1° Grado', tipo: 'PDF', fecha: '06 May 2026', categoria: 'guia' },
    { id: 3, titulo: 'Clase Grabada: Despejando la X', tipo: 'YouTube', fecha: '05 May 2026', categoria: 'video', url: 'https://youtube.com/watch?v=123' },
    // Simulamos que ya creamos una prueba desde el "Creador de Pruebas"
    { id: 4, titulo: 'Control 1: Álgebra Básica', tipo: 'Prueba Interactiva', fecha: '07 May 2026', categoria: 'prueba' },
  ]);

  // Estados para el Modal de Agregar Material
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [nuevoTitulo, setNuevoTitulo] = useState('');
  const [nuevaCategoria, setNuevaCategoria] = useState('guia'); // Por defecto es guía
  const [nuevoEnlaceVideo, setNuevoEnlaceVideo] = useState('');

  const [menuArchivoAbierto, setMenuArchivoAbierto] = useState<number | null>(null);

  const handleAgregarMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    const fechaHoy = new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }).replace('.', '');
    
    // Configuramos el tipo dependiendo de la categoría elegida
    let tipoMaterial = 'PDF';
    if (nuevaCategoria === 'video') tipoMaterial = 'YouTube';
    if (nuevaCategoria === 'presentacion') tipoMaterial = 'PPT/PDF';

    const nuevoArchivo = {
      id: Date.now(),
      titulo: nuevoTitulo,
      tipo: tipoMaterial,
      fecha: fechaHoy,
      categoria: nuevaCategoria,
      url: nuevaCategoria === 'video' ? nuevoEnlaceVideo : undefined
    };

    setMateriales([...materiales, nuevoArchivo]);
    setIsModalOpen(false);
    setNuevoTitulo('');
    setNuevoEnlaceVideo('');
    setNuevaCategoria('guia');
  };

  const handleEliminarArchivo = (id: number) => {
    setMateriales(materiales.filter(archivo => archivo.id !== id));
    setMenuArchivoAbierto(null);
  };

  // 2. FUNCIÓN MÁGICA: Dibuja una sección solo si tiene elementos
  const renderSeccion = (tituloSeccion: string, categoriaAbuscar: string, Icono: any, colorClase: string) => {
    const itemsFiltrados = materiales.filter(m => m.categoria === categoriaAbuscar);
    
    // SI NO HAY NADA EN ESTA CATEGORÍA, DEVOLVEMOS NULL (No se renderiza en la pantalla)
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
          {itemsFiltrados.map((archivo) => (
            <div key={archivo.id} className="bg-white/60 hover:bg-white/90 transition-colors rounded-2xl p-4 flex items-center justify-between border border-white/40 shadow-sm group">
              <div className="flex items-center gap-4">
                {/* Cambiamos el color del icono interno según la categoría */}
                <div className={`p-3 rounded-xl shadow-sm ${
                  categoriaAbuscar === 'video' ? 'bg-red-100 text-red-600' :
                  categoriaAbuscar === 'presentacion' ? 'bg-orange-100 text-orange-600' :
                  categoriaAbuscar === 'prueba' ? 'bg-emerald-100 text-emerald-600' :
                  'bg-blue-100 text-blue-600'
                }`}>
                  <Icono className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-bold text-stone-800">{archivo.titulo}</h3>
                  <p className="text-xs text-stone-500 font-medium mt-0.5">
                    {categoriaAbuscar === 'video' ? 'Enlace Externo' : `Subido el ${archivo.fecha}`} • {archivo.tipo}
                  </p>
                </div>
              </div>
              
              <div className="flex gap-2 relative">
                <button className="p-2.5 text-stone-400 hover:text-[#8b7355] hover:bg-[#8b7355]/10 rounded-xl transition-colors" title={categoriaAbuscar === 'video' ? "Ver Video" : categoriaAbuscar === 'prueba' ? "Ver Resultados" : "Descargar"}>
                  {categoriaAbuscar === 'video' ? <LinkIcon className="h-5 w-5" /> : 
                   categoriaAbuscar === 'prueba' ? <ListChecks className="h-5 w-5" /> : 
                   <FileDown className="h-5 w-5" />}
                </button>
                
                <button onClick={() => setMenuArchivoAbierto(menuArchivoAbierto === archivo.id ? null : archivo.id)} className="p-2.5 text-stone-400 hover:text-stone-800 hover:bg-stone-200 rounded-xl transition-colors">
                  <MoreVertical className="h-5 w-5" />
                </button>

                {menuArchivoAbierto === archivo.id && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setMenuArchivoAbierto(null)}></div>
                    <div className="absolute top-12 right-0 w-44 bg-white rounded-2xl shadow-xl border border-stone-200 py-2 z-50 overflow-hidden">
                      <button onClick={() => setMenuArchivoAbierto(null)} className="w-full text-left px-4 py-2.5 text-sm font-bold text-stone-700 hover:bg-stone-100 flex items-center gap-2">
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
          ))}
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
              <p className="text-sm text-stone-400 mt-1">Unidad #{id} • Matemáticas 1° Medio</p>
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
                <span className="font-mono text-sm text-stone-600 truncate max-w-[200px]">{linkUnidad}</span>
                <button className="text-stone-400 hover:text-[#8b7355] transition-colors"><Copy className="h-4 w-4" /></button>
              </div>
              <div className="bg-white/80 px-4 py-2.5 rounded-xl border border-[#e8dcc4] flex items-center justify-between gap-4 shadow-sm flex-1 md:flex-none">
                <div className="flex items-center gap-2"><Lock className="h-4 w-4 text-stone-400" /><span className="text-xs font-bold text-stone-500 uppercase">PIN:</span></div>
                <span className="font-mono font-bold text-lg text-[#8b7355] tracking-widest">{pinUnidad}</span>
              </div>
            </div>
          </div>

          <div className="bg-[#e8dccb]/80 backdrop-blur-md rounded-3xl shadow-xl border border-[#e8dcc4] p-8">
            
            {/* 3. AQUÍ LLAMAMOS A LA FUNCIÓN MÁGICA PARA DIBUJAR CADA SECCIÓN */}
            {renderSeccion("Presentaciones de la Unidad", "presentacion", MonitorPlay, "text-orange-600")}
            {renderSeccion("Guías y Documentos", "guia", FileText, "text-blue-600")}
            {renderSeccion("Cápsulas de Video", "video", PlaySquare, "text-red-600")}
            {renderSeccion("Pruebas y Controles", "prueba", ListChecks, "text-emerald-600")}

            {/* Si no hay NADA en absoluto, mostramos el mensaje vacío */}
            {materiales.length === 0 && (
              <div className="text-center py-12">
                <div className="bg-white/40 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FolderOpen className="h-8 w-8 text-stone-400" />
                </div>
                <p className="text-stone-600 font-medium">Aún no hay material en esta unidad.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MODAL INTELIGENTE: Agregar Material */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#fcf9f2] rounded-3xl p-8 max-w-md w-full shadow-2xl border border-[#e8dcc4] relative animate-in fade-in zoom-in-95 duration-200">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-6 right-6 text-stone-400 hover:text-stone-700 transition-colors">
              <X className="h-6 w-6" />
            </button>
            <h2 className="text-2xl font-bold text-stone-800 mb-6 flex items-center gap-2">
              <UploadCloud className="h-6 w-6 text-[#8b7355]" /> Agregar Material
            </h2>

            <form onSubmit={handleAgregarMaterial} className="space-y-5">
              
              {/* Selector de Categoría */}
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-2">¿Qué tipo de material vas a subir?</label>
                <div className="grid grid-cols-3 gap-3">
                  <button type="button" onClick={() => setNuevaCategoria('guia')} className={`py-2 px-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${nuevaCategoria === 'guia' ? 'bg-blue-50 border-blue-400 text-blue-700 shadow-sm' : 'bg-white border-stone-200 text-stone-500 hover:bg-stone-50'}`}>
                    <FileText className="h-5 w-5" /> <span className="text-xs font-bold">Guía/Doc</span>
                  </button>
                  <button type="button" onClick={() => setNuevaCategoria('presentacion')} className={`py-2 px-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${nuevaCategoria === 'presentacion' ? 'bg-orange-50 border-orange-400 text-orange-700 shadow-sm' : 'bg-white border-stone-200 text-stone-500 hover:bg-stone-50'}`}>
                    <MonitorPlay className="h-5 w-5" /> <span className="text-xs font-bold">PPT</span>
                  </button>
                  <button type="button" onClick={() => setNuevaCategoria('video')} className={`py-2 px-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${nuevaCategoria === 'video' ? 'bg-red-50 border-red-400 text-red-700 shadow-sm' : 'bg-white border-stone-200 text-stone-500 hover:bg-stone-50'}`}>
                    <PlaySquare className="h-5 w-5" /> <span className="text-xs font-bold">Video</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-stone-700 mb-2">Título del Material</label>
                <input type="text" required value={nuevoTitulo} onChange={(e) => setNuevoTitulo(e.target.value)} placeholder="Ej: Ecuaciones de 1° Grado" className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-white text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#8b7355] transition-all"/>
              </div>

              {/* Si es video, pide Link. Si no, pide archivo */}
              {nuevaCategoria === 'video' ? (
                <div className="animate-in fade-in slide-in-from-top-2">
                  <label className="block text-sm font-bold text-stone-700 mb-2">Enlace de YouTube</label>
                  <div className="relative">
                    <PlaySquare className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
                    <input type="url" required value={nuevoEnlaceVideo} onChange={(e) => setNuevoEnlaceVideo(e.target.value)} placeholder="https://youtube.com/..." className="w-full pl-10 pr-4 py-3 rounded-xl border border-stone-300 bg-white text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#8b7355] transition-all"/>
                  </div>
                </div>
              ) : (
                <div className="animate-in fade-in slide-in-from-top-2">
                  <label className="block text-sm font-bold text-stone-700 mb-2">Archivo ({nuevaCategoria === 'guia' ? 'PDF' : 'PDF/PPT'})</label>
                  <div className="w-full border-2 border-dashed border-stone-300 rounded-xl p-5 text-center bg-stone-50 hover:bg-stone-100 transition-colors cursor-pointer group">
                    <UploadCloud className="h-8 w-8 text-stone-400 mx-auto mb-2 group-hover:text-[#8b7355] transition-colors" />
                    <p className="text-sm font-bold text-stone-700">Haz clic o arrastra tu archivo aquí</p>
                  </div>
                </div>
              )}

              <div className="flex gap-4 pt-2 border-t border-stone-200 mt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-3 rounded-xl font-bold text-stone-600 bg-stone-200 hover:bg-stone-300 transition-colors">Cancelar</button>
                <button type="submit" className="flex-1 px-4 py-3 rounded-xl font-bold text-white bg-[#8b7355] hover:bg-[#766248] shadow-md transition-colors">Agregar Material</button>
              </div>
            </form>

          </div>
        </div>
      )}
    </div>
  );
}