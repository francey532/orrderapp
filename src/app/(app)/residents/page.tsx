'use client'

import { useState, useMemo } from 'react'
import { useResidents } from '@/hooks/useResidents'
import { useSettings } from '@/hooks/useSettings'
import { ResidentCard } from '@/components/residents/ResidentCard'
import { ResidentForm } from '@/components/residents/ResidentForm'
import { Modal } from '@/components/ui/Modal'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { PageLoading } from '@/components/ui/LoadingSpinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { useToast } from '@/components/ui/Toast'
import type { Resident } from '@/types'

export default function ResidentsPage() {
  const [search, setSearch]         = useState('')
  const [showInactive, setShowInactive] = useState(false)
  const [showAddModal, setShowAddModal] = useState(false)
  const [editResident, setEditResident] = useState<Resident | null>(null)
  const [archiveTarget, setArchiveTarget] = useState<Resident | null>(null)
  const [restoreTarget, setRestoreTarget] = useState<Resident | null>(null)

  const { residents, loading, addResident, updateResident, archiveResident, restoreResident } =
    useResidents(showInactive)
  const { settings } = useSettings()
  const { toast } = useToast()

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return residents.filter(r =>
      r.full_name.toLowerCase().includes(q) ||
      r.display_name.toLowerCase().includes(q) ||
      r.room_number.toLowerCase().includes(q)
    )
  }, [residents, search])

  async function handleAdd(data: Omit<Resident, 'id' | 'created_at' | 'updated_at'>) {
    const result = await addResident(data)
    if (result.error) return { error: result.error }
    toast('Resident added successfully')
    setShowAddModal(false)
    return {}
  }

  async function handleEdit(data: Omit<Resident, 'id' | 'created_at' | 'updated_at'>) {
    if (!editResident) return { error: 'No resident selected' }
    const result = await updateResident(editResident.id, data)
    if (result.error) return { error: result.error }
    toast('Resident updated')
    setEditResident(null)
    return {}
  }

  async function handleArchive() {
    if (!archiveTarget) return
    const result = await archiveResident(archiveTarget.id)
    if (result.error) toast(result.error, 'error')
    else toast(`${archiveTarget.display_name} archived`)
    setArchiveTarget(null)
  }

  async function handleRestore() {
    if (!restoreTarget) return
    const result = await restoreResident(restoreTarget.id)
    if (result.error) toast(result.error, 'error')
    else toast(`${restoreTarget.display_name} restored`)
    setRestoreTarget(null)
  }

  if (loading) return <PageLoading />

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Residents</h1>
        <button onClick={() => setShowAddModal(true)} className="btn-primary">
          + Add
        </button>
      </div>

      {/* Search */}
      <div className="mb-4">
        <input
          type="search"
          className="input"
          placeholder="Search by name or room…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-5">
        <span className="text-sm text-gray-500">{filtered.length} resident{filtered.length !== 1 ? 's' : ''}</span>
        <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer ml-auto">
          <input
            type="checkbox"
            checked={showInactive}
            onChange={e => setShowInactive(e.target.checked)}
            className="rounded"
          />
          Show archived
        </label>
      </div>

      {filtered.length === 0 ? (
        search ? (
          <EmptyState icon="🔍" title="No results" description={`No residents match "${search}"`} />
        ) : (
          <EmptyState
            icon="👥"
            title="No residents yet"
            description="Add residents to start booking appointments."
            action={<button onClick={() => setShowAddModal(true)} className="btn-primary">Add first resident</button>}
          />
        )
      ) : (
        <div className="space-y-3">
          {filtered.map(r => (
            <ResidentCard
              key={r.id}
              resident={r}
              privacyMode={settings.privacy_display_mode}
              onEdit={setEditResident}
              onArchive={setArchiveTarget}
              onRestore={setRestoreTarget}
            />
          ))}
        </div>
      )}

      {/* Add Modal */}
      <Modal open={showAddModal} onClose={() => setShowAddModal(false)} title="Add resident">
        <ResidentForm onSave={handleAdd} onCancel={() => setShowAddModal(false)} />
      </Modal>

      {/* Edit Modal */}
      <Modal open={!!editResident} onClose={() => setEditResident(null)} title="Edit resident">
        {editResident && (
          <ResidentForm
            initial={editResident}
            onSave={handleEdit}
            onCancel={() => setEditResident(null)}
          />
        )}
      </Modal>

      {/* Archive confirm */}
      <ConfirmDialog
        open={!!archiveTarget}
        onClose={() => setArchiveTarget(null)}
        onConfirm={handleArchive}
        title="Archive resident"
        message={`Archive ${archiveTarget?.display_name}? They won't appear in new booking lists but their history is kept.`}
        confirmLabel="Archive"
        danger
      />

      {/* Restore confirm */}
      <ConfirmDialog
        open={!!restoreTarget}
        onClose={() => setRestoreTarget(null)}
        onConfirm={handleRestore}
        title="Restore resident"
        message={`Restore ${restoreTarget?.display_name} as an active resident?`}
        confirmLabel="Restore"
      />
    </div>
  )
}
