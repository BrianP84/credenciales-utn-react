import { useState } from "react"
import { useAuth } from "../../context/AuthContext"
import { db } from "../../firebase/config"
import { collection, query, where, getDocs } from "firebase/firestore"
import { useNavigate } from "react-router-dom"
import { ChalkboardTeacher } from "@phosphor-icons/react"
import CryptoJS from "crypto-js"

export default function ProfesorLogin() {
  const [nomina, setNomina] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const { setCurrentProfesor } = useAuth()
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const nominaUpper = nomina.toUpperCase()

      const q = query(
        collection(db, "profesores"),
        where("nomina", "==", nominaUpper)
      )
      const snapshot = await getDocs(q)

      if (snapshot.empty) {
        setError("Número de nómina no encontrado")
        setLoading(false)
        return
      }

      const profesor = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() }

      // La contraseña por defecto es la nómina
      const passwordCorrecta = profesor.password || nominaUpper
      if (password !== passwordCorrecta && password !== nominaUpper) {
        setError("Contraseña incorrecta")
        setLoading(false)
        return
      }

      setCurrentProfesor(profesor)
      navigate("/profesor/dashboard")

    } catch (err) {
      setError("Error: " + err.message)
      setLoading(false)
    }
  }

  return (
    <div className="fade-in max-w-sm mx-auto mt-16">
      <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100">

        <div className="text-center mb-8">
          <div className="inline-block p-3 bg-blue-100 text-blue-600 rounded-full mb-4">
            <ChalkboardTeacher size={32} />
          </div>
          <h2 className="text-2xl font-bold">Portal Docente</h2>
          <p className="text-gray-400 text-sm mt-1">Accede con tu número de nómina</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">Número de Nómina</label>
            <input
              type="text"
              value={nomina}
              onChange={(e) => setNomina(e.target.value)}
              required
              placeholder="Ej: PRO-001"
              className="w-full p-3 rounded-lg border bg-gray-50 focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition uppercase"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Por defecto: tu nómina"
              className="w-full p-3 rounded-lg border bg-gray-50 focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition"
            />
          </div>

          {error && (
            <div className="text-sm text-center font-medium p-3 rounded-lg bg-red-50 text-red-600">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white font-bold py-3.5 rounded-xl hover:bg-blue-700 transition flex items-center justify-center gap-2 shadow-lg"
          >
            {loading ? "Verificando..." : "Ingresar"}
          </button>
        </form>

        <p className="text-center text-xs text-gray-400 mt-4">
          Tu contraseña por defecto es tu número de nómina.<br />
          Si no puedes entrar, contacta a administración.
        </p>
        <div className="mt-4 text-center">
          <button onClick={() => navigate("/login")} className="text-xs text-gray-400 hover:text-gray-600">
            ← Portal Alumno
          </button>
        </div>
      </div>
    </div>
  )
}