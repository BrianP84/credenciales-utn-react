import { useAuth } from "../context/AuthContext"
import { useNavigate } from "react-router-dom"
import { IdentificationCard, MagnifyingGlass, Tray, SignIn, ChalkboardTeacher, ShieldStar, List } from "@phosphor-icons/react"
import { useState } from "react"

export default function NavBar() {
  const { currentStudent, currentProfesor, currentAdmin, logoutAll } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => {
    logoutAll()
    navigate("/login")
  }

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <nav className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">

        {/* Logo */}
        <a onClick={() => navigate("/")} className="flex items-center gap-2 group flex-shrink-0 cursor-pointer">
          <div className="bg-green-700 text-white p-1.5 rounded-lg group-hover:bg-green-800 transition">
            <IdentificationCard size={24} />
          </div>
          <span className="font-bold text-xl tracking-tight text-slate-900 hidden sm:block">
            Credenciales<span className="text-green-700">UTN</span>
          </span>
        </a>

        {/* Buscador */}
        <div className="hidden md:block flex-grow max-w-sm mx-4">
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <MagnifyingGlass size={16} />
            </div>
            <input type="text" placeholder="Buscar matrícula..."
              className="w-full bg-slate-100 text-sm rounded-full pl-10 pr-4 py-2 border-transparent focus:bg-white focus:border-green-500 transition" />
          </div>
        </div>

        {/* Menú Desktop */}
        <div className="hidden lg:flex items-center gap-6">
          <ul className="flex gap-5 text-sm font-medium text-slate-600">
            <li><a onClick={() => navigate("/")} className="hover:text-green-700 transition cursor-pointer">Inicio</a></li>
          </ul>
          <div className="h-6 w-px bg-gray-300"></div>
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/")} className="text-slate-500 hover:text-green-700 transition" title="Buzón">
              <Tray size={20} />
            </button>

            {/* Si no hay sesión */}
            {!currentStudent && !currentProfesor && !currentAdmin && (
              <div className="flex items-center gap-2">
                <button onClick={() => navigate("/login")}
                  className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 transition flex items-center gap-2">
                  <SignIn size={16} /> Acceso
                </button>
                <button onClick={() => navigate("/profesor")}
                  className="border border-blue-300 text-blue-600 px-2 py-2 rounded-lg text-sm hover:bg-blue-50 transition flex items-center" title="Portal Docente">
                  <ChalkboardTeacher size={20} />
                </button>
                <button onClick={() => navigate("/admin")}
                  className="border border-red-300 text-red-500 px-2 py-2 rounded-lg text-sm hover:bg-red-50 transition flex items-center" title="Portal Admin">
                  <ShieldStar size={20} />
                </button>
              </div>
            )}

            {/* Si hay sesión de alumno */}
            {currentStudent && (
              <div className="flex items-center gap-3">
                <img src={currentStudent.foto} className="w-8 h-8 rounded-full object-cover" />
                <span className="text-sm font-medium text-slate-700">{currentStudent.nombre}</span>
                <button onClick={handleLogout}
                  className="text-red-500 text-sm hover:text-red-700 transition">Salir</button>
              </div>
            )}
          </div>
        </div>

        {/* Botón móvil */}
        <button onClick={() => setMenuOpen(!menuOpen)} className="lg:hidden text-slate-600 text-2xl">
          <List size={24} />
        </button>
      </nav>

      {/* Menú móvil */}
      {menuOpen && (
        <div className="lg:hidden bg-white px-6 py-4 space-y-4 shadow-lg border-t">
          <a onClick={() => { navigate("/"); setMenuOpen(false) }} className="block text-lg border-b pb-2 cursor-pointer">Inicio</a>
          <a onClick={() => { navigate("/login"); setMenuOpen(false) }} className="block mt-4 bg-green-700 text-white text-center py-3 rounded-lg font-bold">Portal Alumno</a>
          <a onClick={() => { navigate("/profesor"); setMenuOpen(false) }} className="block bg-blue-600 text-white text-center py-3 rounded-lg font-bold">Portal Docente</a>
          <a onClick={() => { navigate("/admin"); setMenuOpen(false) }} className="block bg-red-600 text-white text-center py-3 rounded-lg font-bold">Portal Admin</a>
        </div>
      )}
    </header>
  )
}