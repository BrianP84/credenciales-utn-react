import { useState, useEffect } from "react"
import { useAuth } from "../../context/AuthContext"
import { useNavigate } from "react-router-dom"
import { db } from "../../firebase/config"
import { collection, getDocs, deleteDoc, doc, addDoc, updateDoc } from "firebase/firestore"
import { ShieldStar, SignOut, Users, ChalkboardTeacher, ClipboardText, Warning, ChartBar, FloppyDisk, Trash, PencilSimple, UploadSimple, MagnifyingGlass, CalendarBlank } from "@phosphor-icons/react"
import EditorHorarios from "./EditorHorarios"
import ModalHorarioProfesor from "./ModalHorarioProfesor"

const CARRERAS = [
  "TSU TI — Tecnologías de la Información",
  "Ing. Software — Ingeniería en Software",
  "Ing. Mecatrónica — Mecatrónica",
  "Administración — Administración",
]

export default function AdminPanel() {
  const { currentAdmin, logoutAll } = useAuth()
  const navigate = useNavigate()

  const [tabActiva, setTabActiva] = useState("estadisticas")
  const [alumnos, setAlumnos] = useState([])
  const [profesores, setProfesores] = useState([])
  const [sesiones, setSesiones] = useState([])
  const [preregistros, setPreregistros] = useState([])
  const [grupos, setGrupos] = useState([])
  const [loading, setLoading] = useState(true)
  const [busquedaProf, setBusquedaProf] = useState("")

  // Estados filtros alumnos
  const [filtroTexto, setFiltroTexto] = useState("")
  const [filtroCarrera, setFiltroCarrera] = useState("")
  const [filtroGrupo, setFiltroGrupo] = useState("")

  // Estados edición alumno
  const [editId, setEditId] = useState("")
  const [editNombre, setEditNombre] = useState("")
  const [editMatricula, setEditMatricula] = useState("")
  const [editCarrera, setEditCarrera] = useState("")
  const [editGrupo, setEditGrupo] = useState("")

  // Estados form profesor
  const [profId, setProfId] = useState("")
  const [profNombre, setProfNombre] = useState("")
  const [profNomina, setProfNomina] = useState("")
  const [profDepto, setProfDepto] = useState("")
  const [msgProf, setMsgProf] = useState(null)
  const [loadingProf, setLoadingProf] = useState(false)

  // Estados preregistro
  const [preNombre, setPreNombre] = useState("")
  const [preMatricula, setPreMatricula] = useState("")
  const [preCarrera, setPreCarrera] = useState("")
  const [msgPre, setMsgPre] = useState(null)
  const [preEditId, setPreEditId] = useState("")
  const [preFiltroTexto, setPreFiltroTexto] = useState("")
  const [preFiltroCarrera, setPreFiltroCarrera] = useState("")

  useEffect(() => {
    if (!currentAdmin) navigate("/admin")
    cargarDatos()
  }, [currentAdmin])

  const cargarDatos = async () => {
    setLoading(true)
    try {
      const alumnosSnap = await getDocs(collection(db, "students"))
      setAlumnos(alumnosSnap.docs.map(d => ({ id: d.id, ...d.data() })))
      const profesSnap = await getDocs(collection(db, "profesores"))
      setProfesores(profesSnap.docs.map(d => ({ id: d.id, ...d.data() })))
      const sesionesSnap = await getDocs(collection(db, "sesiones_asistencia"))
      setSesiones(sesionesSnap.docs.map(d => ({ id: d.id, ...d.data() })))
      const preSnap = await getDocs(collection(db, "preregistros"))
      setPreregistros(preSnap.docs.map(d => ({ id: d.id, ...d.data() })))
      const gruposSnap = await getDocs(collection(db, "horarios_grupos"))
      setGrupos(gruposSnap.docs.map(d => ({ id: d.id, ...d.data() })))
    } catch (err) {
      console.error(err)
    }
    setLoading(false)
  }

  const handleLogout = () => { logoutAll(); navigate("/admin") }

  // --- Funciones Alumnos ---
  const alumnosFiltrados = alumnos.filter(a => {
    const texto = filtroTexto.toLowerCase()
    const okTexto = !texto || a.nombre?.toLowerCase().includes(texto) || a.matricula?.toLowerCase().includes(texto)
    const okCarrera = !filtroCarrera || a.carrera === filtroCarrera
    const okGrupo = !filtroGrupo || a.grupoId === filtroGrupo
    return okTexto && okCarrera && okGrupo
  })

  const editarAlumno = (s) => {
    setEditId(s.id); setEditNombre(s.nombre || ""); setEditMatricula(s.matricula || "")
    setEditCarrera(s.carrera || ""); setEditGrupo(s.grupoId || "")
  }

  const resetAlumnoForm = () => {
    setEditId(""); setEditNombre(""); setEditMatricula(""); setEditCarrera(""); setEditGrupo("")
  }

  const guardarAlumno = async (e) => {
    e.preventDefault()
    if (!editId) return
    const grupoSeleccionado = grupos.find(g => g.id === editGrupo)
    try {
      await updateDoc(doc(db, "students", editId), {
        nombre: editNombre, matricula: editMatricula, carrera: editCarrera,
        grupoId: editGrupo || "", grupoNombre: grupoSeleccionado?.grupo || ""
      })
      setAlumnos(prev => prev.map(a => a.id === editId
        ? { ...a, nombre: editNombre, matricula: editMatricula, carrera: editCarrera, grupoId: editGrupo, grupoNombre: grupoSeleccionado?.grupo || "" }
        : a))
      resetAlumnoForm()
    } catch (err) { alert("Error: " + err.message) }
  }

  const eliminarAlumno = async (id) => {
    if (!confirm("¿Seguro que deseas eliminar este alumno?")) return
    await deleteDoc(doc(db, "students", id))
    setAlumnos(prev => prev.filter(a => a.id !== id))
  }

  // --- Funciones Profesores ---
  const resetProfForm = () => {
    setProfId(""); setProfNombre(""); setProfNomina(""); setProfDepto(""); setMsgProf(null)
  }

  const editarProfesor = (p) => {
    setProfId(p.id); setProfNombre(p.nombre); setProfNomina(p.nomina); setProfDepto(p.departamento || "")
    document.getElementById("profFormTop")?.scrollIntoView({ behavior: "smooth" })
  }

  const guardarProfesor = async (e) => {
    e.preventDefault()
    setLoadingProf(true)
    try {
      if (profId) {
        await updateDoc(doc(db, "profesores", profId), {
          nombre: profNombre, nomina: profNomina.toUpperCase(), departamento: profDepto
        })
        setProfesores(prev => prev.map(p => p.id === profId
          ? { ...p, nombre: profNombre, nomina: profNomina.toUpperCase(), departamento: profDepto } : p))
        setMsgProf({ tipo: "ok", texto: "Docente actualizado correctamente." })
      } else {
        const ref = await addDoc(collection(db, "profesores"), {
          nombre: profNombre, nomina: profNomina.toUpperCase(), departamento: profDepto,
          password: profNomina.toUpperCase()
        })
        setProfesores(prev => [...prev, { id: ref.id, nombre: profNombre, nomina: profNomina.toUpperCase(), departamento: profDepto }])
        setMsgProf({ tipo: "ok", texto: "Nuevo docente agregado a la plantilla." })
      }
      resetProfForm()
    } catch (err) { setMsgProf({ tipo: "error", texto: "Error: " + err.message }) }
    setLoadingProf(false)
  }

  const eliminarProfesor = async (id, nombre) => {
    if (!confirm(`¿Estás seguro de eliminar a "${nombre}"?`)) return
    await deleteDoc(doc(db, "profesores", id))
    setProfesores(prev => prev.filter(p => p.id !== id))
  }

  // --- Funciones Preregistros ---
  const preregistrosFiltrados = preregistros.filter(p => {
    const texto = preFiltroTexto.toLowerCase()
    const okTexto = !texto || p.nombre?.toLowerCase().includes(texto) || p.matricula?.toLowerCase().includes(texto)
    const okCarrera = !preFiltroCarrera || p.carrera === preFiltroCarrera
    return okTexto && okCarrera
  })

  const editarPreregistro = (pre) => {
    setPreEditId(pre.id); setPreNombre(pre.nombre || "")
    setPreMatricula(pre.matricula || ""); setPreCarrera(pre.carrera || "")
  }

  const resetPreForm = () => {
    setPreEditId(""); setPreNombre(""); setPreMatricula(""); setPreCarrera(""); setMsgPre(null)
  }

  const agregarPreregistro = async (e) => {
    e.preventDefault()
    try {
      if (preEditId) {
        await updateDoc(doc(db, "preregistros", preEditId), {
          nombre: preNombre, matricula: preMatricula, carrera: preCarrera
        })
        setPreregistros(prev => prev.map(p => p.id === preEditId
          ? { ...p, nombre: preNombre, matricula: preMatricula, carrera: preCarrera } : p))
        setMsgPre({ tipo: "ok", texto: "Preregistro actualizado correctamente." })
      } else {
        const ref = await addDoc(collection(db, "preregistros"), {
          nombre: preNombre, matricula: preMatricula, carrera: preCarrera, estado: "pendiente"
        })
        setPreregistros(prev => [...prev, { id: ref.id, nombre: preNombre, matricula: preMatricula, carrera: preCarrera, estado: "pendiente" }])
        setMsgPre({ tipo: "ok", texto: "Preregistro agregado correctamente." })
      }
      resetPreForm()
    } catch (err) { setMsgPre({ tipo: "error", texto: "Error: " + err.message }) }
  }

  const eliminarPreregistro = async (id) => {
    if (!confirm("¿Eliminar este preregistro?")) return
    await deleteDoc(doc(db, "preregistros", id))
    setPreregistros(prev => prev.filter(p => p.id !== id))
  }

  if (!currentAdmin) return null

  const profFiltrados = profesores.filter(p =>
    p.nombre?.toLowerCase().includes(busquedaProf.toLowerCase())
  )

  const tabs = [
    { key: "estadisticas", label: "Estadísticas", icon: <ChartBar size={15} /> },
    { key: "docentes", label: "Docentes", icon: <ChalkboardTeacher size={15} /> },
    { key: "horarios", label: "Editor de Horarios", icon: <CalendarBlank size={15} /> },
    { key: "alumnos", label: "Alumnos", icon: <Users size={15} /> },
    { key: "sesiones", label: "Asistencias", icon: <ClipboardText size={15} /> },
    { key: "reporte", label: "Reporte de Faltas", icon: <Warning size={15} /> },
    { key: "preregistro", label: "Pre-registros", icon: <Users size={15} /> },
  ]

  const [profHorarioModal, setProfHorarioModal] = useState(null)

  return (
    <div className="fade-in max-w-6xl mx-auto">

      {/* Header */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-6 rounded-2xl shadow-lg mb-6 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-red-500/20 text-red-400 rounded-full flex items-center justify-center border border-red-500/30">
            <ShieldStar size={28} />
          </div>
          <div>
            <h2 className="font-bold text-xl text-white">Administración Central</h2>
            <p className="text-sm text-slate-400">{currentAdmin.nombre} — {currentAdmin.email}</p>
          </div>
        </div>
        <button onClick={handleLogout}
          className="bg-white/10 hover:bg-white/20 text-white text-sm font-medium px-4 py-2 rounded-lg transition flex items-center gap-2 border border-white/10">
          <SignOut size={16} /> Cerrar Sesión
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-white p-1.5 rounded-xl shadow-sm border overflow-x-auto">
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => setTabActiva(tab.key)}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition whitespace-nowrap flex-1 ${
              tabActiva === tab.key ? "bg-slate-900 text-white shadow" : "text-slate-500 hover:bg-slate-50"
            }`}>
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {loading && (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-slate-800"></div>
        </div>
      )}

      {/* Tab Estadísticas */}
      {!loading && tabActiva === "estadisticas" && (
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { label: "Alumnos registrados", valor: alumnos.length, color: "bg-green-100 text-green-700" },
            { label: "Docentes activos", valor: profesores.length, color: "bg-blue-100 text-blue-700" },
            { label: "Sesiones de asistencia", valor: sesiones.length, color: "bg-purple-100 text-purple-700" },
            { label: "Preregistros pendientes", valor: preregistros.filter(p => p.estado === "pendiente").length, color: "bg-yellow-100 text-yellow-700" },
            { label: "Total asistencias", valor: sesiones.reduce((acc, s) => acc + (s.registros?.length || 0), 0), color: "bg-emerald-100 text-emerald-700" },
            { label: "Retardos registrados", valor: sesiones.reduce((acc, s) => acc + (s.registros?.filter(r => r.estado === "retardo").length || 0), 0), color: "bg-red-100 text-red-700" },
          ].map((stat, i) => (
            <div key={i} className="bg-white rounded-2xl border shadow-sm p-6">
              <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center text-2xl font-bold mb-3`}>
                {stat.valor}
              </div>
              <p className="text-sm font-medium text-slate-600">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Tab Docentes */}
      {!loading && tabActiva === "docentes" && (
        <div className="grid lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 bg-white rounded-2xl border shadow-sm overflow-hidden">
            <div className="p-5 border-b bg-slate-50 flex justify-between items-center gap-3 flex-wrap">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <ChalkboardTeacher size={18} className="text-blue-600" /> Plantilla Docente ({profesores.length})
              </h3>
              <div className="relative">
                <MagnifyingGlass size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="text" placeholder="Buscar docente..."
                  value={busquedaProf} onChange={e => setBusquedaProf(e.target.value)}
                  className="border rounded-lg pl-8 pr-3 py-2 text-sm focus:outline-none focus:border-blue-500 w-44" />
              </div>
            </div>
            <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[600px] overflow-y-auto">
              {profFiltrados.length === 0 && (
                <div className="col-span-2 text-center py-8 text-gray-400 text-sm">No hay docentes registrados.</div>
              )}
              {profFiltrados.map(p => (
                <div key={p.id} className="border border-slate-200 rounded-xl p-4 hover:shadow-md transition bg-white">
                  <div className="flex gap-3 items-center mb-2">
                    <div className="w-10 h-10 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-bold text-sm border border-blue-200 flex-shrink-0">
                      {p.nombre?.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-slate-800 text-sm leading-tight truncate">{p.nombre}</h4>
                      <span className="text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded tracking-widest uppercase">{p.nomina}</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 mb-3">Área: {p.departamento || "No especificada"}</p>
                  <div className="flex gap-2 justify-end border-t pt-2 border-slate-100 flex-wrap">
                    <button onClick={() => setProfHorarioModal(p)}
  className="text-xs font-bold text-green-700 bg-green-50 hover:bg-green-100 px-3 py-1.5 rounded-lg transition flex items-center gap-1">
  <CalendarBlank size={12} /> Ver Horario
</button>
                    <button onClick={() => editarProfesor(p)}
                      className="text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition flex items-center gap-1">
                      <PencilSimple size={12} /> Editar
                    </button>
                    <button onClick={() => eliminarProfesor(p.id, p.nombre)}
                      className="text-xs font-bold text-red-500 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition flex items-center gap-1">
                      <Trash size={12} /> Borrar
                    </button>

                    {profHorarioModal && (
  <ModalHorarioProfesor
    profesor={profHorarioModal}
    onClose={() => setProfHorarioModal(null)}
  />
)}
                    
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-6 sticky top-24" id="profFormTop">
            <div className="bg-white rounded-2xl border shadow-sm p-6">
              <h3 className="font-bold text-lg mb-4 text-slate-800 border-b pb-3 flex items-center gap-2">
                <Users size={18} className="text-blue-600" /> Registrar / Editar Maestro
              </h3>
              <form onSubmit={guardarProfesor} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Nombre Completo</label>
                  <input type="text" value={profNombre} onChange={e => setProfNombre(e.target.value)} required
                    placeholder="Ej: Dr. Alan Turing"
                    className="w-full p-3 rounded-lg border bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Número de Nómina</label>
                  <input type="text" value={profNomina} onChange={e => setProfNomina(e.target.value)} required
                    placeholder="EJ: PRO-005"
                    className="w-full p-3 rounded-lg border bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition uppercase" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Especialidad / Área</label>
                  <input type="text" value={profDepto} onChange={e => setProfDepto(e.target.value)}
                    placeholder="Ej: Ciencias de la Computación"
                    className="w-full p-3 rounded-lg border bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition" />
                </div>
                {msgProf && (
                  <p className={`text-sm text-center font-medium p-3 rounded-lg ${msgProf.tipo === "ok" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
                    {msgProf.texto}
                  </p>
                )}
                <button type="submit" disabled={loadingProf}
                  className={`w-full text-white font-bold py-3.5 rounded-xl transition shadow-lg flex justify-center items-center gap-2 ${profId ? "bg-blue-600 hover:bg-blue-700" : "bg-slate-900 hover:bg-slate-800"}`}>
                  <FloppyDisk size={18} /> {loadingProf ? "Guardando..." : profId ? "Actualizar Docente" : "Guardar Docente"}
                </button>
                {profId && (
                  <button type="button" onClick={resetProfForm}
                    className="w-full text-xs font-bold text-gray-400 hover:text-gray-600 py-2 transition">
                    Cancelar / Limpiar
                  </button>
                )}
              </form>
            </div>
            <div className="bg-white rounded-2xl border shadow-sm p-6">
              <h3 className="font-bold text-lg mb-2 text-slate-800 border-b pb-3 flex items-center gap-2">
                <UploadSimple size={18} className="text-blue-600" /> Carga Masiva (Excel)
              </h3>
              <p className="text-xs text-gray-500 mb-4">Sube un archivo .xlsx o .csv con las columnas: <b>Nombre, Nomina, Departamento</b>.</p>
              <button className="w-full bg-blue-50 text-blue-700 font-bold py-3.5 rounded-xl border border-blue-200 hover:bg-blue-100 transition flex items-center justify-center gap-2">
                <UploadSimple size={18} /> Seleccionar Archivo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab Editor de Horarios */}
      {!loading && tabActiva === "horarios" && <EditorHorarios />}

      {/* Tab Alumnos */}
      {!loading && tabActiva === "alumnos" && (
        <div className="grid lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 bg-white rounded-2xl border shadow-sm overflow-hidden flex flex-col" style={{ maxHeight: "800px" }}>
            <div className="p-4 border-b bg-slate-50 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                  <Users size={18} className="text-blue-600" />
                  Alumnos — {alumnosFiltrados.length} total
                </h3>
                <button onClick={() => { setFiltroTexto(""); setFiltroCarrera(""); setFiltroGrupo("") }}
                  className="text-xs font-bold text-slate-400 hover:text-slate-700 transition flex items-center gap-1 border border-slate-200 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50">
                  Limpiar filtros
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="sm:col-span-2 relative">
                  <MagnifyingGlass size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="text" value={filtroTexto} onChange={e => setFiltroTexto(e.target.value)}
                    placeholder="Buscar nombre o matrícula..."
                    className="w-full pl-9 pr-4 py-2.5 text-sm border rounded-xl bg-white focus:border-blue-500 outline-none transition" />
                </div>
                <select value={filtroCarrera} onChange={e => setFiltroCarrera(e.target.value)}
                  className="w-full pl-3 pr-4 py-2.5 text-sm border rounded-xl bg-white focus:border-blue-500 outline-none">
                  <option value="">Todas las carreras</option>
                  {[...new Set(alumnos.map(a => a.carrera).filter(Boolean))].sort().map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <select value={filtroGrupo} onChange={e => setFiltroGrupo(e.target.value)}
                  className="w-full pl-3 pr-4 py-2.5 text-sm border rounded-xl bg-white focus:border-blue-500 outline-none">
                  <option value="">Todos los grupos</option>
                  {grupos.map(g => (
                    <option key={g.id} value={g.id}>{g.grupo} ({g.turno || "Matutino"})</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="overflow-y-auto flex-grow">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-gray-500 uppercase text-xs sticky top-0 shadow-sm z-10">
                  <tr>
                    <th className="px-4 py-3">Alumno</th>
                    <th className="px-4 py-3">Matrícula</th>
                    <th className="px-4 py-3">Carrera</th>
                    <th className="px-4 py-3 text-center">Grupo</th>
                    <th className="px-4 py-3 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {alumnosFiltrados.length === 0 && (
                    <tr><td colSpan="5" className="text-center py-8 text-gray-400">No hay alumnos que coincidan.</td></tr>
                  )}
                  {alumnosFiltrados.map(s => (
                    <tr key={s.id} className="border-t hover:bg-slate-50 transition">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img src={s.foto || `https://ui-avatars.com/api/?name=${encodeURIComponent(s.nombre || "?")}&background=15803d&color=fff`}
                            className="w-8 h-8 rounded-full border border-gray-200 flex-shrink-0" />
                          <div className="min-w-0">
                            <span className="font-bold text-slate-800 block leading-tight truncate">{s.nombre || "—"}</span>
                            <span className="text-[10px] text-gray-400 block truncate">{s.email || "—"}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600 font-mono whitespace-nowrap">{s.matricula || "—"}</td>
                      <td className="px-4 py-3">
                        <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide inline-block max-w-[110px] truncate">
                          {s.carrera || "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        {s.grupoNombre
                          ? <span className="bg-blue-100 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase">{s.grupoNombre}</span>
                          : <span className="text-gray-300 text-xs">—</span>}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button onClick={() => editarAlumno(s)}
                            className="bg-blue-50 text-blue-600 hover:bg-blue-100 p-2 rounded-lg transition" title="Editar">
                            <PencilSimple size={16} />
                          </button>
                          <button onClick={() => eliminarAlumno(s.id)}
                            className="bg-red-50 text-red-500 hover:bg-red-100 p-2 rounded-lg transition" title="Eliminar">
                            <Trash size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-2xl border shadow-sm p-6 sticky top-24">
            <h3 className="font-bold text-lg mb-2 text-slate-800 border-b pb-3 flex items-center gap-2">
              <PencilSimple size={18} className="text-blue-600" /> Editar Alumno
            </h3>
            <p className="text-xs text-gray-500 mb-4">Selecciona un alumno en la tabla para modificar sus datos.</p>
            <form onSubmit={guardarAlumno} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Nombre Completo</label>
                <input type="text" value={editNombre} onChange={e => setEditNombre(e.target.value)}
                  placeholder="Selecciona un alumno..." disabled={!editId}
                  className="w-full p-3 rounded-lg border bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition disabled:opacity-50" />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Matrícula</label>
                <input type="text" value={editMatricula} onChange={e => setEditMatricula(e.target.value)}
                  placeholder="—" disabled={!editId}
                  className="w-full p-3 rounded-lg border bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition disabled:opacity-50" />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Carrera</label>
                <input type="text" value={editCarrera} onChange={e => setEditCarrera(e.target.value)}
                  placeholder="—" disabled={!editId}
                  className="w-full p-3 rounded-lg border bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition disabled:opacity-50" />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Grupo Asignado</label>
                <select value={editGrupo} onChange={e => setEditGrupo(e.target.value)} disabled={!editId}
                  className="w-full p-3 rounded-lg border bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition disabled:opacity-50">
                  <option value="">Sin grupo asignado</option>
                  {grupos.map(g => (
                    <option key={g.id} value={g.id}>{g.grupo} ({g.turno || "Matutino"})</option>
                  ))}
                </select>
                <p className="text-[10px] text-gray-400 mt-1">El alumno verá el horario de este grupo al iniciar sesión.</p>
              </div>
              <button type="submit" disabled={!editId}
                className={`w-full text-white font-bold py-3.5 rounded-xl transition shadow-lg flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${editId ? "bg-blue-600 hover:bg-blue-700" : "bg-slate-900"}`}>
                <FloppyDisk size={18} /> Guardar Cambios
              </button>
              {editId && (
                <button type="button" onClick={resetAlumnoForm}
                  className="w-full text-xs font-bold text-gray-400 hover:text-gray-600 py-2 transition">
                  Cancelar Edición
                </button>
              )}
            </form>
          </div>
        </div>
      )}

      {/* Tab Asistencias */}
      {!loading && tabActiva === "sesiones" && (
        <div className="bg-white rounded-2xl shadow-sm border">
          <div className="p-5 border-b flex items-center justify-between">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <ClipboardText size={18} className="text-purple-600" /> Sesiones de asistencia
            </h3>
            <span className="text-xs font-bold bg-slate-100 text-slate-600 px-3 py-1 rounded-full">{sesiones.length} sesiones</span>
          </div>
          <div className="divide-y max-h-[500px] overflow-y-auto">
            {sesiones.length === 0 && <p className="text-center text-gray-400 py-8 text-sm">No hay sesiones registradas</p>}
            {sesiones.map(sesion => (
              <div key={sesion.id} className="px-5 py-4 hover:bg-slate-50">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-medium text-slate-800 text-sm">{sesion.clase}</p>
                    <p className="text-xs text-slate-400">Prof. {sesion.profesorNombre} — {sesion.fecha?.toDate().toLocaleDateString()}</p>
                  </div>
                  <span className="text-xs font-bold bg-green-50 text-green-700 px-2 py-1 rounded-full">
                    {sesion.registros?.length || 0} presentes
                  </span>
                </div>
                {sesion.registros?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {sesion.registros.map((r, i) => (
                      <span key={i} className={`text-xs px-2 py-1 rounded-full font-medium ${r.estado === "puntual" ? "bg-green-50 text-green-700" : "bg-yellow-50 text-yellow-700"}`}>
                        {r.matricula} — {r.estado}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab Reporte de Faltas */}
      {!loading && tabActiva === "reporte" && (
        <div className="bg-white rounded-2xl shadow-sm border">
          <div className="p-5 border-b">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Warning size={18} className="text-red-500" /> Reporte de Faltas por Alumno
            </h3>
          </div>
          <div className="p-5">
            {alumnos.length === 0 && <p className="text-center text-gray-400 py-8 text-sm">No hay alumnos registrados</p>}
            <div className="space-y-3">
              {alumnos.map(alumno => {
                const presencias = sesiones.reduce((acc, s) => acc + (s.registros?.filter(r => r.matricula === alumno.matricula).length || 0), 0)
                const totalSesiones = sesiones.length
                const faltas = totalSesiones - presencias
                const porcentaje = totalSesiones > 0 ? Math.round((presencias / totalSesiones) * 100) : 0
                return (
                  <div key={alumno.id} className="flex items-center gap-4 p-4 border rounded-xl hover:bg-slate-50">
                    <img src={alumno.foto} className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
                    <div className="flex-grow min-w-0">
                      <p className="font-medium text-slate-800 text-sm truncate">{alumno.nombre}</p>
                      <p className="text-xs text-slate-400 font-mono">{alumno.matricula}</p>
                      <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2">
                        <div className={`h-1.5 rounded-full ${porcentaje >= 80 ? "bg-green-500" : porcentaje >= 60 ? "bg-yellow-500" : "bg-red-500"}`}
                          style={{ width: `${porcentaje}%` }}></div>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm font-bold text-slate-800">{porcentaje}%</p>
                      <p className="text-xs text-slate-400">{presencias}/{totalSesiones} asist.</p>
                      {faltas > 0 && <p className="text-xs font-bold text-red-500">{faltas} faltas</p>}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab Preregistros */}
      {!loading && tabActiva === "preregistro" && (
        <div className="grid lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 bg-white rounded-2xl border shadow-sm overflow-hidden flex flex-col" style={{ maxHeight: "800px" }}>
            <div className="p-4 border-b bg-slate-50 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                  <Users size={18} className="text-green-600" />
                  Catálogo Permitidos ({preregistrosFiltrados.length})
                </h3>
                <button onClick={() => { setPreFiltroTexto(""); setPreFiltroCarrera("") }}
                  className="text-xs font-bold text-slate-400 hover:text-slate-700 border border-slate-200 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 transition">
                  Limpiar filtros
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="relative">
                  <MagnifyingGlass size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="text" value={preFiltroTexto} onChange={e => setPreFiltroTexto(e.target.value)}
                    placeholder="Buscar nombre o matrícula..."
                    className="w-full pl-9 pr-4 py-2.5 text-sm border rounded-xl bg-white focus:border-green-500 outline-none transition" />
                </div>
                <select value={preFiltroCarrera} onChange={e => setPreFiltroCarrera(e.target.value)}
                  className="w-full pl-3 pr-4 py-2.5 text-sm border rounded-xl bg-white focus:border-green-500 outline-none">
                  <option value="">Todas las carreras</option>
                  {CARRERAS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="overflow-y-auto flex-grow">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-gray-500 uppercase text-xs sticky top-0 shadow-sm z-10">
                  <tr>
                    <th className="px-4 py-3">Alumno</th>
                    <th className="px-4 py-3">Matrícula</th>
                    <th className="px-4 py-3 text-center">Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {preregistrosFiltrados.length === 0 && (
                    <tr><td colSpan="3" className="text-center py-8 text-gray-400">No hay preregistros que coincidan.</td></tr>
                  )}
                  {preregistrosFiltrados.map(pre => (
                    <tr key={pre.id} className="border-t hover:bg-slate-50 transition">
                      <td className="px-4 py-3">
                        <p className="font-bold text-slate-800">{pre.nombre}</p>
                        <span className="text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-100 px-2 py-0.5 rounded-full">
                          {pre.carrera}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-600">{pre.matricula}</td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button onClick={() => editarPreregistro(pre)}
                            className="bg-blue-50 text-blue-600 hover:bg-blue-100 p-2 rounded-lg transition" title="Editar">
                            <PencilSimple size={16} />
                          </button>
                          <button onClick={() => eliminarPreregistro(pre.id)}
                            className="bg-red-50 text-red-500 hover:bg-red-100 p-2 rounded-lg transition" title="Eliminar">
                            <Trash size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-col gap-6 sticky top-24">
            <div className="bg-white rounded-2xl border shadow-sm p-6">
              <h3 className="font-bold text-lg mb-4 text-slate-800 border-b pb-3 flex items-center gap-2">
                <Users size={18} className="text-green-600" />
                {preEditId ? "Editar Preregistro" : "Agregar Uno a Uno"}
              </h3>
              <form onSubmit={agregarPreregistro} className="space-y-4">
                <input type="text" value={preNombre} onChange={e => setPreNombre(e.target.value)} required
                  placeholder="Nombre Completo"
                  className="w-full p-3 rounded-lg border bg-gray-50 focus:bg-white focus:border-green-500 outline-none transition" />
                <input type="text" value={preMatricula} onChange={e => setPreMatricula(e.target.value)} required
                  placeholder="Matrícula"
                  className="w-full p-3 rounded-lg border bg-gray-50 focus:bg-white focus:border-green-500 outline-none transition" />
                <select value={preCarrera} onChange={e => setPreCarrera(e.target.value)} required
                  className="w-full p-3 rounded-lg border bg-gray-50 focus:bg-white focus:border-green-500 outline-none transition">
                  <option value="">Selecciona una carrera...</option>
                  {CARRERAS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                {msgPre && (
                  <p className={`text-sm text-center font-medium p-3 rounded-lg ${msgPre.tipo === "ok" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
                    {msgPre.texto}
                  </p>
                )}
                <button type="submit"
                  className={`w-full text-white font-bold py-3.5 rounded-xl transition shadow-lg flex justify-center items-center gap-2 ${preEditId ? "bg-blue-600 hover:bg-blue-700" : "bg-slate-900 hover:bg-slate-800"}`}>
                  <FloppyDisk size={18} /> {preEditId ? "Guardar Cambios" : "+ Guardar Alumno"}
                </button>
                {preEditId && (
                  <button type="button" onClick={resetPreForm}
                    className="w-full text-xs font-bold text-gray-400 hover:text-gray-600 py-2 transition">
                    Cancelar Edición
                  </button>
                )}
              </form>
            </div>

            <div className="bg-white rounded-2xl border shadow-sm p-6">
              <h3 className="font-bold text-lg mb-2 text-slate-800 border-b pb-3 flex items-center gap-2">
                <UploadSimple size={18} className="text-green-600" /> Carga Masiva (Excel)
              </h3>
              <p className="text-xs text-gray-500 mb-4">Sube un archivo .xlsx o .csv con las columnas: <b>Nombre, Matricula, Carrera</b>.</p>
              <button className="w-full bg-green-50 text-green-700 font-bold py-3.5 rounded-xl border border-green-200 hover:bg-green-100 transition flex items-center justify-center gap-2">
                <UploadSimple size={18} /> Seleccionar Archivo
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}