import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, User, Plus, Calendar, Calculator } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import db from '../../database/db'
import { formatCurrency } from '../../utils/helpers'
import ProtectedRoute from '../../components/layout/ProtectedRoute'
import toast from 'react-hot-toast'
import Swal from 'sweetalert2'

const DepositsContent = () => {
  const [members, setMembers] = useState([])
  const [formData, setFormData] = useState({
    memberId: '',
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
  })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { user } = useAuth()

  useEffect(() => {
    loadMembers()
  }, [])

  const loadMembers = async () => {
    const data = await db.members.where('status').equals('aktif').toArray()
    setMembers(data)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const member = await db.members.get(formData.memberId)
      if (!member) throw new Error('Anggota tidak ditemukan')

      const amount = parseInt(formData.amount)
      if (!amount || amount <= 0) throw new Error('Nominal harus lebih dari nol')

      const result = await Swal.fire({
        title: 'Konfirmasi Setoran',
        html: `
          <div class="text-left space-y-2">
            <p><strong>Anggota:</strong> ${member.name} (${member.memberId})</p>
            <p><strong>Nominal:</strong> ${formatCurrency(amount)}</p>
            <p><strong>Keterangan:</strong> ${formData.description || '-'}</p>
          </div>
        `,
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#2563EB',
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'Ya, Setor',
        cancelButtonText: 'Batal',
      })

      if (!result.isConfirmed) {
        setLoading(false)
        return
      }

      const transactionCode = await db.transactions.add({
        transactionCode: `SET-${Date.now().toString().slice(-6)}`,
        memberId: formData.memberId,
        type: 'setoran',
        amount,
        date: formData.date,
        balanceAfter: 0, // will update below
        description: formData.description,
        createdBy: user?.username,
        createdAt: new Date().toISOString(),
      })

      // Get current balance
      let account = await db.savingsAccounts.where('memberId').equals(formData.memberId).first()
      if (!account) {
        account = { id: await db.savingsAccounts.add({ memberId: formData.memberId, balance: 0 }), memberId: formData.memberId, balance: 0 }
      }

      const newBalance = account.balance + amount
      await db.savingsAccounts.update(account.id, { balance: newBalance })

      // Update balance after in transaction
      await db.transactions.update(transactionCode, { balanceAfter: newBalance })

      // Activity log
      await db.activityLogs.add({
        userId: user?.id,
        action: 'setoran',
        details: `Setoran ${formatCurrency(amount)} untuk ${member.name}`,
        date: new Date().toISOString(),
      })

      toast.success('Setoran berhasil disimpan')
      setFormData({ memberId: '', amount: '', description: '', date: new Date().toISOString().split('T')[0] })
      navigate('/transactions')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <ProtectedRoute allowedRoles={['admin', 'petugas']}>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-text">Transaksi Setoran</h1>
            <p className="text-gray-600">Catat setoran tabungan anggota</p>
          </div>
        </div>

        <div className="card max-w-2xl">
          <div className="p-6 border-b border-border flex items-center justify-between">
            <h2 className="text-lg font-bold text-text">Formulir Setoran</h2>
          </div>
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="label-text">Pilih Anggota</label>
                <select
                  value={formData.memberId}
                  onChange={(e) => setFormData({ ...formData, memberId: e.target.value })}
                  className="input-field"
                  required
                >
                  <option value="">Pilih anggota</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.memberId})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-text">Tanggal Setoran</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="input-field"
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="label-text">Nominal Setoran</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">Rp</span>
                  <input
                    type="number"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    placeholder="0"
                    className="input-field pl-8"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="label-text">Keterangan</label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Contoh: Setoran bulanan Januari"
                  className="input-field"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Memproses...' : 'Simpan Setoran'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </ProtectedRoute>
  )
}

export default DepositsContent
