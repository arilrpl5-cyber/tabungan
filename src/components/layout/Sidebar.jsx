import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Wallet,
  History,
  FileText,
  Settings,
  LogOut,
  Menu,
  ChevronRight,
  Activity,
  TrendingUp,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useStaggerChildren } from '../../hooks/useGSAP'

const menuItems = {
  admin: [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: Users, label: 'Anggota', path: '/members' },
    { icon: Wallet, label: 'Setoran', path: '/deposits' },
    { icon: Wallet, label: 'Penarikan', path: '/withdrawals' },
    { icon: History, label: 'Transaksi', path: '/transactions' },
    { icon: FileText, label: 'Laporan', path: '/reports' },
    { icon: Settings, label: 'Pengaturan', path: '/settings' },
  ],
  petugas: [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: Users, label: 'Anggota', path: '/members' },
    { icon: Wallet, label: 'Setoran', path: '/deposits' },
    { icon: Wallet, label: 'Penarikan', path: '/withdrawals' },
    { icon: History, label: 'Transaksi', path: '/transactions' },
  ],
  anggota: [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: Activity, label: 'Riwayat', path: '/transactions' },
    { icon: Settings, label: 'Profil', path: '/settings' },
  ],
}

const Sidebar = ({
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const items = menuItems[user?.role || 'anggota']
  const menuRef = useStaggerChildren({ delay: 0.1 })

  const isActive = (path) => location.pathname === path

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-border transition-transform duration-300 ease-in-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } ${collapsed ? 'md:-translate-x-full' : 'md:translate-x-0'}`}
      >
        <div className="flex items-center justify-between h-16 px-6 bg-white border-b border-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <span className="text-xl font-bold text-text whitespace-nowrap">
              TABUNGAN DIGITAL
            </span>
          </div>
          <button
            onClick={onToggleCollapse}
            aria-label="Ciutkan menu samping"
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>

        <nav ref={menuRef} className="mt-4 px-3 space-y-1">
          {items.map((item) => {
            const Icon = item.icon
            const active = isActive(item.path)
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onCloseMobile}
                className={`sidebar-link flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  active
                    ? 'bg-blue-50 text-blue-600 shadow-sm shadow-blue-100'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="font-medium whitespace-nowrap">{item.label}</span>
                {active && <ChevronRight className="w-4 h-4 ml-auto text-blue-600" />}
              </Link>
            )
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-border">
          <button
            onClick={handleLogout}
            className="sidebar-link flex items-center gap-3 w-full text-red-600 hover:bg-red-50"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span className="font-medium">Keluar</span>
          </button>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
