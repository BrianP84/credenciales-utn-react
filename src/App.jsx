import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Login from './pages/public/Login'
import Dashboard from './pages/alumno/Dashboard'
import NavBar from './components/NavBar'
import Home from './pages/public/Home'
import Footer from './components/Footer'
import ProfesorLogin from './pages/docente/ProfesorLogin'
import ProfesorDashboard from './pages/docente/ProfesorDashboard'
import PasarLista from './pages/docente/PasarLista'
import AdminLogin from './pages/admin/AdminLogin'
import AdminPanel from './pages/admin/AdminPanel'

function App() {
  return (
    <BrowserRouter>
      <div className="bg-slate-50 text-slate-800 flex flex-col min-h-screen">
        <NavBar />
        <main className="container mx-auto px-4 py-8 flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<div>Registro</div>} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profesor" element={<ProfesorLogin />} />
            <Route path="/profesor/dashboard" element={<ProfesorDashboard />} />
            <Route path="/profesor/lista" element={<PasarLista />} />
            <Route path="/admin" element={<AdminLogin />} />
            <Route path="/admin/panel" element={<AdminPanel />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  )
}

export default App