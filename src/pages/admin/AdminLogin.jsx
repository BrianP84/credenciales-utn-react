import { useState } from "react"
import { useAuth } from "../../context/AuthContext"
import { db } from "../../firebase/config"
import { collection, query, where, getDocs } from "firebase/firestore"
import { useNavigate } from "react-router-dom"
import { ShieldStar } from "@phosphor-icons/react"
import CryptoJS from "crypto-js"

export default function AdminLogin() {
  const [usuario, setUsuario] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const { setCurrentAdmin } = useAuth()
  const navigate = useNavigate()

const handleLogin = async (e) => {
  e.preventDefault()
  setError("")
  setLoading(true)

  try {
    const hashedPassword = CryptoJS.SHA256(password).toString()

    const q = query(
      collection(db, "admins"),
      where("email", "==", usuario),
      where("password", "==", hashedPassword)
    )
    const snapshot = await getDocs(q)

    if (snapshot.empty) {
      setError("Credenciales incorrectas")
      setLoading(false)
      return
    }

    const admin = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() }
    setCurrentAdmin(admin)
    navigate("/admin/panel")

  } catch (err) {
    setError("Error: " + err.message)
    setLoading(false)
  }
}

  return (
    <div className="fade-in max-w-sm mx-auto mt-16">
      <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100">

        <div className="text-center mb-8">
          <div className="inline-block p-3 bg-red-100 text-red-600 rounded-full mb-4">
            <ShieldStar size={32} />
          </div>
          <h2 className="text-2xl font-bold">Portal Administrador</h2>
          <p className="text-gray-400 text-sm mt-1">Acceso restringido — Rectoría</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">Usuario</label>
            <input
              type="text"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              required
              placeholder="Correo electrónico"
              className="w-full p-3 rounded-lg border bg-gray-50 focus:bg-white focus:border-red-400 focus:ring-2 focus:ring-red-100 outline-none transition"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Contraseña"
              className="w-full p-3 rounded-lg border bg-gray-50 focus:bg-white focus:border-red-400 focus:ring-2 focus:ring-red-100 outline-none transition"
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
            className="w-full bg-red-600 text-white font-bold py-3.5 rounded-xl hover:bg-red-700 transition flex items-center justify-center gap-2 shadow-lg"
          >
            {loading ? "Verificando..." : "Ingresar"}
          </button>
        </form>

        <div className="mt-4 text-center">
          <button onClick={() => navigate("/login")} className="text-xs text-gray-400 hover:text-gray-600">
            ← Portal Alumno
          </button>
        </div>
      </div>
    </div>
  )
}