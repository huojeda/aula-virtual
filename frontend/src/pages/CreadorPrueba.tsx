import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  ArrowLeft, ListChecks, Plus, Save, Clock, 
  Trash2, CheckCircle, Circle, GripVertical, Loader2 
} from 'lucide-react';
import fondoImg from '../assets/Fondo.png';
import { supabase } from '../lib/supabase'; // Importamos Supabase

export default function CreadorPrueba() {
  const navigate = useNavigate();
  const { id } = useParams(); // ID de la unidad
  
  const [guardando, setGuardando] = useState(false);
  const [tituloPrueba, setTituloPrueba] = useState('');
  const [tiempoMinutos, setTiempoMinutos] = useState('60');

  const [preguntas, setPreguntas] = useState([
    {
      id: Date.now(),
      enunciado: '',
      alternativas: [
        { id: 1, texto: '', esCorrecta: true },
        { id: 2, texto: '', esCorrecta: false },
        { id: 3, texto: '', esCorrecta: false },
        { id: 4, texto: '', esCorrecta: false },
      ]
    }
  ]);

  const agregarPregunta = () => {
    const nuevaPregunta = {
      id: Date.now(),
      enunciado: '',
      alternativas: [
        { id: 1, texto: '', esCorrecta: true },
        { id: 2, texto: '', esCorrecta: false },
        { id: 3, texto: '', esCorrecta: false },
        { id: 4, texto: '', esCorrecta: false },
      ]
    };
    setPreguntas([...preguntas, nuevaPregunta]);
  };

  const eliminarPregunta = (idPregunta: number) => {
    setPreguntas(preguntas.filter(p => p.id !== idPregunta));
  };

  const marcarComoCorrecta = (idPregunta: number, idAlternativa: number) => {
    setPreguntas(preguntas.map(pregunta => {
      if (pregunta.id === idPregunta) {
        return {
          ...pregunta,
          alternativas: pregunta.alternativas.map(alt => ({
            ...alt,
            esCorrecta: alt.id === idAlternativa
          }))
        };
      }
      return pregunta;
    }));
  };

  // NUEVAS FUNCIONES: Para guardar lo que el profe escribe en los inputs
  const cambiarEnunciado = (idPregunta: number, texto: string) => {
    setPreguntas(preguntas.map(p => p.id === idPregunta ? { ...p, enunciado: texto } : p));
  };

  const cambiarTextoAlternativa = (idPregunta: number, idAlternativa: number, texto: string) => {
    setPreguntas(preguntas.map(p => {
      if (p.id === idPregunta) {
        return {
          ...p,
          alternativas: p.alternativas.map(a => a.id === idAlternativa ? { ...a, texto: texto } : a)
        };
      }
      return p;
    }));
  };

  // LA MAGIA: Guardar la prueba en la base de datos
  const guardarPrueba = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tituloPrueba) return alert("Por favor, ponle un título a la prueba");
    if (preguntas.some(p => p.enunciado.trim() === '')) return alert("Hay preguntas sin enunciado");

    setGuardando(true);
    try {
      // 1. Guardamos toda la estructura (el JSON) en la nueva tabla 'pruebas'
      const { data: pruebaData, error: pruebaError } = await supabase
        .from('pruebas')
        .insert([{ 
          unidad_id: id, 
          titulo: tituloPrueba, 
          tiempo_minutos: parseInt(tiempoMinutos) || 60, 
          preguntas: preguntas // Supabase guarda el array completo automáticamente como JSON
        }])
        .select();

      if (pruebaError) throw pruebaError;

      // 2. Creamos un "acceso directo" en la tabla de materiales
      // Esto hace que la prueba aparezca de inmediato en tu vista de "DetalleUnidad"
      const { error: materialError } = await supabase
        .from('materiales')
        .insert([{
          unidad_id: id,
          titulo: tituloPrueba,
          tipo: 'Prueba Interactiva',
          categoria: 'prueba',
          url: `/prueba/${pruebaData[0].id}` // Aquí mandaremos al alumno cuando quiera resolverla
        }]);

      if (materialError) throw materialError;

      alert("¡Prueba creada y publicada con éxito!");
      navigate(-1); // Volvemos a la unidad

    } catch (error: any) {
      alert("Error al guardar la prueba: " + error.message);
      console.error(error);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-stone-800 relative overflow-hidden" style={{ backgroundImage: `url(${fondoImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="absolute inset-0 bg-stone-900/85 z-0"></div>

      <div className="z-10 w-full h-screen flex flex-col overflow-y-auto">
        
        <header className="bg-white/5 backdrop-blur-sm border-b border-white/10 px-8 py-5 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="bg-white/10 p-2 rounded-xl text-white hover:bg-white/20 transition-colors disabled:opacity-50" disabled={guardando}>
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-[#fcf9f2] flex items-center gap-3">
                <ListChecks className="h-6 w-6 text-[#8b7355]" />
                Constructor de Evaluación
              </h1>
              <p className="text-sm text-stone-400 mt-1">Creando prueba para la Unidad #{id?.slice(0,8)}</p>
            </div>
          </div>
          
          <button 
            onClick={guardarPrueba}
            disabled={guardando}
            className="bg-[#8b7355] hover:bg-[#766248] text-white px-6 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-md disabled:opacity-70"
          >
            {guardando ? <><Loader2 className="h-5 w-5 animate-spin" /> Guardando...</> : <><Save className="h-5 w-5" /> Guardar y Publicar</>}
          </button>
        </header>

        <div className="p-8 max-w-4xl mx-auto w-full space-y-8">
          
          <div className="bg-[#e8dccb]/90 backdrop-blur-md rounded-3xl shadow-xl border border-[#e8dcc4] p-8">
            <h2 className="text-xl font-bold text-stone-800 mb-6 border-b border-stone-400/20 pb-4">Ajustes Generales</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-stone-700 mb-2">Título de la Prueba</label>
                <input
                  type="text"
                  value={tituloPrueba}
                  onChange={(e) => setTituloPrueba(e.target.value)}
                  placeholder="Ej: Control de Álgebra Básica"
                  disabled={guardando}
                  className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-white/80 text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#8b7355] transition-all"
                />
              </div>
              
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-2 flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#8b7355]" /> Tiempo (Minutos)
                </label>
                <input
                  type="number"
                  value={tiempoMinutos}
                  onChange={(e) => setTiempoMinutos(e.target.value)}
                  disabled={guardando}
                  className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-white/80 text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#8b7355] transition-all"
                />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {preguntas.map((pregunta, index) => (
              <div key={pregunta.id} className="bg-white/90 backdrop-blur-md rounded-3xl shadow-lg border border-stone-200 p-8 relative group">
                
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-3">
                    <div className="bg-stone-200 text-stone-600 font-bold w-8 h-8 rounded-lg flex items-center justify-center">{index + 1}</div>
                    <h3 className="font-bold text-lg text-stone-800">Enunciado de la Pregunta</h3>
                  </div>
                  
                  {preguntas.length > 1 && (
                    <button 
                      onClick={() => !guardando && eliminarPregunta(pregunta.id)}
                      className="text-stone-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors"
                      title="Eliminar pregunta"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  )}
                </div>

                {/* AQUÍ CONECTAMOS EL TEXTAREA AL ESTADO */}
                <textarea
                  value={pregunta.enunciado}
                  onChange={(e) => cambiarEnunciado(pregunta.id, e.target.value)}
                  placeholder="Escribe la pregunta aquí..."
                  disabled={guardando}
                  className="w-full px-4 py-3 mb-6 rounded-xl border border-stone-300 bg-stone-50 text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#8b7355] transition-all resize-none min-h-[100px]"
                />

                <div className="space-y-3 pl-11">
                  <p className="text-sm font-bold text-stone-600 mb-3">Alternativas (Marca la correcta)</p>
                  
                  {pregunta.alternativas.map((alt, altIndex) => (
                    <div key={alt.id} className={`flex items-center gap-3 p-2 rounded-xl transition-colors ${alt.esCorrecta ? 'bg-[#8b7355]/10 border border-[#8b7355]/30' : 'hover:bg-stone-50 border border-transparent'}`}>
                      <GripVertical className="h-5 w-5 text-stone-300 cursor-grab" />
                      <span className="font-bold text-stone-500 w-6">{String.fromCharCode(65 + altIndex)}.</span>
                      
                      {/* AQUÍ CONECTAMOS EL INPUT DE LA ALTERNATIVA AL ESTADO */}
                      <input
                        type="text"
                        value={alt.texto}
                        onChange={(e) => cambiarTextoAlternativa(pregunta.id, alt.id, e.target.value)}
                        placeholder={`Alternativa ${altIndex + 1}`}
                        disabled={guardando}
                        className="flex-1 px-3 py-2 rounded-lg border border-stone-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#8b7355]/50 transition-all text-sm"
                      />

                      <button 
                        onClick={() => !guardando && marcarComoCorrecta(pregunta.id, alt.id)}
                        className={`p-1.5 rounded-full transition-colors ${alt.esCorrecta ? 'text-[#8b7355]' : 'text-stone-300 hover:text-stone-500'}`}
                        title={alt.esCorrecta ? "Respuesta Correcta" : "Marcar como correcta"}
                      >
                        {alt.esCorrecta ? <CheckCircle className="h-6 w-6" /> : <Circle className="h-6 w-6" />}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <button 
            onClick={agregarPregunta}
            disabled={guardando}
            className="w-full bg-white/10 hover:bg-white/20 border-2 border-dashed border-white/30 text-white font-bold py-6 rounded-3xl transition-all flex flex-col items-center justify-center gap-2 disabled:opacity-50"
          >
            <div className="bg-[#8b7355] p-2 rounded-full"><Plus className="h-6 w-6" /></div>
            Agregar Nueva Pregunta
          </button>

          <div className="h-12"></div>
        </div>
      </div>
    </div>
  );
}