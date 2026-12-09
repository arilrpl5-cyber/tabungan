import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Mail, Lock, ChevronRight } from 'lucide-react'

const LOGIN_CREDENTIALS = [
  { username: 'admin', pin: 'admin123', role: 'admin', name: 'Administrator' },
  { username: 'petugas', pin: 'petugas123', role: 'petugas', name: 'Petugas Utama' },
  { username: 'anggota', pin: 'anggota123', role: 'anggota', name: 'Anggota Contoh' },
]

const Login = () => {
  const [username, setUsername] = useState('')
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuth()

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    const found = LOGIN_CREDENTIALS.find(
      (u) => u.username === username && u.pin === pin
    )

    if (!found) {
      setError('Username atau PIN salah')
      return
    }

    setLoading(true)
    setTimeout(() => {
      login(found.username, found.pin)
      setLoading(false)
      navigate('/dashboard')
    }, 800)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
          <div className="bg-primary p-8 text-white">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold">Tabungan Digital</h2>
            </div>
            <p className="opacity-90">Sistem Informasi Tabungan Digital</p>
          </div>

          <div className="p-8 space-y-6">
            <h3 className="text-2xl font-bold text-text">Masuk ke Akun</h3>
            <p className="text-gray-600">Selamat datang kembali. Silakan masuk dengan kredensial Anda.</p>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label-text">Username</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Masukkan username"
                    className="input-field pl-10"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="label-text">PIN / Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="password"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder="Masukkan PIN"
                    className="input-field pl-10"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`btn-primary w-full ${loading ? 'opacity-80 cursor-not-allowed' : ''}`}
              >
                {loading ? 'Memproses...' : 'Masuk'}
              </button>
            </form>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm">
              <p className="text-blue-800 font-medium mb-2">Akun Demo:</p>
              <ul className="text-blue-700 space-y-1 list-disc list-inside">
                <li>admin / admin123 (Admin)</li>
                <li>petugas / petugas123 (Petugas)</li>
                <li>anggota / anggota123 (Anggota)</li>
              </ul>
            </div>
          </div>
        </div>

        <p className="text-center text-gray-600 text-sm mt-6">
          Sistem Informasi Tabungan Digital &copy; {new Date().getFullYear()}
        </p>
      </div>
    </div>
  )
}

export default Login
