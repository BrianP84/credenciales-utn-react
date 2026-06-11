import { useNavigate } from "react-router-dom"

export default function Footer() {
  const navigate = useNavigate()

  return (
    <footer className="bg-white border-t border-gray-200 mt-auto py-8 text-sm text-gray-500">
      <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
        <div>© 2026 CredencialesUTN. Todos los derechos reservados.</div>
        <div className="text-center md:text-right">
          <p>Desarrollado por: <strong>José Gustavo López García</strong> & <strong>Brian Poom</strong></p>
          <div className="flex gap-4 justify-center md:justify-end mt-2">
            <a onClick={() => navigate("/")} className="hover:text-green-700 cursor-pointer">Mapa del Sitio</a>
            <a className="hover:text-green-700 cursor-pointer">Contacto</a>
          </div>
        </div>
      </div>
    </footer>
  )
}