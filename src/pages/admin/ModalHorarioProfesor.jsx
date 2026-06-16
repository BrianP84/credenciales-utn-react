import { useState, useEffect } from "react"
import { db } from "../../firebase/config"
import { collection, getDocs } from "firebase/firestore"
import { X, Clock, BookOpen, Users } from "@phosphor-icons/react"

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes']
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

export default function ModalHorarioProfesor({ profesor, onClose }) {
  const [loading, setLoading] = useState(true)
  const [mapa, setMapa] = useState({})
  const [todasHoras, setTodasHoras] = useState([])
  const [resumenMaterias, setResumenMaterias] = useState({})
  const [colorGrupo, setColorGrupo] = useState({})
  const [totalHoras, setTotalHoras] = useState(0)
  const [error, setError] = useState("")

  useEffect(() => {
    cargarHorario()
  }, [])

  const cargarHorario = async () => {
    try {
      const snap = await getDocs(collection(db, "horarios_grupos"))
      const mapaLocal = {}
      DIAS.forEach(d => { mapaLocal[d] = {} })

      const resumen = {}
      let total = 0
      const gruposUnicos = []
      const colorMap = {}

      snap.docs.forEach((docSnap, idx) => {
        const g = docSnap.data()
        const bloques = g.bloques || []
        const turno = g.turno || 'Matutino'
        const horasGrupo = turno === 'Vespertino'
          ? ['16:30', '17:20', '18:10', '19:00', '19:50', '20:40', '21:30']
          : ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00']

        if (!gruposUnicos.includes(g.grupo)) {
          gruposUnicos.push(g.grupo)
          colorMap[g.grupo] = COLORES[idx % COLORES.length]
        }

        bloques.forEach(b => {
          if (b.profId !== profesor.id) return

          total += b.duracion || 1
          if (!resumen[b.materia]) resumen[b.materia] = { horas: 0, grupos: new Set() }
          resumen[b.materia].horas += b.duracion || 1
          resumen[b.materia].grupos.add(g.grupo)

          const idxB = horasGrupo.indexOf(b.hora)
          for (let i = 0; i < (b.duracion || 1); i++) {
            const h = horasGrupo[idxB + i]
            if (!h || !mapaLocal[b.dia]) continue
            if (!mapaLocal[b.dia][h]) mapaLocal[b.dia][h] = []
            mapaLocal[b.dia][h].push({
              materia: b.materia, grupo: g.grupo, salon: b.salon,
              hora: b.hora, duracion: b.duracion || 1, esInicio: i === 0
            })
          }
        })
      })

      const horas = [...new Set(
        Object.values(mapaLocal).flatMap(d => Object.keys(d))
      )].sort()

      setMapa(mapaLocal)
      setTodasHoras(horas)
      setResumenMaterias(resumen)
      setColorGrupo(colorMap)
      setTotalHoras(total)
    } catch (err) {
      setError("Error al cargar el horario: " + err.message)
    }
    setLoading(false)
  }

  const materiasOrdenadas = Object.entries(resumenMaterias).sort((a, b) => b[1].horas - a[1].horas)

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b bg-slate-50 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-bold text-sm border border-blue-200">
              {profesor.nombre?.charAt(0)}
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-lg leading-tight">Horario de {profesor.nombre}</h3>
              <p className="text-xs text-slate-500">Clases asignadas en todos los grupos</p>
            </div>
          </div>
          <button onClick={onClose}
            className="text-slate-400 hover:text-slate-600 bg-slate-100 hover:bg-slate-200 p-2 rounded-lg transition">
            <X size={20} />
          </button>
        </div>

        {/* Contenido */}
        <div className="flex-grow overflow-y-auto p-5">
          {loading && (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
            </div>
          )}

          {error && (
            <div className="text-center py-10 text-red-500">
              <p className="text-sm">{error}</p>
            </div>
          )}

          {!loading && !error && todasHoras.length === 0 && (
            <div className="text-center py-16 text-slate-400">
              <p className="text-lg font-medium">Este docente no tiene clases asignadas en ningún grupo.</p>
              <p className="text-sm mt-1">Asígnale clases desde el Editor de Horarios.</p>
            </div>
          )}

          {!loading && !error && todasHoras.length > 0 && (
            <>
              {/* Pills resumen */}
              <div className="flex gap-2 flex-wrap mb-5">
                <span className="text-xs font-bold bg-blue-50 border border-blue-200 text-blue-700 px-3 py-1.5 rounded-full flex items-center gap-1">
                  <Clock size={12} /> {totalHoras}h semanales
                </span>
                <span className="text-xs font-bold bg-slate-100 border border-slate-200 text-slate-600 px-3 py-1.5 rounded-full flex items-center gap-1">
                  <BookOpen size={12} /> {materiasOrdenadas.length} materia{materiasOrdenadas.length !== 1 ? 's' : ''}
                </span>
                {totalHoras > 20 && (
                  <span className="text-xs font-bold bg-amber-50 border border-amber-200 text-amber-700 px-3 py-1.5 rounded-full">
                    ⚠ Carga alta
                  </span>
                )}
              </div>

              {/* Tabla horario */}
              <div className="overflow-x-auto mb-5">
                <table className="w-full text-xs text-center border-collapse rounded-xl overflow-hidden border border-slate-200">
                  <thead className="bg-slate-100 text-slate-500 uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="p-2.5 border-r border-b border-slate-200 w-16 bg-slate-200/50">Hora</th>
                      {DIAS.map(d => (
                        <th key={d} className="p-2.5 border-b border-r border-slate-200 font-bold">{d}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {todasHoras.map(hora => (
                      <tr key={hora}>
                        <td className="p-2 font-bold text-slate-500 bg-slate-50 border-r border-b border-slate-200 text-[10px] whitespace-nowrap">
                          {hora}
                        </td>
                        {DIAS.map(dia => {
                          const celdas = mapa[dia]?.[hora] || []
                          if (celdas.length === 0) {
                            return <td key={dia} className="p-1 border-r border-b border-slate-100 bg-white"></td>
                          }
                          const c = celdas[0]
                          const color = colorGrupo[c.grupo] || COLORES[0]
                          if (!c.esInicio) return null
                          return (
                            <td key={dia} rowSpan={c.duracion}
                              className={`p-2 border-r border-b ${color} border align-top`}>
                              <div className="font-bold text-[10px] leading-tight mb-1 uppercase tracking-wide">{c.materia}</div>
                              <div className="font-bold text-[11px] bg-white/60 rounded px-1 py-0.5 inline-block">{c.grupo}</div>
                              {c.salon && <div className="text-[10px] opacity-75 mt-1">📍 {c.salon}</div>}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Leyenda + Resumen materias */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                  <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1">
                    <Users size={12} /> Grupos
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {Object.keys(colorGrupo).filter(g =>
                      Object.values(resumenMaterias).some(m => m.grupos.has(g))
                    ).map(g => (
                      <span key={g} className={`text-xs font-bold border px-2.5 py-1 rounded-full ${colorGrupo[g]}`}>{g}</span>
                    ))}
                  </div>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                  <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1">
                    <BookOpen size={12} /> Materias
                  </h4>
                  <div className="space-y-1.5">
                    {materiasOrdenadas.map(([mat, info]) => (
                      <div key={mat} className="flex items-center justify-between py-1 border-b border-slate-100 last:border-0">
                        <span className="text-sm font-semibold text-slate-700 truncate">{mat}</span>
                        <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                          <span className="text-xs text-slate-400">{[...info.grupos].join(', ')}</span>
                          <span className="text-xs font-bold bg-slate-100 border border-slate-200 text-slate-600 px-2 py-0.5 rounded-full">{info.horas}h/sem</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}