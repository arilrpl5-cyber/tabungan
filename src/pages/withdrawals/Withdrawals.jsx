import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, User, Plus, Calendar, Wallet as WalletIcon } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import db from '../../database/db'
import { formatCurrency } from '../../utils/helpers'
import ProtectedRoute from '../../components/layout/ProtectedRoute'
import toast from 'react-hot-toast'
import Swal from 'sweetalert2'

const WithdrawalsContent = () => {
  const [members, setMembers] = useState([])
  const [selectedMember, setSelectedMember] = useState(null)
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

  const handleMemberChange = async (e) => {
    const id = e.target.value
    const member = await db.members.get(id)
    const account = await db.savingsAccounts.where('memberId').equals(id).first()
    setSelectedMember({ ...member, balance: account?.balance || 0 })
    setFormData({ ...formData, memberId: id, amount: '' })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const member = await db.members.get(formData.memberId)
      if (!member) throw new Error('Anggota tidak ditemukan')

      const amount = parseInt(formData.amount)
      if (!amount || amount <= 0) throw new Error('Nominal harus lebih dari nol')

      let account = await db.savingsAccounts.where('memberId').equals(formData.memberId).first()
      if (!account || account.balance < amount) {
        throw new Error('Saldo anggota tidak mencukupi')
      }

      const result = await Swal.fire({
        title: 'Konfirmasi Penarikan',
        html: `
          <div class="text-left space-y-2">
            <p><strong>Anggota:</strong> ${member.name} (${member.memberId})</p>
            <p><strong>Saldo Saat Ini:</strong> ${formatCurrency(account.balance)}</p>
            <p><strong>Nominal Penarikan:</strong> ${formatCurrency(amount)}</p>
            <p><strong>Sisa Saldo:</strong> ${formatCurrency(account.balance - amount)}</p>
            <p><strong>Keterangan:</strong> ${formData.description || '-'}</p>
          </div>
        `,
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#dc2626',
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'Ya, Tarik',
        cancelButtonText: 'Batal',
      })

      if (!result.isConfirmed) {
        setLoading(false)
        return
      }

      const newBalance = account.balance - amount
      await db.transactions.add({
        transactionCode: `TAR-${Date.now().toString().slice(-6)}`,
        memberId: formData.memberId,
        type: 'penarikan',
        amount,
        date: formData.date,
        balanceAfter: newBalance,
        description: formData.description,
        createdBy: user?.username,
        createdAt: new Date().toISOString(),
      })

      await db.savingsAccounts.update(account.id, { balance: newBalance })

      await db.activityLogs.add({
        userId: user?.id,
        action: 'penarikan',
        details: `Penarikan ${formatCurrency(amount)} untuk ${member.name}`,
        date: new Date().toISOString(),
      })

      toast.success('Penarikan berhasil disimpan')
      setFormData({ memberId: '', amount: '', description: '', date: new Date().toISOString().split('T')[0] })
      setSelectedMember(null)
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
            <h1 className="text-2xl font-bold text-text">Transaksi Penarikan</h1>
            <p className="text-gray-600">Catat penarikan tabungan anggota</p>
          </div>
        </div>

        <div className="card max-w-2xl">
          <div className="p-6 border-b border-border flex items-center justify-between">
            <h2 className="text-lg font-bold text-text">Formulir Penarikan</h2>
          </div>
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="label-text">Pilih Anggota</label>
                <select
                  value={formData.memberId}
                  onChange={handleMemberChange}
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
                <label className="label-text">Tanggal Penarikan</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="input-field"
                  required
                />
              </div>
            </div>

            {selectedMember && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Nama</p>
                    <p className="font-medium text-text">{selectedMember.name}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Saldo Saat Ini</p>
                    <p className="font-medium text-text">{formatCurrency(selectedMember.balance)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Sisa Setelah Penarikan</p>
                    <p className="font-medium text-red-600">
                      {formData.amount ? formatCurrency(Math.max(0, selectedMember.balance - parseInt(formData.amount))) : '-'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="label-text">Nominal Penarikan</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">Rp</span>
                  <input
                    type="number"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    placeholder="0"
                    className="input-field pl-8"
                    required
                    max={selectedMember?.balance || 0}
                  />
                </div>
              </div>
              <div>
                <label className="label-text">Keterangan</label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Contoh: Penarikan darurat"
                  className="input-field"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Memproses...' : 'Simpan Penarikan'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </ProtectedRoute>
  )
}

export default WithdrawalsContent
