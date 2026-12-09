import { useState, useEffect, useParams } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Wallet, Activity, Clock, TrendingUp, TrendingDown } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import db from '../../database/db'
import { formatCurrency, formatDate } from '../../utils/helpers'
import ProtectedRoute from '../../components/layout/ProtectedRoute'
import toast from 'react-hot-toast'

const MemberDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [member, setMember] = useState(null)
  const [account, setAccount] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [id])

  const loadData = async () => {
    setLoading(true)
    const m = await db.members.get(Number(id))
    const acc = await db.savingsAccounts.where('memberId').equals(Number(id)).first()
    const txs = await db.transactions.where('memberId').equals(Number(id)).toArray()
    const sorted = [...txs].sort((a, b) => new Date(b.date) - new Date(a.date))

    setMember(m)
    setAccount(acc)
    setTransactions(sorted)
    setLoading(false)
  }

  const totalDeposit = transactions.filter((t) => t.type === 'setoran').reduce((s, t) => s + t.amount, 0)
  const totalWithdrawal = transactions.filter((t) => t.type === 'penarikan').reduce((s, t) => s + t.amount, 0)

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!member) {
    return (
      <div className="flex h-screen items-center justify-center text-gray-500">
        Anggota tidak ditemukan
      </div>
    )
  }

  return (
    <ProtectedRoute allowedRoles={['admin', 'petugas', 'anggota']}>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/members')} className="p-2 rounded-lg hover:bg-gray-100 text-gray-600">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold text-text">Detail Anggota</h1>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-white text-2xl font-bold">
              {member.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold text-text">{member.name}</h2>
              <p className="text-gray-600">{member.memberId} • {member.class || '-'}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="p-4 rounded-xl bg-blue-50">
              <p className="text-xs font-semibold text-blue-600 uppercase">Saldo Saat Ini</p>
              <p className="text-2xl font-bold text-text">{formatCurrency(account?.balance || 0)}</p>
            </div>
            <div className="p-4 rounded-xl bg-green-50">
              <p className="text-xs font-semibold text-green-600 uppercase">Total Setoran</p>
              <p className="text-2xl font-bold text-text">{formatCurrency(totalDeposit)}</p>
            </div>
            <div className="p-4 rounded-xl bg-red-50">
              <p className="text-xs font-semibold text-red-600 uppercase">Total Penarikan</p>
              <p className="text-2xl font-bold text-text">{formatCurrency(totalWithdrawal)}</p>
            </div>
            <div className="p-4 rounded-xl bg-gray-50">
              <p className="text-xs font-semibold text-gray-600 uppercase">Bergabung</p>
              <p className="text-2xl font-bold text-text">{formatDate(member.joinDate)}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card p-6">
              <h3 className="text-lg font-bold text-text mb-4">Informasi Anggota</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Nama Lengkap</span>
                  <span className="font-medium">{member.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Username</span>
                  <span className="font-medium">{member.username}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Kelas / Kelompok</span>
                  <span className="font-medium">{member.class || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Nomor Telepon</span>
                  <span className="font-medium">{member.phone || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Alamat</span>
                  <span className="font-medium">{member.address || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Status</span>
                  <span className={`font-medium ${member.status === 'aktif' ? 'text-green-600' : 'text-red-600'}`}>
                    {member.status}
                  </span>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <h3 className="text-lg font-bold text-text mb-4">Grafik Perkembangan Saldo</h3>
              <div className="h-64">
                <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                  Grafik saldo akan ditampilkan di sini (menggunakan Recharts)
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h3 className="text-lg font-bold text-text">Riwayat Transaksi</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-border">
                    <th className="pb-3 text-xs font-semibold text-gray-600 uppercase">Tanggal</th>
                    <th className="pb-3 text-xs font-semibold text-gray-600 uppercase hidden md:table-cell">Jenis</th>
                    <th className="pb-3 text-xs font-semibold text-gray-600 uppercase text-right">Nominal</th>
                    <th className="pb-3 text-xs font-semibold text-gray-600 uppercase text-right">Saldo</th>
                    <th className="pb-3 text-xs font-semibold text-gray-600 uppercase">Keterangan</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.length > 0 ? (
                    transactions.map((t) => (
                      <tr key={t.id} className="border-b border-border hover:bg-gray-50">
                        <td className="py-3 text-sm text-text">{formatDate(t.date)}</td>
                        <td className="py-3 text-sm hidden md:table-cell">
                          <span className={`text-xs font-medium ${t.type === 'setoran' ? 'text-green-600' : 'text-red-600'}`}>
                            {t.type === 'setoran' ? 'Setoran' : 'Penarikan'}
                          </span>
                        </td>
                        <td className="py-3 text-sm text-text text-right">
                          {t.type === 'setoran' ? '+' : '-'}{formatCurrency(t.amount)}
                        </td>
                        <td className="py-3 text-sm font-medium text-text text-right">{formatCurrency(t.balanceAfter)}</td>
                        <td className="py-3 text-sm text-gray-600">{t.description || '-'}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="py-8 text-center text-gray-500 text-sm">
                        Belum ada transaksi
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}

export default MemberDetail
