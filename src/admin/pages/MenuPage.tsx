import { useMemo, useState, type FormEvent } from 'react'
import { Edit2, Eye, EyeOff, Plus, Search, Trash2, X } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useSiteStore, type DbMenuItem } from '../../lib/siteStore'
import { AdminCard, AdminHeader, ConfirmModal, ImageUploader, StatusBadge, ToastBanner, getErrorMessage } from '../AdminUI'

const EMPTY_FORM = {
  name: '',
  category: 'sekuwa',
  price: 0,
  discount_price: '',
  image: '',
  description: '',
  veg: false,
  spice_level: 1,
  bestseller: false,
  is_popular: false,
  is_available: true,
  display_order: 0,
}

export default function MenuPage() {
  const { menuItems, categories, refresh, logActivity, siteSettings } = useSiteStore()
  const [savingPrices, setSavingPrices] = useState(false)
  const showPrices = siteSettings.showPrices !== false

  const togglePrices = async () => {
    setSavingPrices(true)
    try {
      const { error } = await supabase.from('site_settings').upsert({ key: 'site_settings', value: { ...siteSettings, showPrices: !showPrices } })
      if (error) throw error
      await logActivity(showPrices ? 'Hid prices on website' : 'Showed prices on website', 'Menu', '')
      await refresh()
      setToast({ msg: showPrices ? 'Prices are now hidden on the website.' : 'Prices are now shown on the website.', type: 'success' })
    } catch (err) {
      setToast({ msg: getErrorMessage(err, 'Failed to update price setting'), type: 'error' })
    } finally {
      setSavingPrices(false)
    }
  }
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('all')
  const [editing, setEditing] = useState<DbMenuItem | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<DbMenuItem | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)

  const filtered = useMemo(
    () =>
      menuItems
        .filter((m) => catFilter === 'all' || m.category === catFilter)
        .filter((m) => m.name.toLowerCase().includes(search.toLowerCase())),
    [menuItems, catFilter, search],
  )

  const openCreate = () => {
    setEditing(null)
    setForm({ ...EMPTY_FORM, category: categories[0]?.id ?? 'sekuwa', display_order: menuItems.length + 1 })
    setModalOpen(true)
  }

  const openEdit = (item: DbMenuItem) => {
    setEditing(item)
    setForm({
      name: item.name,
      category: item.category,
      price: item.price,
      discount_price: item.discount_price ? String(item.discount_price) : '',
      image: item.image ?? '',
      description: item.description,
      veg: item.veg,
      spice_level: item.spice_level,
      bestseller: item.bestseller,
      is_popular: item.is_popular,
      is_available: item.is_available,
      display_order: item.display_order,
    })
    setModalOpen(true)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) return
    setSaving(true)
    try {
      const payload = {
        name: form.name.trim(),
        category: form.category,
        price: Number(form.price),
        discount_price: form.discount_price ? Number(form.discount_price) : null,
        image: form.image.trim(),
        description: form.description.trim(),
        veg: form.veg,
        spice_level: Number(form.spice_level),
        bestseller: form.bestseller,
        is_popular: form.is_popular,
        is_available: form.is_available,
        display_order: Number(form.display_order),
      }
      if (editing) {
        const { error } = await supabase.from('menu_items').update(payload).eq('id', editing.id)
        if (error) throw error
        await logActivity('Updated menu item', 'Menu', payload.name)
      } else {
        const { error } = await supabase.from('menu_items').insert(payload)
        if (error) throw error
        await logActivity('Added menu item', 'Menu', payload.name)
      }
      await refresh()
      setModalOpen(false)
      setToast({ msg: editing ? 'Menu item updated!' : 'Menu item added!', type: 'success' })
    } catch (err) {
      setToast({ msg: getErrorMessage(err, 'Failed to save item'), type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const { error } = await supabase.from('menu_items').delete().eq('id', deleteTarget.id)
      if (error) throw error
      await logActivity('Deleted menu item', 'Menu', deleteTarget.name)
      await refresh()
      setDeleteTarget(null)
      setToast({ msg: 'Menu item deleted.', type: 'success' })
    } catch (err) {
      setToast({ msg: getErrorMessage(err, 'Delete failed'), type: 'error' })
    } finally {
      setDeleting(false)
    }
  }

  const toggleAvailability = async (item: DbMenuItem) => {
    const { error } = await supabase
      .from('menu_items')
      .update({ is_available: !item.is_available })
      .eq('id', item.id)
    if (error) {
      setToast({ msg: getErrorMessage(error, 'Update failed'), type: 'error' })
      return
    }
    await refresh()
    setToast({ msg: `${item.name} is now ${!item.is_available ? 'Available' : 'Hidden'}.`, type: 'success' })
  }

  return (
    <div>
      <AdminHeader
        title="Menu Items"
        subtitle="Add, edit, or remove food items. Price and image updates sync across the website."
        action={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-[#C80000] px-4 py-2 text-sm font-bold text-white hover:bg-[#A80000]"
          >
            <Plus className="h-4 w-4" /> Add Menu Item
          </button>
        }
      />

      <AdminCard className="mb-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-black">Show prices on website</h2>
            <p className="mt-0.5 text-xs text-gray-600">
              {showPrices ? 'Prices (NRS) are visible on menu cards, popular items, search and catering packages.' : 'Prices are hidden everywhere on the website — no NRS amount is shown.'}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={showPrices}
            onClick={togglePrices}
            disabled={savingPrices}
            className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition disabled:opacity-60 ${showPrices ? 'bg-[#C80000]' : 'bg-gray-300'}`}
          >
            <span className="sr-only">Show prices</span>
            <span className={`inline-block h-6 w-6 rounded-full bg-white shadow transition ${showPrices ? 'translate-x-7' : 'translate-x-1'}`} />
          </button>
        </div>
      </AdminCard>

      <AdminCard>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative max-w-sm flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search food items..."
              className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm text-black outline-none focus:border-[#C80000]"
            />
          </div>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-black outline-none focus:border-[#C80000]"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-xs font-bold uppercase text-gray-600">
                <th className="py-3 pr-3">Item</th>
                <th className="py-3 pr-3">Category</th>
                <th className="py-3 pr-3">Price</th>
                <th className="py-3 pr-3">Type</th>
                <th className="py-3 pr-3">Status</th>
                <th className="py-3 pr-3">Order</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="py-3 pr-3">
                    <div className="flex items-center gap-3">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="h-10 w-10 rounded-lg object-cover" />
                      ) : (
                        <div className="grid h-10 w-10 place-items-center rounded-lg bg-gray-100 text-xs text-gray-500">
                          No img
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-black">{item.name}</p>
                        <div className="flex gap-1.5 text-[11px] font-semibold">
                          {item.bestseller && <span className="text-[#C80000]">Best Seller</span>}
                          {item.is_popular && <span className="text-amber-700">· Popular</span>}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-3 capitalize text-black">{item.category}</td>
                  <td className="py-3 pr-3 font-semibold text-black">
                    Rs {item.price}
                    {item.discount_price ? (
                      <span className="ml-1 text-xs text-[#C80000]">(Disc: Rs {item.discount_price})</span>
                    ) : null}
                  </td>
                  <td className="py-3 pr-3">
                    <span className={`text-xs font-bold ${item.veg ? 'text-green-700' : 'text-[#C80000]'}`}>
                      {item.veg ? 'Veg' : 'Non-Veg'}
                    </span>
                  </td>
                  <td className="py-3 pr-3">
                    <StatusBadge active={item.is_available} trueLabel="Available" falseLabel="Unavailable" />
                  </td>
                  <td className="py-3 pr-3 text-black">{item.display_order}</td>
                  <td className="py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleAvailability(item)}
                        className="rounded-lg border border-gray-200 p-1.5 text-black hover:bg-gray-100"
                        title={item.is_available ? 'Hide / Mark Unavailable' : 'Show / Mark Available'}
                      >
                        {item.is_available ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4 text-gray-500" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="rounded-lg border border-gray-200 p-1.5 text-black hover:bg-[#FFD21F]"
                        title="Edit"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="rounded-lg border border-gray-200 p-1.5 text-[#C80000] hover:bg-red-50"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminCard>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-gray-200 pb-3">
              <h2 className="text-lg font-bold text-black">{editing ? 'Edit Menu Item' : 'Add Menu Item'}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-black">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">Food Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-black"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">Price (NRS) *</label>
                  <input
                    type="number"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">Discount Price (Optional)</label>
                  <input
                    type="number"
                    value={form.discount_price}
                    onChange={(e) => setForm({ ...form, discount_price: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">Spice Level (0–3)</label>
                  <input
                    type="number"
                    min={0}
                    max={3}
                    value={form.spice_level}
                    onChange={(e) => setForm({ ...form, spice_level: Number(e.target.value) })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">Display Order</label>
                  <input
                    type="number"
                    value={form.display_order}
                    onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                  />
                </div>
              </div>

              <ImageUploader
                label="Food Image"
                value={form.image}
                onChange={(url) => setForm({ ...form, image: url })}
                folder="menu"
              />

              <div>
                <label className="mb-1 block text-xs font-semibold text-black">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                />
              </div>

              <div className="flex flex-wrap gap-5 pt-1 text-sm font-semibold text-black">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={form.veg} onChange={(e) => setForm({ ...form, veg: e.target.checked })} />
                  Vegetarian
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.bestseller}
                    onChange={(e) => setForm({ ...form, bestseller: e.target.checked })}
                  />
                  Best Seller
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_popular}
                    onChange={(e) => setForm({ ...form, is_popular: e.target.checked })}
                  />
                  Popular Item
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_available}
                    onChange={(e) => setForm({ ...form, is_available: e.target.checked })}
                  />
                  Available
                </label>
              </div>

              <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-black"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#C80000] px-5 py-2 text-sm font-bold text-white hover:bg-[#A80000] disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Menu Item"
        message={`Delete "${deleteTarget?.name}" from the menu?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />

      <ToastBanner message={toast?.msg ?? null} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  )
}
