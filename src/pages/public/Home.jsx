import { useNavigate } from "react-router-dom"
import { Buildings, ShieldCheck, Devices } from "@phosphor-icons/react"

export default function Home() {
  const navigate = useNavigate()

  return (
    <div className="fade-in max-w-5xl mx-auto text-center py-10">
      <div className="bg-gradient-to-br from-green-900 to-slate-900 rounded-3xl p-10 text-white shadow-2xl relative overflow-hidden">
        <div className="relative z-10">
          <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">Sistema v3.0</span>
          <h1 className="text-4xl md:text-6xl font-bold my-6">
            Control de Acceso <span className="text-green-400">Inteligente</span>
          </h1>
          <p className="text-lg text-gray-300 mb-8 max-w-2xl mx-auto">
            Plataforma segura para la gestión de identidad, control docente y asistencia académica mediante tecnología web progresiva.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button onClick={() => navigate("/registro")}
              className="bg-white/10 hover:bg-white/20 border border-white/20 text-white px-8 py-3 rounded-xl font-bold transition">
              Registrarse
            </button>
            <button onClick={() => navigate("/login")}
              className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-xl font-bold transition">
              Iniciar Sesión
            </button>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/20 rounded-full blur-3xl -mr-16 -mt-16"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl -ml-16 -mb-16"></div>
      </div>

      <div className="grid md:grid-cols-3 gap-8 mt-16 text-left">
        <div className="bg-white p-6 rounded-2xl shadow-sm border hover:shadow-md transition">
          <div className="w-12 h-12 bg-red-100 text-red-700 rounded-lg flex items-center justify-center text-2xl mb-4">
            <Buildings size={24} />
          </div>
          <h3 className="font-bold text-lg mb-2">Administración Total</h3>
          <p className="text-gray-500 text-sm">Alta de maestros, configuración de grupos y horarios dinámicos centralizados.</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border hover:shadow-md transition">
          <div className="w-12 h-12 bg-green-100 text-green-700 rounded-lg flex items-center justify-center text-2xl mb-4">
            <ShieldCheck size={24} />
          </div>
          <h3 className="font-bold text-lg mb-2">Seguridad 2FA</h3>
          <p className="text-gray-500 text-sm">Protección de identidad mediante verificación de dos pasos por correo.</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border hover:shadow-md transition">
          <div className="w-12 h-12 bg-blue-100 text-blue-700 rounded-lg flex items-center justify-center text-2xl mb-4">
            <Devices size={24} />
          </div>
          <h3 className="font-bold text-lg mb-2">Multiplataforma</h3>
          <p className="text-gray-500 text-sm">Accede desde cualquier dispositivo sin instalar nada.</p>
        </div>
      </div>
    </div>
  )
}