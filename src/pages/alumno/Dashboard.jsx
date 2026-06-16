import { useAuth } from "../../context/AuthContext"
import { useNavigate } from "react-router-dom"
import { SignOut, CalendarBlank, ClipboardText, IdentificationCard, DownloadSimple, CheckCircle, Clock, XCircle } from "@phosphor-icons/react"
import { useEffect, useState, useRef } from "react"
import { db } from "../../firebase/config"
import { collection, getDocs, query, where } from "firebase/firestore"
import QRCode from "qrcode"

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes']
const COLORES = [
  'bg-blue-100 text-blue-800 border-blue-200',
  'bg-purple-100 text-purple-800 border-purple-200',
  'bg-emerald-100 text-emerald-800 border-emerald-200',
  'bg-amber-100 text-amber-800 border-amber-200',
  'bg-rose-100 text-rose-800 border-rose-200',
  'bg-cyan-100 text-cyan-800 border-cyan-200',
]

export default function Dashboard() {
  const { currentStudent, logoutAll } = useAuth()
  const navigate = useNavigate()
  const qrCanvasRef = useRef(null)

  const [horario, setHorario] = useState(null)
  const [bloques, setBloques] = useState([])
  const [horas, setHoras] = useState([])
  const [asistencias, setAsistencias] = useState([])
  const [loadingHorario, setLoadingHorario] = useState(true)
  const [loadingAsist, setLoadingAsist] = useState(true)

  useEffect(() => {
    if (!currentStudent) { navigate("/login"); return }
    cargarHorario()
    cargarAsistencias()
    generarQR()
  }, [currentStudent])

  const cargarHorario = async () => {
    setLoadingHorario(true)
    try {
      if (!currentStudent.grupoId) { setLoadingHorario(false); return }
      const snap = await getDocs(query(
        collection(db, "horarios_grupos"),
        where("__name__", "==", currentStudent.grupoId)
      ))
      if (!snap.empty) {
        const data = snap.docs[0].data()
        setHorario(data)
        const bloquesGrupo = data.bloques || []
        setBloques(bloquesGrupo)
        const turno = data.turno || "Matutino"
        const horasGrupo = turno === "Vespertino"
          ? ['16:30', '17:20', '18:10', '19:00', '19:50', '20:40', '21:30']
          : ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00']
        setHoras(horasGrupo)
      }
    } catch (err) {
      console.error("Error cargando horario:", err)
    }
    setLoadingHorario(false)
  }

  const cargarAsistencias = async () => {
    setLoadingAsist(true)
    try {
      const snap = await getDocs(collection(db, "sesiones_asistencia"))
      const misAsistencias = []
      snap.docs.forEach(doc => {
        const sesion = doc.data()
        const registro = sesion.registros?.find(r => r.matricula === currentStudent.matricula)
        if (registro) {
          misAsistencias.push({
            id: doc.id,
            clase: sesion.clase,
            profesorNombre: sesion.profesorNombre,
            fecha: sesion.fecha,
            estado: registro.estado,
            hora: registro.hora
          })
        }
      })
      misAsistencias.sort((a, b) => b.fecha?.seconds - a.fecha?.seconds)
      setAsistencias(misAsistencias)
    } catch (err) {
      console.error("Error cargando asistencias:", err)
    }
    setLoadingAsist(false)
  }

  const generarQR = async () => {
    if (!currentStudent?.matricula || !qrCanvasRef.current) return
    try {
      await QRCode.toCanvas(qrCanvasRef.current, currentStudent.matricula, {
        width: 160, margin: 1,
        color: { dark: '#0f172a', light: '#ffffff' }
      })
    } catch (err) {
      console.error("Error generando QR:", err)
    }
  }

  useEffect(() => {
    if (currentStudent && qrCanvasRef.current) generarQR()
  }, [qrCanvasRef.current, currentStudent])

  const descargarQR = () => {
    const canvas = qrCanvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = `QR_${currentStudent.matricula}.png`
    link.href = canvas.toDataURL()
    link.click()
  }

  const handleLogout = () => { logoutAll(); navigate("/login") }

  if (!currentStudent) return null

  // Construir mapa horario
  const mapa = {}
  DIAS.forEach(d => { mapa[d] = {} })
  const materias = [...new Set(bloques.map(b => b.materia))]
  const colorMap = {}
  materias.forEach((m, i) => { colorMap[m] = COLORES[i % COLORES.length] })

  bloques.forEach(b => {
    const idx = horas.indexOf(b.hora)
    for (let i = 0; i < (b.duracion || 1); i++) {
      const h = horas[idx + i]
      if (h && mapa[b.dia]) {
        if (!mapa[b.dia][h]) mapa[b.dia][h] = []
        mapa[b.dia][h].push({ ...b, esInicio: i === 0 })
      }
    }
  })

  const puntual = asistencias.filter(a => a.estado === "puntual").length
  const retardo = asistencias.filter(a => a.estado === "retardo").length

  return (
    <div className="fade-in max-w-5xl mx-auto">

      {/* Header alumno */}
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

      {/* Stats rápidas */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-2xl border shadow-sm text-center">
          <p className="text-2xl font-bold text-green-600">{puntual}</p>
          <p className="text-xs text-slate-500 mt-1">Asistencias</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border shadow-sm text-center">
          <p className="text-2xl font-bold text-yellow-500">{retardo}</p>
          <p className="text-xs text-slate-500 mt-1">Retardos</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border shadow-sm text-center">
          <p className="text-2xl font-bold text-slate-700">{asistencias.length}</p>
          <p className="text-xs text-slate-500 mt-1">Total registros</p>
        </div>
      </div>

      {/* Grid: Horario + QR */}
      <div className="grid lg:grid-cols-3 gap-6 mb-6 items-start">

        {/* Horario semanal */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border">
          <div className="p-5 border-b flex items-center gap-2">
            <CalendarBlank size={20} className="text-green-600" />
            <h3 className="font-bold text-lg text-slate-800">Mi Horario Semanal</h3>
            {horario && <span className="text-xs font-bold bg-slate-100 text-slate-600 px-2 py-1 rounded-full ml-auto">{horario.grupo} — {horario.turno}</span>}
          </div>
          <div className="p-4 overflow-x-auto">
            {loadingHorario && (
              <div className="flex justify-center py-10">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
              </div>
            )}
            {!loadingHorario && !currentStudent.grupoId && (
              <div className="text-center py-10 text-slate-400">
                <p className="text-sm">No tienes grupo asignado aún.</p>
                <p className="text-xs mt-1">Contacta a administración.</p>
              </div>
            )}
            {!loadingHorario && currentStudent.grupoId && bloques.length === 0 && (
              <div className="text-center py-10 text-slate-400">
                <p className="text-sm">El horario de tu grupo aún no ha sido configurado.</p>
              </div>
            )}
            {!loadingHorario && bloques.length > 0 && (
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="p-2 text-left text-[10px] font-bold text-slate-500 border-b border-r w-16">Hora</th>
                    {DIAS.map(d => (
                      <th key={d} className="p-2 text-center text-[10px] font-bold text-slate-500 border-b">{d}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {horas.map(hora => (
                    <tr key={hora} className="border-b border-slate-100">
                      <td className="p-2 text-[10px] font-bold text-slate-500 border-r bg-slate-50 whitespace-nowrap">{hora}</td>
                      {DIAS.map(dia => {
                        const celdas = mapa[dia]?.[hora] || []
                        const bloque = celdas[0]
                        if (bloque && !bloque.esInicio) return null
                        return (
                          <td key={dia} className="p-1 align-top" rowSpan={bloque?.duracion || 1}>
                            {bloque ? (
                              <div className={`p-1.5 rounded-lg border text-[10px] ${colorMap[bloque.materia] || COLORES[0]}`}>
                                <p className="font-bold leading-tight">{bloque.materia}</p>
                                <p className="opacity-70 mt-0.5">{bloque.profNombre?.split(' ').slice(-1)[0]}</p>
                                {bloque.salon && <p className="opacity-60">{bloque.salon}</p>}
                              </div>
                            ) : (
                              <div className="h-10"></div>
                            )}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* QR */}
        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-4 text-white text-center">
            <IdentificationCard size={24} className="text-green-400 mb-1 mx-auto" />
            <h3 className="font-bold text-sm leading-tight">Mi Credencial QR</h3>
            <p className="text-slate-400 text-[10px] mt-0.5">Muéstrala al profesor para registrar asistencia</p>
          </div>
          <div className="p-5 flex flex-col items-center gap-4">
            <div className="bg-white p-3 rounded-xl border-2 border-slate-100 shadow-inner">
              <canvas ref={qrCanvasRef} className="w-40 h-40" />
            </div>
            <div className="text-center w-full">
              <p className="font-bold text-slate-800 text-sm">{currentStudent.nombre}</p>
              <p className="font-mono text-green-700 font-bold text-lg tracking-widest mt-1">{currentStudent.matricula}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">{currentStudent.carrera}</p>
            </div>
            <button onClick={descargarQR}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl transition text-sm flex items-center justify-center gap-2">
              <DownloadSimple size={16} /> Descargar QR
            </button>
          </div>
        </div>
      </div>

      {/* Historial de asistencias */}
      <div className="bg-white rounded-2xl shadow-sm border mb-6">
        <div className="p-5 border-b flex items-center gap-2">
          <ClipboardText size={20} className="text-blue-500" />
          <h3 className="font-bold text-lg text-slate-800">Mis Asistencias</h3>
          <span className="ml-auto text-xs font-bold bg-slate-100 text-slate-600 px-3 py-1 rounded-full">{asistencias.length} registros</span>
        </div>
        <div className="divide-y max-h-80 overflow-y-auto">
          {loadingAsist && (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
            </div>
          )}
          {!loadingAsist && asistencias.length === 0 && (
            <p className="text-center text-gray-400 py-8 text-sm">No tienes registros de asistencia aún.</p>
          )}
          {!loadingAsist && asistencias.map((a, i) => (
            <div key={i} className="flex items-center justify-between px-5 py-3 gap-2 hover:bg-slate-50">
              <div>
                <p className="font-medium text-slate-800 text-sm">{a.clase}</p>
                <p className="text-xs text-slate-400">Prof. {a.profesorNombre} — {a.hora}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-xs text-slate-400">{a.fecha?.toDate().toLocaleDateString()}</span>
                {a.estado === "puntual" ? (
                  <span className="flex items-center gap-1 text-xs font-bold text-green-700 bg-green-50 px-2 py-1 rounded-full">
                    <CheckCircle size={12} /> Puntual
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-xs font-bold text-yellow-700 bg-yellow-50 px-2 py-1 rounded-full">
                    <Clock size={12} /> Retardo
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}