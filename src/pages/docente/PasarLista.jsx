import { useState, useEffect } from "react"
import { useAuth } from "../../context/AuthContext"
import { useNavigate } from "react-router-dom"
import { db } from "../../firebase/config"
import { collection, query, where, getDocs, addDoc, Timestamp } from "firebase/firestore"
import { QrCode, ArrowLeft, CheckCircle, Clock, XCircle } from "@phosphor-icons/react"

export default function PasarLista() {
  const { currentProfesor } = useAuth()
  const navigate = useNavigate()

  const [sesionActiva, setSesionActiva] = useState(false)
  const [matriculaInput, setMatriculaInput] = useState("")
  const [registros, setRegistros] = useState([])
  const [mensaje, setMensaje] = useState(null)
  const [loading, setLoading] = useState(false)
  const [tolerancia, setTolerancia] = useState(10)
  const [horaInicio, setHoraInicio] = useState(null)
  const [clases, setClases] = useState([])
  const [claseSeleccionada, setClaseSeleccionada] = useState("")

  useEffect(() => {
    if (!currentProfesor) navigate("/profesor")
    cargarClases()
  }, [currentProfesor])

  const cargarClases = async () => {
    try {
      const q = query(
        collection(db, "horarios_grupos")
      )
      const snapshot = await getDocs(q)
      const todasClases = []
      snapshot.docs.forEach(doc => {
        const data = doc.data()
        if (data.bloques) {
          data.bloques.forEach(bloque => {
            if (bloque.profId === currentProfesor.id || bloque.profNombre === currentProfesor.nombre) {
              todasClases.push({
                id: doc.id,
                grupo: data.grupo,
                materia: bloque.materia,
                dia: bloque.dia,
                hora: bloque.hora,
                salon: bloque.salon
              })
            }
          })
        }
      })
      setClases(todasClases)
    } catch (err) {
      console.error("Error cargando clases:", err)
    }
  }

  const iniciarSesion = () => {
    if (!claseSeleccionada) {
      setMensaje({ tipo: "error", texto: "Selecciona una clase primero" })
      return
    }
    setHoraInicio(new Date())
    setSesionActiva(true)
    setRegistros([])
    setMensaje({ tipo: "ok", texto: "Sesión iniciada. Escanea o ingresa matrículas." })
  }

  const terminarSesion = async () => {
    if (registros.length === 0) {
      setSesionActiva(false)
      return
    }

    try {
      await addDoc(collection(db, "sesiones_asistencia"), {
        profesorId: currentProfesor.id,
        profesorNombre: currentProfesor.nombre,
        clase: claseSeleccionada,
        horaInicio: Timestamp.fromDate(horaInicio),
        horaFin: Timestamp.fromDate(new Date()),
        toleranciaMinutos: tolerancia,
        registros: registros,
        fecha: Timestamp.fromDate(new Date())
      })
      setMensaje({ tipo: "ok", texto: `Sesión guardada con ${registros.length} registros.` })
    } catch (err) {
      setMensaje({ tipo: "error", texto: "Error al guardar sesión: " + err.message })
    }

    setSesionActiva(false)
  }

  const registrarAsistencia = async (e) => {
    e.preventDefault()
    if (!matriculaInput.trim()) return

    const matricula = matriculaInput.trim()
    setLoading(true)
    setMensaje(null)

    // Verificar si ya fue registrado
    if (registros.find(r => r.matricula === matricula)) {
      setMensaje({ tipo: "error", texto: `${matricula} ya fue registrado.` })
      setMatriculaInput("")
      setLoading(false)
      return
    }

    try {
      const q = query(
        collection(db, "students"),
        where("matricula", "==", matricula)
      )
      const snapshot = await getDocs(q)

      if (snapshot.empty) {
        setMensaje({ tipo: "error", texto: `Matrícula ${matricula} no encontrada.` })
        setMatriculaInput("")
        setLoading(false)
        return
      }

      const alumno = snapshot.docs[0].data()
      const ahora = new Date()
      const diffMinutos = (ahora - horaInicio) / 1000 / 60
      const estado = diffMinutos <= tolerancia ? "puntual" : "retardo"

      const nuevoRegistro = {
        matricula,
        nombre: alumno.nombre,
        estado,
        hora: ahora.toLocaleTimeString()
      }

      setRegistros(prev => [nuevoRegistro, ...prev])
      setMensaje({
        tipo: estado === "puntual" ? "ok" : "warn",
        texto: `${alumno.nombre} — ${estado === "puntual" ? "✓ Puntual" : "⚠ Retardo"}`
      })

    } catch (err) {
      setMensaje({ tipo: "error", texto: "Error: " + err.message })
    }

    setMatriculaInput("")
    setLoading(false)
  }

  if (!currentProfesor) return null

  return (
    <div className="fade-in max-w-3xl mx-auto">

      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => navigate("/profesor/dashboard")}
          className="text-slate-500 hover:text-slate-800 transition">
          <ArrowLeft size={24} />
        </button>
        <h2 className="text-2xl font-bold text-slate-800">Pasar Lista</h2>
      </div>

      {/* Configuración de sesión */}
      {!sesionActiva && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border mb-6">
          <h3 className="font-bold text-lg mb-4 text-slate-800">Configurar Sesión</h3>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Clase</label>
              {clases.length > 0 ? (
                <select
                  value={claseSeleccionada}
                  onChange={(e) => setClaseSeleccionada(e.target.value)}
                  className="w-full p-3 rounded-lg border bg-gray-50 focus:bg-white outline-none"
                >
                  <option value="">Selecciona una clase...</option>
                  {clases.map((c, i) => (
                    <option key={i} value={`${c.grupo} - ${c.materia}`}>
                      {c.grupo} — {c.materia} ({c.dia} {c.hora})
                    </option>
                  ))}
                </select>
              ) : (
                <div>
                  <input
                    type="text"
                    value={claseSeleccionada}
                    onChange={(e) => setClaseSeleccionada(e.target.value)}
                    placeholder="Ej: Grupo 5A - Programación Web"
                    className="w-full p-3 rounded-lg border bg-gray-50 focus:bg-white outline-none"
                  />
                  <p className="text-xs text-gray-400 mt-1">No se encontraron clases asignadas, escribe manualmente.</p>
                </div>
              )}
            </div>

            <div>
              <label className="text-xs font-bold text-gray-500 uppercase block mb-1">
                Tolerancia de retardo: <span className="text-green-700">{tolerancia} minutos</span>
              </label>
              <input
                type="range" min="5" max="20" step="5"
                value={tolerancia}
                onChange={(e) => setTolerancia(Number(e.target.value))}
                className="w-full accent-green-700"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>5 min</span><span>10 min</span><span>15 min</span><span>20 min</span>
              </div>
            </div>

            <button onClick={iniciarSesion}
              className="w-full bg-green-700 hover:bg-green-800 text-white font-bold py-3.5 rounded-xl transition flex items-center justify-center gap-2">
              <QrCode size={20} /> Iniciar Sesión de Asistencia
            </button>
          </div>
        </div>
      )}

      {/* Sesión activa */}
      {sesionActiva && (
        <>
          <div className="bg-white p-6 rounded-2xl shadow-sm border mb-4">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <div>
                <span className="text-xs font-bold bg-green-100 text-green-700 px-3 py-1 rounded-full">
                  ● Sesión Activa
                </span>
                <p className="text-sm text-slate-500 mt-1">{claseSeleccionada}</p>
              </div>
              <button onClick={terminarSesion}
                className="bg-red-500 hover:bg-red-600 text-white font-bold px-4 py-2 rounded-lg transition text-sm">
                Terminar y Guardar
              </button>
            </div>

            <form onSubmit={registrarAsistencia} className="flex gap-2">
              <input
                type="text"
                value={matriculaInput}
                onChange={(e) => setMatriculaInput(e.target.value)}
                placeholder="Matrícula o escanea QR..."
                autoFocus
                className="flex-grow p-3 rounded-lg border focus:ring-2 ring-green-200 outline-none font-mono text-lg tracking-widest"
              />
              <button type="submit" disabled={loading}
                className="bg-slate-900 text-white px-6 py-3 rounded-lg font-bold hover:bg-slate-800 transition">
                OK
              </button>
            </form>
          </div>

          {/* Mensaje de resultado */}
          {mensaje && (
            <div className={`p-4 rounded-xl mb-4 font-medium text-center ${
              mensaje.tipo === "ok" ? "bg-green-50 text-green-700" :
              mensaje.tipo === "warn" ? "bg-yellow-50 text-yellow-700" :
              "bg-red-50 text-red-600"
            }`}>
              {mensaje.texto}
            </div>
          )}

          {/* Lista de registros */}
          <div className="bg-white rounded-2xl shadow-sm border">
            <div className="p-5 border-b flex items-center justify-between">
              <h3 className="font-bold text-slate-800">Registros de esta sesión</h3>
              <span className="text-xs font-bold bg-slate-100 text-slate-600 px-3 py-1 rounded-full">
                {registros.length} alumnos
              </span>
            </div>
            <div className="divide-y max-h-80 overflow-y-auto">
              {registros.length === 0 && (
                <p className="text-center text-gray-400 py-8 text-sm">Aún no hay registros</p>
              )}
              {registros.map((r, i) => (
                <div key={i} className="flex items-center justify-between px-5 py-3 gap-2">
                  <div>
                    <p className="font-medium text-slate-800 text-sm">{r.nombre}</p>
                    <p className="font-mono text-xs text-slate-400">{r.matricula}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">{r.hora}</span>
                    {r.estado === "puntual" ? (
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
        </>
      )}

      {/* Mensaje fuera de sesión */}
      {!sesionActiva && mensaje && (
        <div className={`p-4 rounded-xl font-medium text-center ${
          mensaje.tipo === "ok" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"
        }`}>
          {mensaje.texto}
        </div>
      )}

    </div>
  )
}