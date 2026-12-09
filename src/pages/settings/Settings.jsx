import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, Palette, Database, Info } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import db from '../../database/db'
import ProtectedRoute from '../../components/layout/ProtectedRoute'
import toast from 'react-hot-toast'

const SettingsContent = () => {
  const { user } = useAuth()
  const [settings, setSettings] = useState({})
  const [activeTab, setActiveTab] = useState('profile')
  const [formData, setFormData] = useState({})

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    const items = await db.settings.toArray()
    const obj = {}
    items.forEach((item) => {
      obj[item.key] = item.value
    })
    setSettings(obj)
    setFormData({ ...obj })
  }

  const handleSave = async () => {
    try {
      for (const [key, value] of Object.entries(formData)) {
        await db.settings.where('key').equals(key).modify({ value })
        if ((await db.settings.where('key').equals(key).count()) === 0) {
          await db.settings.add({ key, value })
        }
      }
      toast.success('Pengaturan berhasil disimpan')
    } catch (err) {
      toast.error('Gagal menyimpan pengaturan')
    }
  }

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-text">Pengaturan Sistem</h1>
            <p className="text-gray-600">Konfigurasi identitas dan preferensi aplikasi</p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="w-full md:w-64 shrink-0">
            <div className="flex gap-1 flex-col">
              {[['profile', 'Profil', User], ['appearance', 'Tampilan', Palette], ['database', 'Database', Database], ['system', 'Sistem', Info]].map(([key, label, Icon]) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm transition-all ${
                    activeTab === key
                      ? 'bg-blue-50 text-blue-600 font-medium'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 card">
            {activeTab === 'profile' && (
              <div className="p-6">
                <h3 className="text-lg font-bold text-text mb-6">Profil Pengguna</h3>
                <div className="space-y-4">
                  <div>
                    <label className="label-text">Nama Lengkap</label>
                    <input type="text" className="input-field" disabled value={user?.name || ''} />
                  </div>
                  <div>
                    <label className="label-text">Username</label>
                    <input type="text" className="input-field" disabled value={user?.username || ''} />
                  </div>
                  <div>
                    <label className="label-text">Role</label>
                    <input type="text" className="input-field" disabled value={user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1) || ''} />
                  </div>
                </div>
              </div>
            )}
            {activeTab === 'appearance' && (
              <div className="p-6">
                <h3 className="text-lg font-bold text-text mb-6">Tampilan Aplikasi</h3>
                <div className="space-y-4">
                  <div>
                    <label className="label-text">Mode Tampilan</label>
                    <select className="input-field" value={formData.theme || 'light'} onChange={(e) => setFormData({ ...formData, theme: e.target.value })}>
                      <option value="light">Terang</option>
                      <option value="dark">Gelap</option>
                    </select>
                  </div>
                  <div>
                    <label className="label-text">Bahasa</label>
                    <select className="input-field" value={formData.language || 'id'} onChange={(e) => setFormData({ ...formData, language: e.target.value })}>
                      <option value="id">Bahasa Indonesia</option>
                      <option value="en">English</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
            {activeTab === 'database' && (
              <div className="p-6">
                <h3 className="text-lg font-bold text-text mb-6">Manajemen Database</h3>
                <p className="text-gray-600 mb-4">Semua data disimpan secara lokal di browser menggunakan IndexedDB.</p>
                <div className="space-y-3">
                  <button onClick={handleSave} className="btn-primary flex w-fit items-center gap-2">
                    <Save className="w-4 h-4" /> Simpan Pengaturan
                  </button>
                </div>
              </div>
            )}
            {activeTab === 'system' && (
              <div className="p-6">
                <h3 className="text-lg font-bold text-text mb-6">Informasi Sistem</h3>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Nama Aplikasi</span>
                    <span className="font-medium text-text">{settings.appName || 'Sistem Informasi Tabungan Digital'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Lembaga</span>
                    <span className="font-medium text-text">{settings.institutionName || 'Lembaga Tabungan Digital'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Versi</span>
                    <span className="font-medium text-text">1.0.0</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Penyimpanan</span>
                    <span className="font-medium text-text">IndexedDB (Lokal Browser)</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}

export default SettingsContent
