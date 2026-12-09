import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Search, Edit, Trash2, Search as SearchIcon, Filter as FilterIcon, Info } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import db from '../../database/db'
import { formatCurrency, formatDate } from '../../utils/helpers'
import ProtectedRoute from '../../components/layout/ProtectedRoute'
import toast from 'react-hot-toast'
import Swal from 'sweetalert2'

const MembersContent = () => {
  const [members, setMembers] = useState([])
  const [search, setSearch] = useState('')
  const [classFilter, setClassFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    pin: '',
    class: '',
    phone: '',
    address: '',
    status: 'aktif',
  })
  const [loading, setLoading] = useState(false)

  const classes = ['Kelas A', 'Kelas B', 'Kelas C', 'Kelas D', 'Umum']
  const statuses = ['aktif', 'nonaktif']

  useEffect(() => {
    loadMembers()
  }, [])

  const loadMembers = async () => {
    const data = await db.members.toArray()
    setMembers(data)
  }

  const filteredMembers = members.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.username.toLowerCase().includes(search.toLowerCase()) ||
      m.memberId.toLowerCase().includes(search.toLowerCase())
    const matchesClass = classFilter ? m.class === classFilter : true
    const matchesStatus = statusFilter ? m.status === statusFilter : true
    return matchesSearch && matchesClass && matchesStatus
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (editingId) {
        await db.members.update(editingId, formData)
        toast.success('Anggota berhasil diperbarui')
      } else {
        const memberId = await db.members.add({
          ...formData,
          memberId: `ANG-${Date.now().toString().slice(-4)}`,
          joinDate: new Date().toISOString(),
        })
        await db.savingsAccounts.add({ memberId, balance: 0 })
        toast.success('Anggota berhasil ditambahkan')
      }
      setModalOpen(false)
      setFormData({ name: '', username: '', pin: '', class: '', phone: '', address: '', status: 'aktif' })
      setEditingId(null)
      await loadMembers()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (member) => {
    setEditingId(member.id)
    setFormData({
      name: member.name,
      username: member.username,
      pin: member.pin || '',
      class: member.class,
      phone: member.phone,
      address: member.address,
      status: member.status,
    })
    setModalOpen(true)
  }

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: 'Hapus Anggota?',
      text: 'Data anggota dan riwayat transaksinya akan dihapus permanen.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Ya, Hapus',
      cancelButtonText: 'Batal',
    })
    if (result.isConfirmed) {
      await db.members.delete(id)
      await db.savingsAccounts.where('memberId').equals(id).delete()
      await db.transactions.where('memberId').equals(id).delete()
      toast.success('Anggota berhasil dihapus')
      await loadMembers()
    }
  }

  const handleViewDetail = (id) => {
    navigate(`/members/${id}`)
  }

  const navigate = useNavigate()
  const { user } = useAuth()

  return (
    <ProtectedRoute allowedRoles={['admin', 'petugas', 'anggota']}>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-text">Manajemen Anggota</h1>
            <p className="text-gray-600">Kelola data anggota tabungan digital</p>
          </div>
          <button onClick={() => setModalOpen(true)} className="btn-primary">
            <Plus className="w-4 h-4 mr-2" /> Tambah Anggota
          </button>
        </div>

        <div className="card">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="relative">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama, username, atau ID..."
                className="input-field pl-10"
              />
            </div>
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="input-field"
            >
              <option value="">Semua Kelas</option>
              {classes.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field"
            >
              <option value="">Semua Status</option>
              {statuses.map((s) => (
                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-border">
                  <th className="pb-3 text-xs font-semibold text-gray-600 uppercase">ID Anggota</th>
                  <th className="pb-3 text-xs font-semibold text-gray-600 uppercase">Nama</th>
                  <th className="pb-3 text-xs font-semibold text-gray-600 uppercase hidden md:table-cell">Username</th>
                  <th className="pb-3 text-xs font-semibold text-gray-600 uppercase hidden md:table-cell">Kelas</th>
                  <th className="pb-3 text-xs font-semibold text-gray-600 uppercase hidden lg:table-cell">Telepon</th>
                  <th className="pb-3 text-xs font-semibold text-gray-600 uppercase text-right">Status</th>
                  <th className="pb-3 text-xs font-semibold text-gray-600 uppercase text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredMembers.length > 0 ? (
                  filteredMembers.map((m) => (
                    <tr key={m.id} className="border-b border-border hover:bg-gray-50 transition-colors">
                      <td className="py-3 text-sm text-text font-mono">{m.memberId}</td>
                      <td className="py-3 text-sm font-medium text-text">
                        <Link to={`/members/${m.id}`} className="hover:text-primary transition-colors">
                          {m.name}
                        </Link>
                      </td>
                      <td className="py-3 text-sm text-gray-600 hidden md:table-cell">{m.username}</td>
                      <td className="py-3 text-sm text-gray-600 hidden md:table-cell">{m.class}</td>
                      <td className="py-3 text-sm text-gray-600 hidden lg:table-cell">{m.phone}</td>
                      <td className="py-3 text-right">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            m.status === 'aktif'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {m.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleEdit(m)}
                            className="p-2 rounded-lg hover:bg-blue-50 text-blue-600"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(m.id)}
                            className="p-2 rounded-lg hover:bg-red-50 text-red-600"
                            title="Hapus"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="py-8 text-center text-gray-500 text-sm">
                      Tidak ada data anggota
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal */}
        <div
          className={`fixed inset-0 z-50 flex items-center justify-center ${
            modalOpen ? '' : 'hidden'
          }`}
        >
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full mx-4">
            <div className="p-6 border-b border-border flex items-center justify-between">
              <h3 className="text-lg font-bold text-text">
                {editingId ? 'Edit Anggota' : 'Tambah Anggota'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-text">Nama Lengkap</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="label-text">Username</label>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="label-text">PIN</label>
                <input
                  type="password"
                  value={formData.pin}
                  onChange={(e) => setFormData({ ...formData, pin: e.target.value })}
                  className="input-field"
                  placeholder={editingId ? 'Kosongkan jika tidak ingin mengubah' : 'Wajib diisi'}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-text">Kelas / Kelompok</label>
                  <select
                    value={formData.class}
                    onChange={(e) => setFormData({ ...formData, class: e.target.value })}
                    className="input-field"
                  >
                    <option value="">Pilih kelas</option>
                    {classes.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label-text">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="input-field"
                  >
                    {statuses.map((s) => (
                      <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="label-text">Nomor Telepon</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Alamat</label>
                <textarea
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="input-field"
                  rows={2}
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-secondary flex-1"
                >
                  Batal
                </button>
                <button type="submit" className="btn-primary flex-1" disabled={loading}>
                  {loading ? 'Menyimpan...' : editingId ? 'Perbarui' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}

export default MembersContent
