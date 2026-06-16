import { useState, useEffect } from "react"
import { db } from "../../firebase/config"
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore"
import { Plus, Trash, CloudArrowUp, X, CalendarPlus, ChartBar, ChalkboardTeacher, BookOpen } from "@phosphor-icons/react"

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes']
const TURNOS = {
  Matutino: ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00'],
  Vespertino: ['16:30', '17:20', '18:10', '19:00', '19:50', '20:40', '21:30']
}
const COLORES = [
  'bg-blue-100 text-blue-800 border-blue-300',
  'bg-purple-100 text-purple-800 border-purple-300',
  'bg-emerald-100 text-emerald-800 border-emerald-300',
  'bg-amber-100 text-amber-800 border-amber-300',
  'bg-rose-100 text-rose-800 border-rose-300',
  'bg-cyan-100 text-cyan-800 border-cyan-300',
  'bg-indigo-100 text-indigo-800 border-indigo-300',
  'bg-orange-100 text-orange-800 border-orange-300',
]

export default function EditorHorarios() {
  const [grupos, setGrupos] = useState([])
  const [grupoActivo, setGrupoActivo] = useState(null)
  const [bloques, setBloques] = useState([])
  const [profesores, setProfesores] = useState([])
  const [nuevoGrupo, setNuevoGrupo] = useState("")
  const [nuevoTurno, setNuevoTurno] = useState("Matutino")
  const [guardando, setGuardando] = useState(false)
  const [guardadoMsg, setGuardadoMsg] = useState("")

  // Modal
  const [modalVisible, setModalVisible] = useState(false)
  const [modalDia, setModalDia] = useState("")
  const [modalHora, setModalHora] = useState("")
  const [modalBloque, setModalBloque] = useState(null)
  const [modalMateria, setModalMateria] = useState("")
  const [modalProf, setModalProf] = useState("")
  const [modalDuracion, setModalDuracion] = useState(1)
  const [modalSalon, setModalSalon] = useState("")

  useEffect(() => {
    cargarGrupos()
    cargarProfesores()
  }, [])

  const cargarGrupos = async () => {
    const snap = await getDocs(collection(db, "horarios_grupos"))
    setGrupos(snap.docs.map(d => ({ id: d.id, ...d.data() })))
  }

  const cargarProfesores = async () => {
    const snap = await getDocs(collection(db, "profesores"))
    setProfesores(snap.docs.map(d => ({ id: d.id, ...d.data() })))
  }

  const seleccionarGrupo = (grupo) => {
    setGrupoActivo(grupo)
    setBloques(grupo.bloques || [])
  }

  const crearGrupo = async (e) => {
    e.preventDefault()
    if (!nuevoGrupo.trim()) return
    const ref = await addDoc(collection(db, "horarios_grupos"), {
      grupo: nuevoGrupo.toUpperCase(), turno: nuevoTurno, bloques: []
    })
    const nuevo = { id: ref.id, grupo: nuevoGrupo.toUpperCase(), turno: nuevoTurno, bloques: [] }
    setGrupos(prev => [...prev, nuevo])
    setNuevoGrupo("")
  }

  const eliminarGrupo = async () => {
    if (!grupoActivo) return
    if (!confirm(`¿Eliminar el grupo ${grupoActivo.grupo}?`)) return
    await deleteDoc(doc(db, "horarios_grupos", grupoActivo.id))
    setGrupos(prev => prev.filter(g => g.id !== grupoActivo.id))
    setGrupoActivo(null)
    setBloques([])
  }

  const guardarHorario = async () => {
    if (!grupoActivo) return
    setGuardando(true)
    await updateDoc(doc(db, "horarios_grupos", grupoActivo.id), { bloques })
    setGuardando(false)
    setGuardadoMsg("¡Guardado!")
    setTimeout(() => setGuardadoMsg(""), 2000)
  }

  const abrirModal = (dia, hora, bloqueExistente = null) => {
    setModalDia(dia)
    setModalHora(hora)
    setModalBloque(bloqueExistente)
    setModalMateria(bloqueExistente?.materia || "")
    setModalProf(bloqueExistente ? `${bloqueExistente.profId}|${bloqueExistente.profNombre}` : "")
    setModalDuracion(bloqueExistente?.duracion || 1)
    setModalSalon(bloqueExistente?.salon || "")
    setModalVisible(true)
  }

  const guardarBloque = (e) => {
    e.preventDefault()
    const [profId, profNombre] = modalProf.split("|")
    const id = modalBloque?.id || `blk_${Date.now()}`
    const nuevoBloque = {
      id, dia: modalDia, hora: modalHora, materia: modalMateria,
      profId, profNombre, duracion: modalDuracion, salon: modalSalon
    }
    let nuevos
    if (modalBloque) {
      nuevos = bloques.map(b => b.id === modalBloque.id ? nuevoBloque : b)
    } else {
      nuevos = [...bloques, nuevoBloque]
    }
    setBloques(nuevos)
    setModalVisible(false)
    autoguardar(nuevos)
  }

  const eliminarBloque = () => {
    const nuevos = bloques.filter(b => b.id !== modalBloque.id)
    setBloques(nuevos)
    setModalVisible(false)
    autoguardar(nuevos)
  }

  const autoguardar = async (nuevos) => {
    if (!grupoActivo) return
    await updateDoc(doc(db, "horarios_grupos", grupoActivo.id), { bloques: nuevos })
  }

  const horas = grupoActivo ? (TURNOS[grupoActivo.turno] || TURNOS.Matutino) : []

  // Construir mapa día → hora → bloque
  const mapa = {}
  DIAS.forEach(d => { mapa[d] = {} })
  bloques.forEach(b => {
    const idx = horas.indexOf(b.hora)
    for (let i = 0; i < (b.duracion || 1); i++) {
      const h = horas[idx + i]
      if (h) {
        if (!mapa[b.dia]) mapa[b.dia] = {}
        if (!mapa[b.dia][h]) mapa[b.dia][h] = []
        mapa[b.dia][h].push({ ...b, esInicio: i === 0 })
      }
    }
  })

  // Colores por materia
  const materias = [...new Set(bloques.map(b => b.materia))]
  const colorMap = {}
  materias.forEach((m, i) => { colorMap[m] = COLORES[i % COLORES.length] })

  // Resumen horario
  const resumenMaterias = {}
  const cargaDocente = {}
  bloques.forEach(b => {
    const hrsBloque = b.duracion || 1
    if (!resumenMaterias[b.materia]) resumenMaterias[b.materia] = 0
    resumenMaterias[b.materia] += hrsBloque
    if (b.profNombre) {
      if (!cargaDocente[b.profNombre]) cargaDocente[b.profNombre] = { horas: 0, materias: new Set() }
      cargaDocente[b.profNombre].horas += hrsBloque
      cargaDocente[b.profNombre].materias.add(b.materia)
    }
  })
  const totalHoras = Object.values(resumenMaterias).reduce((a, b) => a + b, 0)
  const materiasOrdenadas = Object.entries(resumenMaterias).sort((a, b) => b[1] - a[1])
  const docentesOrdenados = Object.entries(cargaDocente).sort((a, b) => b[1].horas - a[1].horas)
  const maxHorasDocente = docentesOrdenados[0]?.[1].horas || 1

  return (
    <div className="flex flex-col lg:flex-row gap-6 items-start">

      {/* Sidebar grupos */}
      <div className="w-full lg:w-64 bg-white rounded-2xl border shadow-sm p-5 flex-shrink-0 lg:sticky lg:top-24">
        <h3 className="font-bold text-slate-800 mb-4 border-b pb-3 flex items-center gap-2">
          <span className="text-green-600">👥</span> Mis Grupos
        </h3>

        <form onSubmit={crearGrupo} className="mb-5 border-b border-slate-100 pb-5 space-y-2">
          <label className="text-[10px] font-bold text-slate-500 uppercase block">Nuevo Grupo</label>
          <input type="text" value={nuevoGrupo} onChange={e => setNuevoGrupo(e.target.value)} required
            placeholder="EJ. 3A"
            className="w-full p-2.5 rounded-lg border bg-gray-50 focus:bg-white focus:border-green-500 outline-none uppercase text-sm font-bold" />
          <label className="text-[10px] font-bold text-slate-500 uppercase block">Turno</label>
          <select value={nuevoTurno} onChange={e => setNuevoTurno(e.target.value)}
            className="w-full p-2.5 rounded-lg border bg-gray-50 focus:bg-white outline-none text-sm font-bold text-slate-700">
            <option value="Matutino">Matutino (8:00 - 14:00)</option>
            <option value="Vespertino">Vespertino (16:30 - 22:20)</option>
          </select>
          <button type="submit"
            className="w-full bg-slate-900 text-white px-4 py-2.5 rounded-lg hover:bg-slate-800 transition text-sm font-bold flex justify-center items-center gap-2">
            <Plus size={16} /> Crear
          </button>
        </form>

        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {grupos.length === 0 && <p className="text-center text-gray-400 text-sm py-4">No hay grupos</p>}
          {grupos.map(g => (
            <button key={g.id} onClick={() => seleccionarGrupo(g)}
              className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition ${
                grupoActivo?.id === g.id ? "bg-slate-900 text-white border-slate-900" : "hover:bg-slate-50 border-slate-200"
              }`}>
              <div>
                <p className={`font-bold text-sm ${grupoActivo?.id === g.id ? "text-white" : "text-slate-800"}`}>{g.grupo}</p>
                <p className={`text-[10px] uppercase font-bold ${grupoActivo?.id === g.id ? "text-slate-400" : "text-slate-400"}`}>{g.turno}</p>
              </div>
              <span className="text-slate-400">›</span>
            </button>
          ))}
        </div>

        {/* Carga masiva */}
        <div className="mt-5 pt-5 border-t border-slate-100">
          <p className="text-[10px] font-bold text-slate-500 uppercase mb-1">Carga Masiva</p>
          <p className="text-[10px] text-slate-400 mb-3">Sube un .xlsx con columnas: Grupo, Turno, Dia, Hora, Materia, Profesor, Salon, Duracion</p>
          <button className="w-full bg-green-50 text-green-700 font-bold py-2.5 rounded-xl border border-green-200 hover:bg-green-100 transition text-xs flex items-center justify-center gap-2">
            Subir Excel
          </button>
          <button className="w-full mt-2 text-xs font-bold text-slate-400 hover:text-slate-600 py-2 transition">
            Descargar plantilla
          </button>
        </div>
      </div>

      {/* Panel principal */}
      <div className="flex-grow w-full space-y-6">

        {/* Grid horario */}
        <div className="bg-white rounded-2xl border shadow-sm p-6 relative overflow-hidden">
          <div className="flex justify-between items-center mb-6 border-b pb-4 flex-wrap gap-3">
            <h3 className="font-bold text-xl text-slate-800">
              {grupoActivo
                ? <span>Horario: <span className="text-green-700">{grupoActivo.grupo}</span> <span className="text-xs font-bold bg-slate-100 text-slate-500 px-2 py-1 rounded-full ml-2 uppercase">{grupoActivo.turno}</span></span>
                : "Selecciona un grupo a la izquierda"
              }
            </h3>
            {grupoActivo && (
              <div className="flex gap-2 flex-wrap">
                <button onClick={eliminarGrupo}
                  className="border border-red-200 text-red-500 bg-red-50 px-4 py-2 rounded-xl text-sm font-bold hover:bg-red-100 transition flex items-center gap-1">
                  <Trash size={14} /> Eliminar Grupo
                </button>
                <button onClick={guardarHorario} disabled={guardando}
                  className="bg-slate-900 text-white px-4 py-2 rounded-xl text-sm font-bold shadow hover:bg-slate-800 transition flex items-center gap-2">
                  <CloudArrowUp size={16} /> {guardadoMsg || (guardando ? "Guardando..." : "Guardar Nube")}
                </button>
              </div>
            )}
          </div>

          {!grupoActivo && (
            <div className="text-center py-24 text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              <div className="text-7xl mb-4 opacity-30">📅</div>
              <p className="text-lg font-medium text-slate-500">El constructor visual aparecerá aquí.</p>
              <p className="text-sm mt-1">Podrás hacer clic en las celdas para agregar materias.</p>
            </div>
          )}

          {grupoActivo && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="p-3 text-left text-xs font-bold text-slate-500 uppercase border-b border-r w-20 bg-slate-100/50">
                      <span className="text-slate-400">🕐</span>
                    </th>
                    {DIAS.map(d => (
                      <th key={d} className="p-3 text-center text-xs font-bold text-slate-500 uppercase border-b">{d}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {horas.map(hora => (
                    <tr key={hora} className="border-b border-slate-100">
                      <td className="p-3 text-xs font-bold text-slate-500 border-r bg-slate-50 whitespace-nowrap">{hora}</td>
                      {DIAS.map(dia => {
  const celdas = mapa[dia]?.[hora] || []
  const bloque = celdas[0]

  // Si es continuación de un bloque superior, no renderizar nada
  // El rowSpan del bloque inicio ya cubre esta celda
  if (bloque && !bloque.esInicio) return null

  // Si no hay bloque pero la hora anterior tiene uno con rowSpan que cubre esta hora,
  // tampoco renderizar (React lo maneja con el rowSpan)
  const bloqueAnterior = horas.slice(0, horas.indexOf(hora)).reverse().find(h => {
    const b = mapa[dia]?.[h]?.[0]
    if (!b || !b.esInicio) return false
    const idx = horas.indexOf(h)
    const idxActual = horas.indexOf(hora)
    return idx + (b.duracion || 1) > idxActual
  })
  if (bloqueAnterior !== undefined) return null

  return (
    <td key={dia} className="p-1.5 align-top" rowSpan={bloque?.duracion || 1}>
                            {bloque ? (
                              <div onClick={() => abrirModal(dia, hora, bloque)}
                                className={`h-full p-2 rounded-xl border cursor-pointer hover:opacity-80 transition ${colorMap[bloque.materia] || COLORES[0]}`}>
                                <p className="font-bold text-xs leading-tight uppercase">{bloque.materia}</p>
                                <p className="text-[10px] opacity-70 mt-0.5 flex items-center gap-1">
                                  <ChalkboardTeacher size={10} /> {bloque.profNombre}
                                </p>
                                {bloque.salon && (
                                  <p className="text-[10px] opacity-60 mt-0.5">📍 {bloque.salon}</p>
                                )}
                              </div>
                            ) : (
                              <div onClick={() => abrirModal(dia, hora)}
                                className="h-12 rounded-xl border border-dashed border-slate-200 hover:border-green-400 hover:bg-green-50 cursor-pointer transition flex items-center justify-center group">
                                <Plus size={14} className="text-slate-300 group-hover:text-green-500 transition" />
                              </div>
                            )}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Modal agregar/editar bloque */}
          {modalVisible && (
            <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm z-10 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 p-6 w-full max-w-sm">
                <div className="flex justify-between items-center mb-5 border-b pb-3">
                  <h4 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                    <CalendarPlus size={18} className="text-blue-600" />
                    {modalBloque ? "Editar" : "Asignar"}: {modalDia} - {modalHora}
                  </h4>
                  <button onClick={() => setModalVisible(false)}
                    className="text-slate-400 hover:text-slate-600 bg-slate-100 p-1.5 rounded-lg">
                    <X size={18} />
                  </button>
                </div>

                <form onSubmit={guardarBloque} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Materia</label>
                    <input type="text" value={modalMateria} onChange={e => setModalMateria(e.target.value)} required
                      placeholder="Ej: Programación Web"
                      className="w-full p-3 rounded-lg border bg-gray-50 focus:bg-white outline-none" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Docente</label>
                    <select value={modalProf} onChange={e => setModalProf(e.target.value)} required
                      className="w-full p-3 rounded-lg border bg-gray-50 focus:bg-white outline-none">
                      <option value="">-- Selecciona un Docente --</option>
                      {profesores.map(p => (
                        <option key={p.id} value={`${p.id}|${p.nombre}`}>{p.nombre} ({p.nomina})</option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Duración</label>
                      <select value={modalDuracion} onChange={e => setModalDuracion(Number(e.target.value))}
                        className="w-full p-3 rounded-lg border bg-gray-50 focus:bg-white outline-none">
                        {[1, 2, 3].map(n => <option key={n} value={n}>{n} hora{n > 1 ? "s" : ""}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Salón</label>
                      <input type="text" value={modalSalon} onChange={e => setModalSalon(e.target.value)}
                        placeholder="Ej: LAB-1"
                        className="w-full p-3 rounded-lg border bg-gray-50 focus:bg-white outline-none uppercase" />
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    {modalBloque && (
                      <button type="button" onClick={eliminarBloque}
                        className="flex-1 border border-red-200 text-red-500 bg-red-50 font-bold py-3 rounded-xl hover:bg-red-100 transition flex items-center justify-center gap-1">
                        <Trash size={14} /> Eliminar
                      </button>
                    )}
                    <button type="submit"
                      className="flex-1 bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-slate-800 transition">
                      {modalBloque ? "Actualizar" : "Agregar"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>

        {/* Resumen del horario */}
        {grupoActivo && bloques.length > 0 && (
          <div className="bg-white rounded-2xl border shadow-sm p-6">
            <div className="flex items-center justify-between mb-5 border-b pb-4 flex-wrap gap-3">
              <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                <ChartBar size={20} className="text-blue-600" /> Resumen del horario
              </h3>
              <div className="flex gap-2 flex-wrap">
                <span className="text-xs font-bold bg-blue-50 border border-blue-200 text-blue-700 px-3 py-1.5 rounded-full">
                  {totalHoras}h totales
                </span>
                <span className="text-xs font-bold bg-slate-100 border border-slate-200 text-slate-600 px-3 py-1.5 rounded-full">
                  {materiasOrdenadas.length} materias
                </span>
                <span className="text-xs font-bold bg-slate-100 border border-slate-200 text-slate-600 px-3 py-1.5 rounded-full">
                  {docentesOrdenados.length} docentes
                </span>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Horas por materia */}
              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1">
                  <BookOpen size={12} /> Horas por Materia
                </h4>
                <div className="space-y-3">
                  {materiasOrdenadas.map(([mat, hrs], i) => {
                    const pct = Math.round((hrs / totalHoras) * 100)
                    const color = COLORES[i % COLORES.length]
                    const barColors = [
                      'bg-blue-500', 'bg-purple-500', 'bg-emerald-500',
                      'bg-amber-500', 'bg-rose-500', 'bg-cyan-500',
                      'bg-indigo-500', 'bg-orange-500'
                    ]
                    return (
                      <div key={mat}>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-sm font-medium text-slate-700 truncate max-w-[200px]">{mat}</span>
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${color}`}>{hrs}h</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2">
                          <div className={`h-2 rounded-full ${barColors[i % barColors.length]} transition-all`}
                            style={{ width: `${pct}%` }}></div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Carga docente */}
              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1">
                  <ChalkboardTeacher size={12} /> Carga Docente
                </h4>
                <div className="space-y-3">
                  {docentesOrdenados.map(([nombre, data], i) => {
                    const pct = Math.round((data.horas / maxHorasDocente) * 100)
                    const barColors = ['bg-blue-500', 'bg-purple-500', 'bg-emerald-500', 'bg-amber-500']
                    const inicial = nombre.charAt(0).toUpperCase()
                    const bgColors = ['bg-blue-100 text-blue-700', 'bg-purple-100 text-purple-700', 'bg-emerald-100 text-emerald-700', 'bg-amber-100 text-amber-700']
                    return (
                      <div key={nombre}>
                        <div className="flex items-center gap-2 mb-1">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${bgColors[i % bgColors.length]}`}>
                            {inicial}
                          </div>
                          <div className="flex-grow min-w-0">
                            <div className="flex justify-between items-center">
                              <span className="text-sm font-medium text-slate-700 truncate">{nombre}</span>
                              <span className="text-xs font-bold text-slate-500 ml-2 flex-shrink-0">{data.horas}h/sem</span>
                            </div>
                            <p className="text-[10px] text-slate-400 truncate">{[...data.materias].join(', ')}</p>
                          </div>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2">
                          <div className={`h-2 rounded-full ${barColors[i % barColors.length]} transition-all`}
                            style={{ width: `${pct}%` }}></div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}