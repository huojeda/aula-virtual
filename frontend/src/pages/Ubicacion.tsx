import { ArrowLeft, MapPin, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import fondoImg from '../assets/Fondo.png';

export default function Ubicacion() {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4 relative" style={{ backgroundImage: `url(${fondoImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="z-10 w-full max-w-3xl">
        <div className="mb-6">
          <Link to="/" className="inline-flex items-center text-stone-200 hover:text-white transition-colors text-sm font-medium">
            <ArrowLeft className="h-4 w-4 mr-2" /> Volver al inicio
          </Link>
        </div>
        <div className="bg-[#fcf9f2]/50 backdrop-blur-md rounded-3xl shadow-2xl border border-[#e8dcc4] p-8">
          <h2 className="text-3xl font-bold text-[#8b7355] mb-8 text-center flex items-center justify-center gap-3">
            <MapPin className="h-8 w-8" /> Nuestra Ubicación
          </h2>
          <div className="flex flex-col md:flex-row gap-8 items-center">
            <div className="w-full md:w-1/2 bg-stone-200 rounded-2xl overflow-hidden shadow-inner h-[250px] relative border border-stone-300">
              {/* Puedes cambiar la url del src por el iframe de Google Maps de tu ubicación real */}
              <iframe 
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3329.4921676643214!2d-70.64827000000001!3d-33.43641!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9662c5a2c2b3dc95%3A0xc6a82b4da36c3489!2sPlaza%20de%20Armas%20de%20Santiago!5e0!3m2!1ses-419!2scl!4v1700000000000!5m2!1ses-419!2scl" 
                width="100%" 
                height="100%" 
                style={{ border: 0 }} 
                allowFullScreen={false} 
                loading="lazy" 
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0"
              ></iframe>
            </div>
            <div className="w-full md:w-1/2 space-y-6 text-stone-600 text-lg">
              <div className="flex items-start gap-4">
                <div className="bg-[#e8dccb] p-3 rounded-xl text-[#8b7355] shrink-0">
                  <MapPin className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-bold text-stone-800">Sede Principal</p>
                  <p>Av. Libertador Bernardo O'Higgins 1234<br/>Santiago, Chile</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="bg-[#e8dccb] p-3 rounded-xl text-[#8b7355] shrink-0">
                  <Clock className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-bold text-stone-800">Horario de Atención</p>
                  <p>Lunes a Viernes<br/>09:00 - 18:00 hrs</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
