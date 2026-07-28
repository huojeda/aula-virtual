import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Inbox, MailOpen, Mail, X, ArrowLeft, Clock, Send, Reply } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function MensajesAlumno() {
  const navigate = useNavigate();
  const [mensajes, setMensajes] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [mensajeSeleccionado, setMensajeSeleccionado] = useState<any | null>(null);
  const [alumnoActual, setAlumnoActual] = useState<any>(null);

  // Estados para la respuesta
  const [respondiendo, setRespondiendo] = useState(false);
  const [contenidoRespuesta, setContenidoRespuesta] = useState('');
  const [enviandoRespuesta, setEnviandoRespuesta] = useState(false);

  useEffect(() => {
    const fetchMensajes = async () => {
      try {
        // Obtenemos al alumno desde localStorage (NO desde Supabase Auth)
        const alumnoGuardado = localStorage.getItem('alumnoActivo');
        if (!alumnoGuardado) {
          navigate('/'); // Si no hay sesión, lo mandamos al home
          return;
        }

        const alumno = JSON.parse(alumnoGuardado);
        setAlumnoActual(alumno);

        // Traemos los mensajes donde este alumno es el destinatario
        const { data, error } = await supabase
          .from('mensajes')
          .select('*')
          .eq('destinatario_id', alumno.id)
          .order('creado_at', { ascending: false });

        if (error) throw error;
        setMensajes(data || []);
      } catch (error) {
        console.error("Error al cargar mensajes del alumno:", error);
      } finally {
        setCargando(false);
      }
    };

    fetchMensajes();
  }, [navigate]);

  const abrirMensaje = async (mensaje: any) => {
    setMensajeSeleccionado(mensaje);
    setRespondiendo(false);
    setContenidoRespuesta('');

    if (!mensaje.leido) {
      try {
        const { error } = await supabase
          .from('mensajes')
          .update({ leido: true })
          .eq('id', mensaje.id);

        if (!error) {
          setMensajes((prev) => 
            prev.map(m => m.id === mensaje.id ? { ...m, leido: true } : m)
          );
        }
      } catch (err) {
        console.error("Error al marcar como leído:", err);
      }
    }
  };

  const enviarRespuesta = async () => {
    if (!contenidoRespuesta.trim()) return;
    setEnviandoRespuesta(true);

    try {
      const { error } = await supabase
        .from('mensajes')
        .insert([
          {
            remitente_id: alumnoActual.id,
            remitente_nombre: alumnoActual.nombre || 'Alumno',
            destinatario_id: mensajeSeleccionado.remitente_id, // Le respondemos al profesor
            asunto: mensajeSeleccionado.asunto.startsWith('RE:') 
              ? mensajeSeleccionado.asunto 
              : `RE: ${mensajeSeleccionado.asunto}`,
            contenido: contenidoRespuesta
          }
        ]);

      if (error) throw error;

      alert("Respuesta enviada al profesor con éxito.");
      setRespondiendo(false);
      setContenidoRespuesta('');
      setMensajeSeleccionado(null);
    } catch (err) {
      console.error("Error al enviar respuesta:", err);
      alert("Hubo un error al enviar tu respuesta.");
    } finally {
      setEnviandoRespuesta(false);
    }
  };

  const formatearFecha = (fechaIso: string) => {
    const fecha = new Date(fechaIso);
    return fecha.toLocaleDateString('es-CL', { 
      day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' 
    });
  };

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto w-full animate-in fade-in duration-300">
      
      {/* Cabecera */}
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={() => navigate(-1)}
          className="p-2 bg-stone-200/50 hover:bg-stone-200 text-stone-600 rounded-full transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[#fcf9f2] flex items-center gap-3">
            <Inbox className="h-7 w-7 text-[#8b7355]" /> Mis Mensajes
          </h1>
          <p className="text-stone-400 text-sm mt-1">
            Revisa las respuestas y avisos de tus profesores
          </p>
        </div>
      </div>

      {/* Lista de Mensajes */}
      <div className="bg-[#e8dccb]/90 backdrop-blur-md rounded-3xl shadow-xl border border-[#e8dcc4] overflow-hidden min-h-[400px]">
        {cargando ? (
          <div className="flex flex-col items-center justify-center h-64 text-[#8b7355] animate-pulse">
            <Mail className="h-10 w-10 mb-3 opacity-50" />
            <p className="font-bold">Cargando bandeja...</p>
          </div>
        ) : mensajes.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-stone-500">
            <MailOpen className="h-12 w-12 mb-4 text-stone-400/50" />
            <p className="text-lg font-medium">No tienes mensajes</p>
            <p className="text-sm">Aún no has recibido respuestas de tus profesores.</p>
          </div>
        ) : (
          <div className="divide-y divide-[#8b7355]/20">
            {mensajes.map((msj) => (
              <div 
                key={msj.id} 
                onClick={() => abrirMensaje(msj)}
                className={`p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer transition-colors hover:bg-white/40 ${!msj.leido ? 'bg-white/60' : ''}`}
              >
                <div className="flex items-start gap-4 flex-1">
                  <div className={`mt-1 p-2 rounded-full ${!msj.leido ? 'bg-[#8b7355] text-white' : 'bg-stone-200 text-stone-500'}`}>
                    {!msj.leido ? <Mail className="h-5 w-5" /> : <MailOpen className="h-5 w-5" />}
                  </div>
                  <div className="flex-1">
                    <p className={`text-sm ${!msj.leido ? 'font-bold text-stone-900' : 'font-medium text-stone-600'}`}>
                      De: {msj.remitente_nombre}
                    </p>
                    <p className={`text-lg mb-1 ${!msj.leido ? 'font-bold text-stone-900' : 'font-semibold text-stone-700'}`}>
                      {msj.asunto}
                    </p>
                    <p className="text-sm text-stone-500 line-clamp-1">
                      {msj.contenido}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 text-xs font-bold text-stone-500 whitespace-nowrap md:self-start mt-1 md:mt-2">
                  <Clock className="h-3.5 w-3.5" />
                  {formatearFecha(msj.creado_at)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MODAL PARA LEER Y RESPONDER */}
      {mensajeSeleccionado && (
        <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-[#fcf9f2] rounded-3xl w-full max-w-2xl shadow-2xl border border-[#e8dcc4] overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Cabecera del modal */}
            <div className="bg-[#8b7355] p-6 text-white flex justify-between items-start">
              <div>
                <h3 className="text-xl font-bold mb-1 leading-tight">{mensajeSeleccionado.asunto}</h3>
                <p className="text-white/80 text-sm font-medium">De: Profesor {mensajeSeleccionado.remitente_nombre}</p>
              </div>
              <button 
                onClick={() => setMensajeSeleccionado(null)} 
                className="text-white/80 hover:text-white hover:bg-white/20 transition-colors p-2 rounded-full"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Contenido del mensaje */}
            <div className="p-6 md:p-8 overflow-y-auto max-h-[50vh]">
              <div className="flex items-center gap-2 text-xs font-bold text-stone-400 mb-6 pb-4 border-b border-stone-200">
                <Clock className="h-4 w-4" />
                Recibido el {formatearFecha(mensajeSeleccionado.creado_at)}
              </div>
              
              <div className="text-stone-800 whitespace-pre-wrap leading-relaxed mb-6">
                {mensajeSeleccionado.contenido}
              </div>

              {/* Área de Respuesta */}
              {respondiendo && (
                <div className="mt-6 border-t border-stone-200 pt-6 animate-in slide-in-from-top-4 duration-300">
                  <label className="block text-sm font-bold text-stone-700 mb-2">Responder al profesor:</label>
                  <textarea 
                    value={contenidoRespuesta}
                    onChange={(e) => setContenidoRespuesta(e.target.value)}
                    placeholder="Escribe aquí tu duda o respuesta..."
                    className="w-full p-4 border border-stone-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#8b7355] text-stone-800 min-h-[120px] resize-y"
                    autoFocus
                  />
                </div>
              )}
            </div>
            
            {/* Pie del modal (Acciones) */}
            <div className="p-4 md:p-6 bg-stone-100 border-t border-stone-200 flex justify-end gap-3">
              {!respondiendo ? (
                <>
                  <button 
                    onClick={() => setMensajeSeleccionado(null)}
                    className="px-6 py-2.5 bg-stone-200 text-stone-700 font-bold rounded-xl hover:bg-stone-300 transition-colors"
                  >
                    Cerrar
                  </button>
                  <button 
                    onClick={() => setRespondiendo(true)}
                    className="px-6 py-2.5 bg-[#8b7355] text-white font-bold rounded-xl hover:bg-[#7a6548] transition-colors flex items-center gap-2"
                  >
                    <Reply className="h-4 w-4" /> Responder
                  </button>
                </>
              ) : (
                <>
                  <button 
                    onClick={() => setRespondiendo(false)}
                    className="px-6 py-2.5 text-stone-600 font-bold rounded-xl hover:bg-stone-200 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button 
                    onClick={enviarRespuesta}
                    disabled={enviandoRespuesta || !contenidoRespuesta.trim()}
                    className="px-6 py-2.5 bg-[#8b7355] text-white font-bold rounded-xl hover:bg-[#7a6548] transition-colors flex items-center gap-2 disabled:opacity-50"
                  >
                    {enviandoRespuesta ? 'Enviando...' : (
                      <>
                        <Send className="h-4 w-4" /> Enviar
                      </>
                    )}
                  </button>
                </>
              )}
            </div>

          </div>
        </div>
      )}
    </div>
  );
}