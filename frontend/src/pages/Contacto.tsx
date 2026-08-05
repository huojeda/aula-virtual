import { useState } from 'react';
import { ArrowLeft, Mail, Phone, Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import fondoImg from '../assets/Fondo.png';
import { supabase } from '../lib/supabase';

export default function Contacto() {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [mensaje, setMensaje] = useState('');
  
  const [cargando, setCargando] = useState(false);
  const [estadoEnvio, setEstadoEnvio] = useState<'idle' | 'enviado' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCargando(true);
    setEstadoEnvio('idle');

    try {
      // 1. Guardamos el mensaje en Supabase como respaldo (tu código original)
      const { error: supabaseError } = await supabase
        .from('mensajes_contacto')
        .insert([{ nombre, email, mensaje }]);

      if (supabaseError) throw supabaseError;

      // 2. ENVIAMOS EL CORREO usando el método exacto que te dio Web3Forms
      const formData = new FormData();
      formData.append("access_key", "deda2e7b-eb20-467f-a4ac-22d4a41b3de5"); // Tu llave real
      formData.append("name", nombre);
      formData.append("email", email);
      formData.append("message", mensaje);
      // Extras opcionales para que el correo se vea más profesional:
      formData.append("subject", `Nuevo mensaje de Aula Virtual de: ${nombre}`);
      formData.append("from_name", "Portal Aula Virtual");

      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData
      });

      const data = await response.json();
      
      if (!data.success) {
        throw new Error("Error al enviar el correo con Web3Forms");
      }

      // 3. Si todo sale bien, limpiamos el formulario y mostramos éxito
      setEstadoEnvio('enviado');
      setNombre('');
      setEmail('');
      setMensaje('');
    } catch (error) {
      console.error('Error enviando mensaje:', error);
      setEstadoEnvio('error');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4 relative" style={{ backgroundImage: `url(${fondoImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="z-10 w-full max-w-2xl my-8">
        <div className="mb-6">
          <Link to="/" className="inline-flex items-center text-stone-200 hover:text-white transition-colors text-sm font-medium">
            <ArrowLeft className="h-4 w-4 mr-2" /> Volver al inicio
          </Link>
        </div>
        <div className="bg-[#fcf9f2]/50 backdrop-blur-md rounded-3xl shadow-2xl border border-[#e8dcc4] p-8 md:p-10">
          <h2 className="text-3xl font-bold text-[#8b7355] mb-2 text-center">Contáctanos</h2>
          <p className="text-stone-500 text-center mb-8">Envíanos un mensaje y te responderemos a la brevedad.</p>
          
          {/* Alertas de Éxito y Error */}
          {estadoEnvio === 'enviado' && (
            <div className="mb-6 flex items-start bg-emerald-50 p-4 rounded-2xl border border-emerald-200 animate-in fade-in zoom-in duration-300">
              <CheckCircle2 className="h-6 w-6 text-emerald-500 mr-3 shrink-0" />
              <div>
                <h4 className="font-bold text-emerald-800">¡Mensaje enviado!</h4>
                <p className="text-sm text-emerald-600 mt-0.5">Hemos recibido tu consulta, nos pondremos en contacto contigo pronto.</p>
              </div>
            </div>
          )}

          {estadoEnvio === 'error' && (
            <div className="mb-6 flex items-start bg-red-50 p-4 rounded-2xl border border-red-200 animate-in fade-in zoom-in duration-300">
              <AlertCircle className="h-6 w-6 text-red-500 mr-3 shrink-0" />
              <div>
                <h4 className="font-bold text-red-800">Error al enviar</h4>
                <p className="text-sm text-red-600 mt-0.5">Ocurrió un problema de conexión. Por favor, intenta de nuevo más tarde.</p>
              </div>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-bold text-stone-700 mb-2">Nombre Completo</label>
              <input 
                type="text" required disabled={cargando} value={nombre} onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej: Juan Pérez" 
                className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-white/50 focus:ring-2 focus:ring-[#8b7355] focus:border-[#8b7355] outline-none transition-all disabled:opacity-50" 
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-stone-700 mb-2">Correo Electrónico</label>
              <input 
                type="email" required disabled={cargando} value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="juan@ejemplo.com" 
                className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-white/50 focus:ring-2 focus:ring-[#8b7355] focus:border-[#8b7355] outline-none transition-all disabled:opacity-50" 
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-stone-700 mb-2">Mensaje</label>
              <textarea 
                rows={4} required disabled={cargando} value={mensaje} onChange={(e) => setMensaje(e.target.value)}
                placeholder="¿En qué podemos ayudarte?" 
                className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-white/50 focus:ring-2 focus:ring-[#8b7355] focus:border-[#8b7355] outline-none transition-all resize-none disabled:opacity-50"
              ></textarea>
            </div>
            <button 
              type="submit" disabled={cargando}
              className="w-full bg-[#8b7355] hover:bg-[#766248] text-white font-bold py-3.5 px-4 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 mt-2 disabled:opacity-70"
            >
              {cargando ? (
                <><Loader2 className="h-5 w-5 animate-spin" /> Enviando...</>
              ) : (
                <><Send className="h-5 w-5" /> Enviar Mensaje</>
              )}
            </button>
          </form>
          
          <div className="mt-8 pt-6 border-t border-stone-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 text-stone-600 bg-white p-3 rounded-xl border border-stone-200 shadow-sm">
               <Phone className="h-5 w-5 text-[#8b7355]" />
               <span className="text-sm font-bold">+569 9109 6576</span>
            </div>
            <div className="flex items-center gap-3 text-stone-600 bg-white p-3 rounded-xl border border-stone-200 shadow-sm">
               <Mail className="h-5 w-5 text-[#8b7355]" />
               <span className="text-sm font-bold truncate">eli.ojeda.p@icloud.com</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}