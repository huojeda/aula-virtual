import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ListChecks, Users, Clock, Award } from 'lucide-react';
import fondoImg from '../assets/Fondo.png';
import { supabase } from '../lib/supabase';

export default function ResultadosPrueba() {
  const { id } = useParams(); // Este es el ID de la prueba
  const navigate = useNavigate();
  
  const [prueba, setPrueba] = useState<any>(null);
  const [resultados, setResultados] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const fetchResultados = async () => {
      setCargando(true);
      try {
        // 1. Traer datos de la prueba (título, tiempo, etc)
        const { data: pruebaData, error: errPrueba } = await supabase
          .from('pruebas')
          .select('titulo, tiempo_minutos')
          .eq('id', id)
          .single();
        if (errPrueba) throw errPrueba;
        setPrueba(pruebaData);

        // 2. Traer a los alumnos y sus notas (cruzando datos)
        // Como Supabase nos permite hacer "joins" fáciles, traemos el nombre del alumno junto con su nota
        const { data: respuestasData, error: errResp } = await supabase
          .from('respuestas_pruebas')
          .select(`
            id,
            puntaje_obtenido,
            nota,
            entregado_at,
            alumnos ( nombre, rut )
          `)
          .eq('prueba_id', id)
          .order('nota', { ascending: false });

        if (errResp) throw errResp;
        setResultados(respuestasData || []);

      } catch (error) {
        console.error("Error al cargar resultados", error);
      } finally {
        setCargando(false);
      }
    };

    if (id) fetchResultados();
  }, [id]);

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
                <ListChecks className="h-6 w-6 text-[#8b7355]" />
                Resultados de Evaluación
              </h1>
              <p className="text-sm text-stone-400 mt-1">{prueba ? prueba.titulo : 'Cargando...'}</p>
            </div>
          </div>
        </header>

        <div className="p-8 max-w-5xl mx-auto w-full space-y-8">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#e8dccb]/90 backdrop-blur-md rounded-3xl p-6 shadow-lg border border-[#e8dcc4] flex items-center gap-4">
              <div className="bg-[#8b7355]/20 p-3 rounded-2xl text-[#8b7355]"><Users className="h-8 w-8" /></div>
              <div>
                <p className="text-xs font-bold text-stone-500 uppercase tracking-wider">Entregas</p>
                <p className="text-2xl font-bold text-stone-800">{resultados.length}</p>
              </div>
            </div>
            <div className="bg-[#e8dccb]/90 backdrop-blur-md rounded-3xl p-6 shadow-lg border border-[#e8dcc4] flex items-center gap-4">
              <div className="bg-[#8b7355]/20 p-3 rounded-2xl text-[#8b7355]"><Award className="h-8 w-8" /></div>
              <div>
                <p className="text-xs font-bold text-stone-500 uppercase tracking-wider">Promedio Curso</p>
                <p className="text-2xl font-bold text-stone-800">
                  {resultados.length > 0 
                    ? (resultados.reduce((sum, r) => sum + Number(r.nota), 0) / resultados.length).toFixed(1) 
                    : 'N/A'}
                </p>
              </div>
            </div>
            <div className="bg-[#e8dccb]/90 backdrop-blur-md rounded-3xl p-6 shadow-lg border border-[#e8dcc4] flex items-center gap-4">
              <div className="bg-[#8b7355]/20 p-3 rounded-2xl text-[#8b7355]"><Clock className="h-8 w-8" /></div>
              <div>
                <p className="text-xs font-bold text-stone-500 uppercase tracking-wider">Tiempo Asignado</p>
                <p className="text-2xl font-bold text-stone-800">{prueba?.tiempo_minutos} min</p>
              </div>
            </div>
          </div>

          <div className="bg-[#e8dccb]/80 backdrop-blur-md rounded-3xl shadow-xl border border-[#e8dcc4] overflow-hidden">
            {cargando ? (
              <p className="text-center py-12 text-stone-600 font-medium animate-pulse">Cargando resultados...</p>
            ) : resultados.length === 0 ? (
              <div className="text-center py-16">
                <ListChecks className="h-12 w-12 text-stone-400 mx-auto mb-4" />
                <p className="text-stone-600 font-medium text-lg">Nadie ha rendido esta prueba aún.</p>
                <p className="text-stone-500 text-sm mt-2">Los resultados aparecerán aquí automáticamente.</p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-white/40 border-b border-white/50 text-stone-600 text-sm">
                    <th className="py-4 px-6 font-bold">Alumno</th>
                    <th className="py-4 px-6 font-bold text-center">Fecha Entrega</th>
                    <th className="py-4 px-6 font-bold text-center">Puntaje</th>
                    <th className="py-4 px-6 font-bold text-center">Nota Final</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/30">
                  {resultados.map((resultado) => (
                    <tr key={resultado.id} className="hover:bg-white/40 transition-colors">
                      <td className="py-4 px-6">
                        <span className="font-bold text-stone-800 block">{resultado.alumnos.nombre}</span>
                        <span className="text-xs text-stone-500 font-mono">{resultado.alumnos.rut}</span>
                      </td>
                      <td className="py-4 px-6 text-center text-sm text-stone-600">
                        {new Date(resultado.entregado_at).toLocaleDateString()} {new Date(resultado.entregado_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </td>
                      <td className="py-4 px-6 text-center text-sm font-bold text-stone-600">
                        {resultado.puntaje_obtenido} pts
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className={`inline-flex items-center justify-center px-4 py-1.5 rounded-xl font-bold ${
                          resultado.nota >= 4.0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {resultado.nota.toFixed(1)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
