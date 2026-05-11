import React, { useEffect, useMemo, useState } from 'react'
import { salarySlipsAPI, usersAPI } from '../utils/api.js'
import { confirm, handleApiError, toast } from '../utils/alert.js'
import { Download, Edit2, Plus, Trash2 } from 'lucide-react'

const initialForm = {
  employee_name: '',
  employee_email: '',
  position: '',
  period: new Date().toISOString().slice(0, 7),
  basic_salary: 0,
  allowance: 0,
  deduction: 0,
  status: 'Unpaid',
  paid_at: '',
  notes: ''
}

function toNumber(value) {
  return Number(value) || 0
}

function currency(value) {
  return Number(value || 0).toLocaleString()
}

function calculateNet(form) {
  return toNumber(form.basic_salary) + toNumber(form.allowance) - toNumber(form.deduction)
}

export default function SalarySlips() {
  const [slips, setSlips] = useState([])
  const [form, setForm] = useState(initialForm)
  const [editing, setEditing] = useState(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [periodFilter, setPeriodFilter] = useState('')
  const [loading, setLoading] = useState(false)
  const [usersLoading, setUsersLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [exportingId, setExportingId] = useState(null)
  const [total, setTotal] = useState(0)
  const [employees, setEmployees] = useState([])

  async function loadSlips() {
    try {
      setLoading(true)
      const response = await salarySlipsAPI.list(1, 100, search, statusFilter, periodFilter)
      setSlips(response.data.data || [])
      setTotal(response.data.total || 0)
    } catch (error) {
      handleApiError(error)
    } finally {
      setLoading(false)
    }
  }

  async function loadEmployees() {
    try {
      setUsersLoading(true)
      const response = await usersAPI.list(1, 100)
      const data = response.data.data || response.data || []
      setEmployees(data.filter((user) => user.role !== 'admin'))
    } catch (error) {
      handleApiError(error)
    } finally {
      setUsersLoading(false)
    }
  }

  useEffect(() => {
    loadSlips()
    loadEmployees()
  }, [])

  const summary = useMemo(() => {
    return slips.reduce((acc, slip) => {
      const amount = toNumber(slip.net_salary)
      acc.total += amount
      acc.paid += slip.status === 'Paid' ? amount : 0
      acc.pending += slip.status !== 'Paid' ? amount : 0
      return acc
    }, { total: 0, paid: 0, pending: 0 })
  }, [slips])

  const netSalary = calculateNet(form)

  function updateForm(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value
    }))
  }

  function selectEmployee(value) {
    const employee = employees.find((user) => String(user.id) === String(value))

    if (!employee) {
      setForm((current) => ({
        ...current,
        employee_name: '',
        employee_email: '',
        position: ''
      }))
      return
    }

    setForm((current) => ({
      ...current,
      employee_name: employee.name || '',
      employee_email: employee.email || '',
      position: employee.role || current.position
    }))
  }

  function resetForm() {
    setForm(initialForm)
    setEditing(null)
  }

  async function submit(e) {
    e.preventDefault()

    if (!form.employee_name.trim() || !form.employee_email.trim() || !form.position.trim() || !form.period) {
      toast.warning('Nama, email, jabatan, dan periode wajib diisi')
      return
    }

    if (netSalary < 0) {
      toast.warning('Gaji bersih tidak boleh kurang dari nol')
      return
    }

    const payload = {
      employee_name: form.employee_name,
      employee_email: form.employee_email,
      position: form.position,
      period: form.period,
      basic_salary: toNumber(form.basic_salary),
      allowance: toNumber(form.allowance),
      deduction: toNumber(form.deduction),
      status: form.status,
      paid_at: form.paid_at || null,
      notes: form.notes || null
    }

    try {
      setSubmitting(true)
      if (editing) {
        await salarySlipsAPI.update(editing, payload)
        toast.success('Slip gaji berhasil diperbarui', 'Sukses')
      } else {
        await salarySlipsAPI.create(payload)
        toast.success('Slip gaji berhasil dibuat', 'Sukses')
      }

      resetForm()
      await loadSlips()
    } catch (error) {
      handleApiError(error)
    } finally {
      setSubmitting(false)
    }
  }

  function startEdit(slip) {
    setEditing(slip.id)
    setForm({
      employee_name: slip.employee_name || '',
      employee_email: slip.employee_email || '',
      position: slip.position || '',
      period: slip.period || new Date().toISOString().slice(0, 7),
      basic_salary: slip.basic_salary || 0,
      allowance: slip.allowance || 0,
      deduction: slip.deduction || 0,
      status: slip.status || 'Unpaid',
      paid_at: slip.paid_at || '',
      notes: slip.notes || ''
    })
  }

  async function handleDelete(id) {
    const result = await confirm.delete('Yakin hapus slip gaji ini?')
    if (!result.isConfirmed) return

    try {
      await salarySlipsAPI.delete(id)
      toast.success('Slip gaji berhasil dihapus', 'Sukses')
      await loadSlips()
    } catch (error) {
      handleApiError(error)
    }
  }

  async function exportPdf(slip) {
    try {
      setExportingId(slip.id)
      const response = await salarySlipsAPI.exportPdf(slip.id)
      const url = window.URL.createObjectURL(response.data)
      const link = document.createElement('a')
      link.href = url
      link.download = `slip-gaji-${slip.employee_name}-${slip.period}.pdf`
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      toast.success('PDF slip gaji berhasil diunduh', 'Sukses')
    } catch (error) {
      handleApiError(error)
    } finally {
      setExportingId(null)
    }
  }

  const statusColors = {
    Paid: 'bg-green-900/30 text-green-300',
    Unpaid: 'bg-yellow-900/30 text-yellow-300'
  }

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <h1 className='text-2xl font-semibold text-yellow-300'>Slip Gaji</h1>
        <div className='text-sm text-yellow-600'>{total} dokumen</div>
      </div>

      <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
        <div className='bg-black/60 border border-yellow-700 rounded-2xl p-5'>
          <div className='text-sm text-yellow-200'>Total Payroll</div>
          <div className='text-2xl font-bold text-yellow-100 mt-2'>Rp {currency(summary.total)}</div>
        </div>
        <div className='bg-black/60 border border-yellow-700 rounded-2xl p-5'>
          <div className='text-sm text-yellow-200'>Sudah Dibayar</div>
          <div className='text-2xl font-bold text-green-300 mt-2'>Rp {currency(summary.paid)}</div>
        </div>
        <div className='bg-black/60 border border-yellow-700 rounded-2xl p-5'>
          <div className='text-sm text-yellow-200'>Belum Dibayar</div>
          <div className='text-2xl font-bold text-yellow-100 mt-2'>Rp {currency(summary.pending)}</div>
        </div>
      </div>

      <div className='bg-black/60 border border-yellow-700 rounded-2xl p-6'>
        <h2 className='text-lg font-semibold text-yellow-300 mb-4'>
          {editing ? 'Edit Slip Gaji' : 'Buat Slip Gaji'}
        </h2>
        <form onSubmit={submit} className='space-y-4'>
          <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
            <div>
              <label className='text-sm text-yellow-200 block mb-2'>Nama Karyawan</label>
              <select value={employees.find((employee) => employee.email === form.employee_email)?.id || ''} onChange={e => selectEmployee(e.target.value)} disabled={submitting || usersLoading} className='w-full border border-yellow-700 rounded-md px-3 py-2 bg-black/40 text-yellow-200 disabled:opacity-50'>
                <option value=''>{usersLoading ? 'Loading karyawan...' : '-- Pilih Karyawan --'}</option>
                {employees.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.name} - {employee.email}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className='text-sm text-yellow-200 block mb-2'>Email Karyawan</label>
              <input type='email' value={form.employee_email} readOnly className='w-full border border-yellow-700 rounded-md px-3 py-2 bg-black/40 text-yellow-200 opacity-80' placeholder='budi@example.com' />
            </div>
            <div>
              <label className='text-sm text-yellow-200 block mb-2'>Jabatan</label>
              <input value={form.position} onChange={e => updateForm('position', e.target.value)} disabled={submitting} className='w-full border border-yellow-700 rounded-md px-3 py-2 bg-black/40 text-yellow-200 disabled:opacity-50' placeholder='Staff' />
            </div>
            <div>
              <label className='text-sm text-yellow-200 block mb-2'>Periode</label>
              <input type='month' value={form.period} onChange={e => updateForm('period', e.target.value)} disabled={submitting} className='w-full border border-yellow-700 rounded-md px-3 py-2 bg-black/40 text-yellow-200 disabled:opacity-50' />
            </div>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-5 gap-4'>
            <div>
              <label className='text-sm text-yellow-200 block mb-2'>Gaji Pokok</label>
              <input type='number' min='0' value={form.basic_salary} onChange={e => updateForm('basic_salary', e.target.value)} disabled={submitting} className='w-full border border-yellow-700 rounded-md px-3 py-2 bg-black/40 text-yellow-200 disabled:opacity-50' />
            </div>
            <div>
              <label className='text-sm text-yellow-200 block mb-2'>Tunjangan</label>
              <input type='number' min='0' value={form.allowance} onChange={e => updateForm('allowance', e.target.value)} disabled={submitting} className='w-full border border-yellow-700 rounded-md px-3 py-2 bg-black/40 text-yellow-200 disabled:opacity-50' />
            </div>
            <div>
              <label className='text-sm text-yellow-200 block mb-2'>Potongan</label>
              <input type='number' min='0' value={form.deduction} onChange={e => updateForm('deduction', e.target.value)} disabled={submitting} className='w-full border border-yellow-700 rounded-md px-3 py-2 bg-black/40 text-yellow-200 disabled:opacity-50' />
            </div>
            <div>
              <label className='text-sm text-yellow-200 block mb-2'>Status</label>
              <select value={form.status} onChange={e => updateForm('status', e.target.value)} disabled={submitting} className='w-full border border-yellow-700 rounded-md px-3 py-2 bg-black/40 text-yellow-200 disabled:opacity-50'>
                <option value='Unpaid'>Unpaid</option>
                <option value='Paid'>Paid</option>
              </select>
            </div>
            <div>
              <label className='text-sm text-yellow-200 block mb-2'>Tanggal Bayar</label>
              <input type='date' value={form.paid_at || ''} onChange={e => updateForm('paid_at', e.target.value)} disabled={submitting} className='w-full border border-yellow-700 rounded-md px-3 py-2 bg-black/40 text-yellow-200 disabled:opacity-50' />
            </div>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-[1fr_220px] gap-4 items-end'>
            <div>
              <label className='text-sm text-yellow-200 block mb-2'>Catatan</label>
              <input value={form.notes} onChange={e => updateForm('notes', e.target.value)} disabled={submitting} className='w-full border border-yellow-700 rounded-md px-3 py-2 bg-black/40 text-yellow-200 disabled:opacity-50' placeholder='Gaji bulan Mei' />
            </div>
            <div className='bg-yellow-900/20 border border-yellow-700 rounded-lg px-4 py-3'>
              <div className='text-xs text-yellow-600'>Gaji Bersih</div>
              <div className='text-xl font-bold text-yellow-100'>Rp {currency(netSalary)}</div>
            </div>
          </div>

          <div className='flex gap-2'>
            <button type='submit' disabled={submitting} className='inline-flex items-center justify-center gap-2 flex-1 bg-yellow-400 text-black rounded-md px-4 py-3 font-semibold hover:bg-yellow-500 transition disabled:opacity-50 disabled:cursor-not-allowed'>
              <Plus size={18} /> {submitting ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Buat Slip'}
            </button>
            {editing && (
              <button type='button' onClick={resetForm} disabled={submitting} className='bg-gray-600 text-white rounded-md px-5 py-3 hover:bg-gray-700 transition disabled:opacity-50'>
                Batal
              </button>
            )}
          </div>
        </form>
      </div>

      <div className='bg-black/60 border border-yellow-700 rounded-2xl p-6'>
        <div className='flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3 mb-4'>
          <h2 className='text-lg font-semibold text-yellow-300'>Daftar Slip Gaji</h2>
          <div className='grid grid-cols-1 md:grid-cols-[1fr_150px_160px_auto] gap-2'>
            <input value={search} onChange={e => setSearch(e.target.value)} className='border border-yellow-700 rounded-md px-3 py-2 bg-black/40 text-yellow-200' placeholder='Cari nama, email, jabatan' />
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className='border border-yellow-700 rounded-md px-3 py-2 bg-black/40 text-yellow-200'>
              <option value=''>Semua Status</option>
              <option value='Paid'>Paid</option>
              <option value='Unpaid'>Unpaid</option>
            </select>
            <input type='month' value={periodFilter} onChange={e => setPeriodFilter(e.target.value)} className='border border-yellow-700 rounded-md px-3 py-2 bg-black/40 text-yellow-200' />
            <button type='button' onClick={loadSlips} className='bg-yellow-400 text-black rounded-md px-4 py-2 font-semibold hover:bg-yellow-500 transition'>
              Filter
            </button>
          </div>
        </div>

        {loading ? (
          <div className='text-center py-12 text-yellow-300'>Loading slip gaji...</div>
        ) : slips.length === 0 ? (
          <div className='text-center py-12 text-yellow-600'>
            Belum ada slip gaji
          </div>
        ) : (
          <div className='overflow-x-auto'>
            <table className='w-full text-sm'>
              <thead className='text-yellow-300'>
                <tr className='border-b border-yellow-700'>
                  <th className='text-left py-3 px-3'>Karyawan</th>
                  <th className='text-left py-3 px-3'>Periode</th>
                  <th className='text-left py-3 px-3'>Status</th>
                  <th className='text-right py-3 px-3'>Gaji Bersih</th>
                  <th className='text-right py-3 px-3'>Aksi</th>
                </tr>
              </thead>
              <tbody className='text-yellow-200'>
                {slips.map((slip) => (
                  <tr key={slip.id} className='border-b border-yellow-900/30 hover:bg-black/20 transition'>
                    <td className='py-3 px-3'>
                      <div className='font-semibold text-yellow-100'>{slip.employee_name}</div>
                      <div className='text-xs text-yellow-600'>{slip.employee_email} - {slip.position}</div>
                    </td>
                    <td className='py-3 px-3'>{slip.period}</td>
                    <td className='py-3 px-3'>
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${statusColors[slip.status] || statusColors.Unpaid}`}>
                        {slip.status}
                      </span>
                      {slip.paid_at && <div className='text-xs text-yellow-600 mt-1'>{slip.paid_at}</div>}
                    </td>
                    <td className='py-3 px-3 text-right font-semibold text-yellow-100'>Rp {currency(slip.net_salary)}</td>
                    <td className='py-3 px-3 text-right space-x-2'>
                      <button onClick={() => exportPdf(slip)} disabled={exportingId === slip.id} className='inline-flex items-center gap-1 text-yellow-300 hover:text-yellow-200 transition disabled:opacity-50'>
                        <Download size={16} /> {exportingId === slip.id ? 'Unduh...' : 'PDF'}
                      </button>
                      <button onClick={() => startEdit(slip)} className='inline-flex items-center gap-1 text-blue-300 hover:text-blue-200 transition'>
                        <Edit2 size={16} /> Edit
                      </button>
                      <button onClick={() => handleDelete(slip.id)} className='inline-flex items-center gap-1 text-red-400 hover:text-red-300 transition'>
                        <Trash2 size={16} /> Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
