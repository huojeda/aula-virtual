import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  ArrowLeft, ListChecks, Plus, Save, Clock, 
  Trash2, CheckCircle, Circle, GripVertical 
} from 'lucide-react';
import fondoImg from '../assets/Fondo.png';

export default function CreadorPrueba() {
  const navigate = useNavigate();
  const { id } = useParams(); // ID de la unidad
  
  // Configuraciones generales de la prueba
  const [tituloPrueba, setTituloPrueba] = useState('');
  const [tiempoMinutos, setTiempoMinutos] = useState('60');

  // Estado complejo: Lista de preguntas, cada una con sus alternativas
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

  // Función para agregar una nueva pregunta en blanco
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

  // Función para eliminar una pregunta
  const eliminarPregunta = (idPregunta: number) => {
    setPreguntas(preguntas.filter(p => p.id !== idPregunta));
  };

  // Función para marcar una alternativa como la correcta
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

  const guardarPrueba = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Guardando prueba:", { tituloPrueba, tiempoMinutos, preguntas });
    // Aquí iría la conexión a Supabase. Por ahora, simulamos que guardó y volvemos.
    navigate(-1); 
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-stone-800 relative overflow-hidden" style={{ backgroundImage: `url(${fondoImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="absolute inset-0 bg-stone-900/85 z-0"></div>

      <div className="z-10 w-full h-screen flex flex-col overflow-y-auto">
        
        {/* Header Superior Fijo */}
        <header className="bg-white/5 backdrop-blur-sm border-b border-white/10 px-8 py-5 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="bg-white/10 p-2 rounded-xl text-white hover:bg-white/20 transition-colors">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-[#fcf9f2] flex items-center gap-3">
                <ListChecks className="h-6 w-6 text-[#8b7355]" />
                Constructor de Evaluación
              </h1>
              <p className="text-sm text-stone-400 mt-1">Creando prueba para la Unidad #{id}</p>
            </div>
          </div>
          
          <button 
            onClick={guardarPrueba}
            className="bg-[#8b7355] hover:bg-[#766248] text-white px-6 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-md"
          >
            <Save className="h-5 w-5" /> Guardar y Publicar
          </button>
        </header>

        <div className="p-8 max-w-4xl mx-auto w-full space-y-8">
          
          {/* Tarjeta de Configuración de la Prueba */}
          <div className="bg-[#e8dccb]/90 backdrop-blur-md rounded-3xl shadow-xl border border-[#e8dcc4] p-8">
            <h2 className="text-xl font-bold text-stone-800 mb-6 border-b border-stone-400/20 pb-4">
              Ajustes Generales
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-stone-700 mb-2">Título de la Prueba</label>
                <input
                  type="text"
                  value={tituloPrueba}
                  onChange={(e) => setTituloPrueba(e.target.value)}
                  placeholder="Ej: Control de Álgebra Básica"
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
                  className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-white/80 text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#8b7355] transition-all"
                />
              </div>
            </div>
          </div>

          {/* Área de Preguntas */}
          <div className="space-y-6">
            {preguntas.map((pregunta, index) => (
              <div key={pregunta.id} className="bg-white/90 backdrop-blur-md rounded-3xl shadow-lg border border-stone-200 p-8 relative group">
                
                {/* Cabecera de la pregunta */}
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-3">
                    <div className="bg-stone-200 text-stone-600 font-bold w-8 h-8 rounded-lg flex items-center justify-center">
                      {index + 1}
                    </div>
                    <h3 className="font-bold text-lg text-stone-800">Enunciado de la Pregunta</h3>
                  </div>
                  
                  {/* Botón para borrar pregunta (solo si hay más de una) */}
                  {preguntas.length > 1 && (
                    <button 
                      onClick={() => eliminarPregunta(pregunta.id)}
                      className="text-stone-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors"
                      title="Eliminar pregunta"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  )}
                </div>

                {/* Input del enunciado */}
                <textarea
                  placeholder="Escribe la pregunta aquí..."
                  className="w-full px-4 py-3 mb-6 rounded-xl border border-stone-300 bg-stone-50 text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#8b7355] transition-all resize-none min-h-[100px]"
                ></textarea>

                {/* Alternativas */}
                <div className="space-y-3 pl-11">
                  <p className="text-sm font-bold text-stone-600 mb-3">Alternativas (Marca la correcta)</p>
                  
                  {pregunta.alternativas.map((alt, altIndex) => (
                    <div key={alt.id} className={`flex items-center gap-3 p-2 rounded-xl transition-colors ${alt.esCorrecta ? 'bg-[#8b7355]/10 border border-[#8b7355]/30' : 'hover:bg-stone-50 border border-transparent'}`}>
                      
                      <GripVertical className="h-5 w-5 text-stone-300 cursor-grab" />
                      
                      <span className="font-bold text-stone-500 w-6">{String.fromCharCode(65 + altIndex)}.</span>
                      
                      <input
                        type="text"
                        placeholder={`Alternativa ${altIndex + 1}`}
                        className="flex-1 px-3 py-2 rounded-lg border border-stone-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#8b7355]/50 transition-all text-sm"
                      />

                      <button 
                        onClick={() => marcarComoCorrecta(pregunta.id, alt.id)}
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

          {/* Botón para Agregar Nueva Pregunta */}
          <button 
            onClick={agregarPregunta}
            className="w-full bg-white/10 hover:bg-white/20 border-2 border-dashed border-white/30 text-white font-bold py-6 rounded-3xl transition-all flex flex-col items-center justify-center gap-2"
          >
            <div className="bg-[#8b7355] p-2 rounded-full">
              <Plus className="h-6 w-6" />
            </div>
            Agregar Nueva Pregunta
          </button>

          {/* Espacio extra al final para que no quede pegado al borde inferior */}
          <div className="h-12"></div>

        </div>
      </div>
    </div>
  );
}