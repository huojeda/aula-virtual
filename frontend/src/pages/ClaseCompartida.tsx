import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom'; 
import { Lock, FileText, Unlock, AlertCircle, ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabase'; 
import fondoImg from '../assets/Fondo.png';

export default function ClaseCompartida() {
  const { token } = useParams();
  const navigate = useNavigate();
  
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    try {
      const pinBuscado = pin.toUpperCase().trim();

      // 1. Buscamos primero si el PIN pertenece a una UNIDAD
      const { data: unidad, error: errUnidad } = await supabase
        .from('unidades')
        .select('id, titulo')
        .eq('pin', pinBuscado)
        .maybeSingle();

      if (unidad) {
        sessionStorage.setItem(`acceso_concedido_unidad_${unidad.id}`, 'true');
        navigate(`/compartido/unidad/${unidad.id}`);
        return; 
      }

      // 2. Buscamos si el PIN pertenece a un RAMO completo
      const { data: ramo, error: errRamo } = await supabase
        .from('ramos')
        .select('id, nombre')
        .eq('pin', pinBuscado)
        .maybeSingle();

      if (ramo) {
        sessionStorage.setItem(`acceso_concedido_ramo_${ramo.id}`, 'true');
        navigate(`/compartido/ramo/${ramo.id}`);
        return;
      }

      // 3. Si no entró en ninguno, el PIN no existe
      throw new Error('El PIN ingresado es incorrecto o el material ya no está disponible.');

    } catch (err: any) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div 
      className="min-h-screen flex flex-col justify-center items-center p-4 relative"
      style={{
        backgroundImage: `url(${fondoImg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="absolute inset-0 bg-stone-900/10 z-0"></div>

      <div className="z-10 w-full max-w-sm">
        
        
        <div className="mb-6">
          <Link to="/acceso-alumno" className="inline-flex items-center text-stone-300 hover:text-white transition-colors text-sm font-medium">
            <ArrowLeft className="h-4 w-4 mr-2"/>
            Volver al acceso
          </Link>
        </div>

        
        <div className="bg-[#fcf9f2]/95 backdrop-blur-sm rounded-3xl shadow-2xl border border-[#e8dcc4] p-8 text-center">
          
          <div className="inline-flex bg-[#8b7355]/20 p-4 rounded-full mb-4 relative">
            <Lock className="h-8 w-8 text-[#8b7355]"/>
            <div className="absolute -bottom-1 -right-1 bg-[#fcf9f2] rounded-full p-1 border border-[#e8dcc4]">
              <FileText className="h-4 w-4 text-stone-500"/>
            </div>
          </div>
          
          <h2 className="text-xl font-bold text-stone-800">Material Protegido</h2>
          <p className="text-stone-500 text-sm mt-2 mb-6 leading-relaxed">
            Esta clase requiere un PIN de 4 dígitos proporcionado por tu profesor.
          </p>

          
          {error && (
            <div className="mb-6 flex items-start bg-red-50 p-3 rounded-lg border border-red-200">
              <AlertCircle className="h-5 w-5 text-red-500 mr-2 flex-shrink-0 mt-0.5"/>
              <p className="text-sm text-red-600 text-left">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <input
                type="text"
                maxLength={4} 
                required
                value={pin}
                onChange={(e) => setPin(e.target.value.toUpperCase().trim())} 
                className="block w-32 mx-auto text-center text-3xl tracking-widest py-3 border-2 border-stone-300 rounded-2xl bg-white/50 text-stone-800 placeholder-stone-300 focus:outline-none focus:ring-0 focus:border-[#8b7355] transition-all"
                placeholder="••••"
                disabled={cargando}
              />
            </div>

            <button
              type="submit"
              disabled={cargando || pin.length < 4}
              className={`w-full bg-[#8b7355] hover:bg-[#766248] text-white font-bold py-3 px-4 rounded-xl transition-all shadow-md hover:shadow-lg flex justify-center items-center group ${
                (cargando || pin.length < 4) ? 'opacity-70 cursor-not-allowed' : ''
              }`}
            >
              {cargando ? (
                'Verificando...'
              ) : (
                <>
                  <Unlock className="h-5 w-5 mr-2 group-hover:scale-110 transition-transform"/>
                  Desbloquear Material
                </>
              )}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}