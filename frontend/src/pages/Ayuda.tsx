import React from 'react';
import { 
  BookOpen, Users, GraduationCap, Key, FileText, 
  Mail, Info, ArrowLeft, Layers, UserPlus, 
  BarChart3, MessageCircle, Eye, Download, ClipboardCheck,
  Unlock
} from 'lucide-react';
import { Link } from 'react-router-dom';
import fondoImg from '../assets/Fondo.png';

const Ayuda = () => {
  return (
    <div 
      className="min-h-screen flex flex-col items-center p-4 relative"
      style={{
        backgroundImage: `url(${fondoImg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed'
      }}
    >
      {/* Capa oscura (Overlay) */}
      <div className="absolute inset-0 bg-stone-900/40 z-0"></div>

      <div className="z-10 w-full flex flex-col items-center pt-12 sm:pt-16 pb-12 max-w-5xl mx-auto">
        
        {/* Botón Volver */}
        <div className="w-full mb-6">
          <Link to="/" className="inline-flex items-center gap-2 text-[#fcf9f2]/80 hover:text-white transition-colors text-sm font-semibold drop-shadow-md">
            <ArrowLeft className="w-4 h-4" />
            Volver al inicio
          </Link>
        </div>

        {/* Encabezado */}
        <div className="text-center mb-10">
          <div className="flex justify-center mb-4">
            <div className="bg-[#8b7355] p-3.5 rounded-2xl shadow-lg border border-white/10">
              <BookOpen className="h-8 w-8 text-[#fcf9f2]" />
            </div>
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-[#fcf9f2] mb-3 tracking-tight drop-shadow-md">
            Guía de Uso Completa
          </h1>
          <p className="text-base text-stone-200 max-w-xl mx-auto drop-shadow">
            Descubre todas las herramientas que nuestra plataforma LMS ofrece para gestionar tu entorno educativo de forma profesional.
          </p>
        </div>

        {/* Nota para Reclutadores */}
        <div className="w-full bg-stone-900/60 backdrop-blur-md border-l-4 border-[#8b7355] p-5 sm:p-6 rounded-r-2xl shadow-xl mb-6 border-y border-r border-white/5">
          <div className="flex items-center mb-3">
            <Info className="text-[#8b7355] w-6 h-6 mr-3" />
            <h3 className="text-[#fcf9f2] font-bold text-lg tracking-wide">Nota para Reclutadores</h3>
          </div>
          <p className="text-stone-300 text-sm md:text-base leading-relaxed">
            Esta plataforma es un LMS (Learning Management System) Full-Stack. Destaca por su sistema de autenticación dual (usuarios regulares vs acceso esporádico por PIN automatizado), visores de archivos dinámicos, sistema de métricas y evaluaciones, mensajería en tiempo real y arquitectura de base de datos relacional segura (RLS en Supabase).
          </p>
        </div>

        {/* Cuentas de Demostración */}
        <div className="w-full bg-[#8b7355]/10 backdrop-blur-md border border-[#8b7355]/30 p-6 sm:p-8 rounded-3xl shadow-lg mb-12 flex flex-col md:flex-row gap-6 justify-between items-center">
          <div className="flex items-center gap-4 md:w-1/3">
            <div className="bg-[#8b7355]/20 p-3 rounded-xl">
              <Unlock className="text-[#8b7355] w-8 h-8" />
            </div>
            <div>
              <h3 className="text-[#fcf9f2] font-bold text-lg">Cuentas de Prueba</h3>
              <p className="text-stone-300 text-sm mt-1">Explora las funcionalidades desde ambos roles.</p>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-2/3">
            {/* Credenciales Profesor */}
            <div className="bg-stone-900/60 p-4 rounded-2xl border border-white/10 flex-1 relative overflow-hidden group hover:border-[#8b7355]/50 transition-colors">
              <div className="absolute top-0 right-0 bg-[#8b7355] text-white text-[10px] font-bold px-2 py-1 rounded-bl-lg">
                VISTA PROFESOR
              </div>
              <Users className="w-5 h-5 text-[#8b7355] mb-2" />
              <p className="text-stone-400 text-xs mb-1">Usuario / Email:</p>
              <p className="text-[#fcf9f2] text-sm font-mono mb-2">profesor@ejemplo.cl</p>
              <p className="text-stone-400 text-xs mb-1">Contraseña:</p>
              <p className="text-[#fcf9f2] text-sm font-mono">ejemplo1</p>
            </div>

            {/* Credenciales Alumno */}
            <div className="bg-stone-900/60 p-4 rounded-2xl border border-white/10 flex-1 relative overflow-hidden group hover:border-[#8b7355]/50 transition-colors">
              <div className="absolute top-0 right-0 bg-[#8b7355] text-white text-[10px] font-bold px-2 py-1 rounded-bl-lg">
                VISTA ALUMNO
              </div>
              <GraduationCap className="w-5 h-5 text-[#8b7355] mb-2" />
              <p className="text-stone-400 text-xs mb-1">RUT:</p>
              <p className="text-[#fcf9f2] text-sm font-mono mb-2">12.345.678-9</p>
              <p className="text-stone-400 text-xs mb-1">Contraseña:</p>
              <p className="text-[#fcf9f2] text-sm font-mono">1234</p>
            </div>
          </div>
        </div>

        {/* --- SECCIÓN PROFESOR --- */}
        <div className="w-full bg-[#e8dccb]/85 backdrop-blur-sm rounded-3xl shadow-xl border border-[#e8dcc4] p-6 sm:p-10 mb-8 hover:shadow-2xl transition-all">
          <div className="flex items-center mb-6 border-b border-[#8b7355]/20 pb-4">
            <div className="bg-[#8b7355]/20 w-14 h-14 rounded-xl flex items-center justify-center mr-5">
              <Users className="h-7 w-7 text-[#8b7355]" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-stone-800">Portal de Profesores</h2>
              <p className="text-stone-600 text-sm mt-1">
                Gestión integral de currículum, alumnos, material y evaluaciones.
              </p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="bg-[#8b7355]/10 p-2.5 rounded-lg text-[#8b7355]">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-stone-800 text-base">Estructuración de Clases</h4>
                  <p className="text-stone-600 text-sm mt-1 leading-relaxed">Crea un nuevo ramo y organízalo lógicamente creando <strong>Unidades</strong>. Sube material educativo en distintos formatos (PDF, imágenes, documentos) directamente a cada unidad.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="bg-[#8b7355]/10 p-2.5 rounded-lg text-[#8b7355]">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-stone-800 text-base">Gestión Dual de Alumnos</h4>
                  <p className="text-stone-600 text-sm mt-1 leading-relaxed">Inscribe <strong>alumnos regulares</strong> creándoles un usuario y asignándoles acceso directo a los ramos, o genera un <strong>PIN automático de 4 dígitos</strong> para invitar a alumnos esporádicos sin necesidad de registro.</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="bg-[#8b7355]/10 p-2.5 rounded-lg text-[#8b7355]">
                  <ClipboardCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-stone-800 text-base">Evaluaciones y Métricas</h4>
                  <p className="text-stone-600 text-sm mt-1 leading-relaxed">Crea pruebas de evaluación para medir el aprendizaje. Accede a un panel de <strong>métricas de avance</strong> para hacer seguimiento detallado del rendimiento de tu clase.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="bg-[#8b7355]/10 p-2.5 rounded-lg text-[#8b7355]">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-stone-800 text-base">Mensajería Directa</h4>
                  <p className="text-stone-600 text-sm mt-1 leading-relaxed">Mantén comunicación fluida a través del sistema de mensajería interna, resolviendo dudas de los alumnos de forma centralizada y segura.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* --- SECCIÓN ALUMNO --- */}
        <div className="w-full bg-[#e8dccb]/85 backdrop-blur-sm rounded-3xl shadow-xl border border-[#e8dcc4] p-6 sm:p-10 mb-10 hover:shadow-2xl transition-all">
          <div className="flex items-center mb-6 border-b border-[#8b7355]/20 pb-4">
            <div className="bg-[#8b7355]/20 w-14 h-14 rounded-xl flex items-center justify-center mr-5">
              <GraduationCap className="h-7 w-7 text-[#8b7355]" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-stone-800">Portal de Alumnos</h2>
              <p className="text-stone-600 text-sm mt-1">
                Entorno de aprendizaje intuitivo, visualización de contenido y seguimiento.
              </p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="bg-[#8b7355]/10 p-2.5 rounded-lg text-[#8b7355]">
                  <Key className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-stone-800 text-base">Acceso Flexible</h4>
                  <p className="text-stone-600 text-sm mt-1 leading-relaxed">Ingresa con tu usuario asignado para ver todos tus ramos, o utiliza un enlace rápido y un <strong>PIN de acceso</strong> si eres un estudiante invitado a una clase específica.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="bg-[#8b7355]/10 p-2.5 rounded-lg text-[#8b7355]">
                  <Eye className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-stone-800 text-base">Visores Personalizados</h4>
                  <p className="text-stone-600 text-sm mt-1 leading-relaxed">No necesitas salir de la plataforma para estudiar. Disfruta de <strong>visores adaptados al formato del material</strong> (documentos, imágenes, etc.) para una lectura cómoda.</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="bg-[#8b7355]/10 p-2.5 rounded-lg text-[#8b7355]">
                  <Download className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-stone-800 text-base">Descargas y Evaluaciones</h4>
                  <p className="text-stone-600 text-sm mt-1 leading-relaxed">Descarga el material para estudiar offline. Además, realiza las <strong>pruebas de evaluación</strong> programadas por el profesor y revisa tus propios resultados.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="bg-[#8b7355]/10 p-2.5 rounded-lg text-[#8b7355]">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-stone-800 text-base">Soporte y Contacto</h4>
                  <p className="text-stone-600 text-sm mt-1 leading-relaxed">Comunícate directamente con tu profesor a través del sistema de mensajes integrado ante cualquier duda con el material o las evaluaciones.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sección de Soporte / Ayuda General */}
        <div className="w-full bg-stone-900/50 backdrop-blur-sm rounded-3xl p-8 text-center shadow-xl border border-white/10">
          <div className="flex justify-center mb-4">
            <Mail className="w-10 h-10 text-[#fcf9f2]/80" />
          </div>
          <h3 className="text-2xl font-bold text-[#fcf9f2] mb-3">¿Problemas con la plataforma?</h3>
          <p className="text-stone-300 text-sm mb-6 max-w-2xl mx-auto">
            Si encuentras algún error técnico, tienes problemas con tu usuario o quieres contactar al administrador del sistema, utiliza nuestro formulario integrado.
          </p>
          <Link 
            to="/contacto" 
            className="inline-block bg-[#8b7355] hover:bg-[#766248] text-white font-semibold py-3 px-8 rounded-xl transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
          >
            Ir al Formulario de Contacto
          </Link>
        </div>

      </div>
    </div>
  );
};

export default Ayuda;