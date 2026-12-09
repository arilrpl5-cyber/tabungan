import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Search, Bell, User, Moon, Sun, Menu, LayoutDashboard } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const Navbar = ({ collapsed = false, onToggleMobile }) => {
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const location = useLocation()
  const { user, logout } = useAuth()

  const toggleDarkMode = () => {
    setDarkMode(!darkMode)
    document.documentElement.classList.toggle('dark')
  }

  return (
    <nav
      className={`fixed top-0 left-0 right-0 h-16 z-30 flex items-center justify-between px-4 md:px-6 bg-white/85 backdrop-blur-md border-b border-border shadow-sm transition-[left] duration-300 ease-in-out ${
        !collapsed ? 'md:left-64' : ''
      }`}
    >
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleMobile}
          aria-label="Buka menu navigasi"
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 md:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>
        <Link
          to="/dashboard"
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white font-bold shadow-lg shadow-primary/20"
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="hidden sm:inline">Dashboard</span>
        </Link>
      </div>

      <div className="flex items-center gap-6">
        <div className="hidden md:flex items-center">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Cari anggota, transaksi, atau Laporan..."
              className="input-field pl-10"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          {darkMode ? (
            <button onClick={toggleDarkMode} className="p-2 rounded-lg hover:bg-gray-100 text-gray-600" title="Mode Terang">
              <Sun className="w-5 h-5" />
            </button>
          ) : (
            <button onClick={toggleDarkMode} className="p-2 rounded-lg hover:bg-gray-100 text-gray-600" title="Mode Gelap">
              <Moon className="w-5 h-5" />
            </button>
          )}

          <div className="relative group">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2 p-2 rounded-full hover:bg-gray-100"
            >
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-sm font-medium">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white border border-border rounded-xl shadow-lg py-2 z-50">
                <div className="px-4 py-3 border-b border-border">
                  <p className="text-sm font-semibold text-text">{user?.name}</p>
                  <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
                </div>
                <Link
                  to="/settings"
                  onClick={() => setUserMenuOpen(false)}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg"
                >
                  <User className="w-4 h-4" />
                  Profil
                </Link>
                <button
                  onClick={() => {
                    setUserMenuOpen(false)
                    logout()
                  }}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <LogOutIcon className="w-4 h-4" />
                  Keluar
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

const LogOutIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
)

export default Navbar
