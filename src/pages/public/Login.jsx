import { useState } from "react"
import { useAuth } from "../../context/AuthContext"
import { db } from "../../firebase/config"
import { collection, query, where, getDocs } from "firebase/firestore"
import { useNavigate } from "react-router-dom"
import { LockKey } from "@phosphor-icons/react"
import CryptoJS from "crypto-js"

export default function Login() {
  const [matricula, setMatricula] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const { setCurrentStudent } = useAuth()
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const hashedPassword = CryptoJS.SHA256(password).toString()

      const q = query(
        collection(db, "students"),
        where("matricula", "==", matricula),
        where("password", "==", hashedPassword)
      )
      const snapshot = await getDocs(q)

      if (snapshot.empty) {
        setError("Matrícula o contraseña incorrectos")
        setLoading(false)
        return
      }

      const alumno = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() }
      setCurrentStudent(alumno)
      navigate("/dashboard")

    } catch (err) {
      setError("Error: " + err.message)
      setLoading(false)
    }
  }

  return (
    <div className="fade-in max-w-sm mx-auto mt-16">
      <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100">

        {/* Ícono y título */}
        <div className="text-center mb-8">
          <div className="inline-block p-3 bg-green-100 text-green-700 rounded-full mb-4">
            <LockKey size={32} />
          </div>
          <h2 className="text-2xl font-bold">Acceso Seguro</h2>
        </div>

        {/* Formulario */}
        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="text"
            value={matricula}
            onChange={(e) => setMatricula(e.target.value)}
            placeholder="Matrícula (Ej: 23306015)"
            required
            className="w-full p-3 rounded-lg border focus:ring-2 ring-green-200 outline-none"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Contraseña"
            required
            className="w-full p-3 rounded-lg border focus:ring-2 ring-green-200 outline-none"
          />

          <div className="text-right">
            <a className="text-xs text-green-600 font-medium hover:underline cursor-pointer">
              ¿Olvidaste tu contraseña?
            </a>
          </div>

          {error && (
            <p className="text-red-500 text-xs text-center">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-slate-900 text-white font-bold py-3 rounded-lg hover:bg-slate-800 transition"
          >
            {loading ? "Verificando..." : "Ingresar"}
          </button>
        </form>
      </div>
    </div>
  )
}