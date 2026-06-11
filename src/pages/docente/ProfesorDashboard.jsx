import { useAuth } from "../../context/AuthContext"
import { useNavigate } from "react-router-dom"
import { ChalkboardTeacher, SignOut, ClipboardText } from "@phosphor-icons/react"
import { useEffect } from "react"

export default function ProfesorDashboard() {
  const { currentProfesor, logoutAll } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!currentProfesor) navigate("/profesor")
  }, [currentProfesor])

  const handleLogout = () => {
    logoutAll()
    navigate("/profesor")
  }

  if (!currentProfesor) return null

  return (
    <div className="fade-in max-w-5xl mx-auto">

      {/* Header del profesor */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border mb-6 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
            <ChalkboardTeacher size={32} />
          </div>
          <div>
            <h2 className="font-bold text-xl text-slate-800">{currentProfesor.nombre}</h2>
            <p className="text-sm text-slate-500">{currentProfesor.departamento}</p>
            <p className="font-mono text-blue-600 font-bold tracking-widest">{currentProfesor.nomina}</p>
          </div>
        </div>
        <button onClick={handleLogout}
          className="text-red-400 text-sm font-medium hover:text-red-600 transition flex items-center gap-1">
          <SignOut size={16} /> Cerrar Sesión
        </button>
      </div>

      {/* Acciones principales */}
      <div className="grid md:grid-cols-2 gap-6 mb-6">

        {/* Pasar lista */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border hover:shadow-md transition">
          <div className="w-12 h-12 bg-green-100 text-green-700 rounded-lg flex items-center justify-center mb-4">
            <ClipboardText size={24} />
          </div>
          <h3 className="font-bold text-lg mb-2">Pasar Lista</h3>
          <p className="text-gray-500 text-sm mb-4">Inicia una sesión de asistencia escaneando los QR de tus alumnos.</p>
          <button onClick={() => navigate("/profesor/lista")}
            className="w-full bg-green-700 hover:bg-green-800 text-white font-bold py-3 rounded-xl transition">
            Iniciar Sesión de Asistencia
          </button>
        </div>

        {/* Mis clases */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border hover:shadow-md transition">
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mb-4">
            <ChalkboardTeacher size={24} />
          </div>
          <h3 className="font-bold text-lg mb-2">Mis Clases</h3>
          <p className="text-gray-500 text-sm mb-4">Consulta tus grupos y horarios asignados.</p>
          <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition">
            Ver Mis Clases
          </button>
        </div>
      </div>

    </div>
  )
}