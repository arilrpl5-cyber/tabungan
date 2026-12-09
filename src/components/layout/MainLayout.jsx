import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Navbar from './Navbar'

const MainLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className="min-h-screen bg-background">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((v) => !v)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <Navbar
        collapsed={collapsed}
        onToggleMobile={() => setMobileOpen((v) => !v)}
      />
      <div
        className={`pt-24 p-4 md:pr-6 md:pb-6 transition-[padding] duration-300 ease-in-out ${
          collapsed ? 'md:pl-6' : 'md:pl-64'
        }`}
      >
        <main className="mt-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default MainLayout
