import { useState, useEffect } from 'react';
import { KeyRound, CheckCircle2, AlertCircle, Save, User, Eye, EyeOff } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function Configuracion() {
  const [tipoUsuario, setTipoUsuario] = useState<'profesor' | 'alumno' | null>(null);
  const [datosUsuario, setDatosUsuario] = useState<any>(null);

  const [passwordActual, setPasswordActual] = useState('');
  const [nuevaPassword, setNuevaPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');
  
  const [mostrarActual, setMostrarActual] = useState(false);
  const [mostrarNueva, setMostrarNueva] = useState(false);
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false);
  
  const [guardando, setGuardando] = useState(false);
  const [mensajeExito, setMensajeExito] = useState('');
  const [errorForm, setErrorForm] = useState('');

  useEffect(() => {
    const verificarSesion = async () => {
      const alumnoGuardado = localStorage.getItem('alumnoActivo');
      if (alumnoGuardado) {
        setTipoUsuario('alumno'); setDatosUsuario(JSON.parse(alumnoGuardado)); return;
      }
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setTipoUsuario('profesor'); setDatosUsuario({ email: user.email, nombre: user.user_metadata?.nombre || 'Profesor' }); return;
      }
    };
    verificarSesion();
  }, []);

  const handleCambiarPassword = async (e: React.FormEvent) => {
    e.preventDefault(); setErrorForm(''); setMensajeExito('');
    if (nuevaPassword.length < 4) return setErrorForm('La nueva contraseña debe tener al menos 4 caracteres.');
    if (nuevaPassword !== confirmarPassword) return setErrorForm('Las contraseñas nuevas no coinciden.');
    setGuardando(true);

    try {
      if (tipoUsuario === 'alumno') {
        if (passwordActual !== datosUsuario.password) throw new Error('La contraseña actual es incorrecta.');
        const { error } = await supabase.from('alumnos').update({ password: nuevaPassword }).eq('id', datosUsuario.id);
        if (error) throw new Error('Error al conectar con la base de datos.');
        const alumnoActualizado = { ...datosUsuario, password: nuevaPassword };
        localStorage.setItem('alumnoActivo', JSON.stringify(alumnoActualizado));
        setDatosUsuario(alumnoActualizado);
      } else if (tipoUsuario === 'profesor') {
        const { error } = await supabase.auth.updateUser({ password: nuevaPassword });
        if (error) throw new Error(error.message);
      }
      setMensajeExito('¡Contraseña actualizada exitosamente!');
      setPasswordActual(''); setNuevaPassword(''); setConfirmarPassword('');
      setMostrarActual(false); setMostrarNueva(false); setMostrarConfirmar(false);
    } catch (err: any) { setErrorForm(err.message); } finally { setGuardando(false); }
  };

  if (!datosUsuario) return <div className="p-8 text-center text-stone-400">Cargando...</div>;

  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto w-full animate-in fade-in duration-300">
      
      <div className="bg-[#e8dccb]/90 backdrop-blur-md rounded-3xl shadow-xl border border-[#e8dcc4] p-6 mb-8 flex items-center gap-5">
        <div className="w-16 h-16 bg-stone-800 rounded-full flex items-center justify-center text-[#8b7355] border-4 border-white/50 shrink-0">
          <User className="h-8 w-8" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-stone-800 capitalize">{datosUsuario?.nombre}</h2>
          <p className="text-sm text-stone-600 font-medium mt-0.5">
            Rol: {tipoUsuario === 'profesor' ? 'Profesor / Administrador' : 'Estudiante'}
          </p>
        </div>
      </div>

      <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xl border border-stone-200 p-6 md:p-8">
        <div className="flex items-center gap-3 mb-6 border-b border-stone-200 pb-4">
          <div className="bg-stone-100 p-2.5 rounded-xl"><KeyRound className="h-5 w-5 text-stone-700" /></div>
          <h2 className="text-xl font-bold text-stone-800">Cambiar Contraseña</h2>
        </div>

        {errorForm && <div className="mb-6 flex items-start bg-red-50 p-4 rounded-xl border border-red-200"><AlertCircle className="h-5 w-5 text-red-500 mr-2 shrink-0 mt-0.5" /><p className="text-sm text-red-700 font-medium">{errorForm}</p></div>}
        {mensajeExito && <div className="mb-6 flex items-start bg-emerald-50 p-4 rounded-xl border border-emerald-200"><CheckCircle2 className="h-5 w-5 text-emerald-500 mr-2 shrink-0 mt-0.5" /><p className="text-sm text-emerald-700 font-medium">{mensajeExito}</p></div>}

        <form onSubmit={handleCambiarPassword} className="space-y-5 max-w-md">
          {tipoUsuario === 'alumno' && (
            <div>
              <label className="block text-sm font-bold text-stone-700 mb-1.5">Contraseña Actual</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><KeyRound className="h-5 w-5 text-stone-400" /></div>
                <input type={mostrarActual ? "text" : "password"} required value={passwordActual} onChange={(e) => setPasswordActual(e.target.value)} disabled={guardando} className="block w-full pl-10 pr-12 py-2.5 border border-stone-300 rounded-xl bg-stone-50 focus:ring-2 focus:ring-[#8b7355]" placeholder="••••••••" />
                <button type="button" onClick={() => setMostrarActual(!mostrarActual)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-stone-400 hover:text-[#8b7355]">{mostrarActual ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}</button>
              </div>
            </div>
          )}
          <div>
            <label className="block text-sm font-bold text-stone-700 mb-1.5">Nueva Contraseña</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><KeyRound className="h-5 w-5 text-stone-400" /></div>
              <input type={mostrarNueva ? "text" : "password"} required value={nuevaPassword} onChange={(e) => setNuevaPassword(e.target.value)} disabled={guardando} className="block w-full pl-10 pr-12 py-2.5 border border-stone-300 rounded-xl bg-stone-50 focus:ring-2 focus:ring-[#8b7355]" placeholder="••••••••" />
              <button type="button" onClick={() => setMostrarNueva(!mostrarNueva)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-stone-400 hover:text-[#8b7355]">{mostrarNueva ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}</button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-stone-700 mb-1.5">Confirmar Nueva Contraseña</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><KeyRound className="h-5 w-5 text-stone-400" /></div>
              <input type={mostrarConfirmar ? "text" : "password"} required value={confirmarPassword} onChange={(e) => setConfirmarPassword(e.target.value)} disabled={guardando} className="block w-full pl-10 pr-12 py-2.5 border border-stone-300 rounded-xl bg-stone-50 focus:ring-2 focus:ring-[#8b7355]" placeholder="••••••••" />
              <button type="button" onClick={() => setMostrarConfirmar(!mostrarConfirmar)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-stone-400 hover:text-[#8b7355]">{mostrarConfirmar ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}</button>
            </div>
          </div>
          <div className="pt-4">
            <button type="submit" disabled={guardando} className="w-full bg-[#8b7355] hover:bg-[#766248] text-white font-bold py-3 px-4 rounded-xl flex justify-center items-center gap-2 disabled:opacity-70 shadow-md">
              {guardando ? 'Guardando...' : <><Save className="h-5 w-5" /> Guardar Contraseña</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}