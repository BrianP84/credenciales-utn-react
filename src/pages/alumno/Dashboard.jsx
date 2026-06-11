import { useAuth } from "../../context/AuthContext"
import { useNavigate } from "react-router-dom"
import { SignOut, CalendarBlank, ClipboardText, IdentificationCard } from "@phosphor-icons/react"
import { useEffect } from "react"

export default function Dashboard() {
  const { currentStudent, logoutAll } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!currentStudent) navigate("/login")
  }, [currentStudent])

  const handleLogout = () => {
    logoutAll()
    navigate("/login")
  }

  if (!currentStudent) return null

  return (
    <div className="fade-in max-w-5xl mx-auto">

      {/* Header del alumno */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border mb-6 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <img src={currentStudent.foto} className="w-16 h-16 rounded-full object-cover border-2 border-green-200" />
          <div>
            <h2 className="font-bold text-xl text-slate-800">{currentStudent.nombre}</h2>
            <p className="text-sm text-slate-500">{currentStudent.carrera}</p>
            <p className="font-mono text-green-700 font-bold tracking-widest">{currentStudent.matricula}</p>
          </div>
        </div>
        <button onClick={handleLogout}
          className="text-red-400 text-sm font-medium hover:text-red-600 transition flex items-center gap-1">
          <SignOut size={16} /> Cerrar Sesión
        </button>
      </div>

      {/* Grid: Horario + QR */}
      <div className="grid lg:grid-cols-3 gap-6 mb-6 items-start">

        {/* Horario semanal */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border">
          <div className="p-5 border-b flex items-center justify-between flex-wrap gap-3">
            <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
              <CalendarBlank size={20} className="text-green-600" /> Mi Horario Semanal
            </h3>
          </div>
          <div className="p-5">
            <div className="flex justify-center py-10">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-green-600"></div>
            </div>
          </div>
        </div>

        {/* Tarjeta QR */}
        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-4 text-white text-center">
            <IdentificationCard size={24} className="text-green-400 mb-1 mx-auto" />
            <h3 className="font-bold text-sm leading-tight">Mi Credencial QR</h3>
            <p className="text-slate-400 text-[10px] mt-0.5">Muéstrala al profesor para registrar asistencia</p>
          </div>
          <div className="p-5 flex flex-col items-center gap-4">
            <div className="bg-white p-3 rounded-xl border-2 border-slate-100 shadow-inner">
              <div className="w-40 h-40 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-400"></div>
              </div>
            </div>
            <div className="text-center w-full">
              <p className="font-bold text-slate-800 text-sm">{currentStudent.nombre}</p>
              <p className="font-mono text-green-700 font-bold text-lg tracking-widest mt-1">{currentStudent.matricula}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">{currentStudent.carrera}</p>
            </div>
            <button className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl transition text-sm flex items-center justify-center gap-2">
              Descargar QR
            </button>
          </div>
        </div>
      </div>

      {/* Faltas */}
      <div className="bg-white rounded-2xl shadow-sm border mb-6">
        <div className="p-5 border-b flex items-center gap-2">
          <ClipboardText size={20} className="text-red-500" />
          <h3 className="font-bold text-lg text-slate-800">Mis Asistencias y Faltas</h3>
        </div>
        <div className="p-5">
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-400"></div>
          </div>
        </div>
      </div>

    </div>
  )
}