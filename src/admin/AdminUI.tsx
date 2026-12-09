import { useRef, useState, type ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Loader2, Upload, X } from 'lucide-react'
import { uploadMedia } from '../lib/media'
import { useSiteStore } from '../lib/siteStore'

export function getErrorMessage(err: unknown, fallback = 'Operation failed'): string {
  if (err instanceof Error) return err.message
  if (err && typeof err === 'object' && 'message' in err && typeof (err as { message: unknown }).message === 'string') {
    return (err as { message: string }).message
  }
  return fallback
}

export function AdminCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-gray-200 bg-white p-5 shadow-xs ${className}`}>
      {children}
    </div>
  )
}

export function AdminHeader({
  title,
  subtitle,
  action,
}: {
  title: string
  subtitle?: string
  action?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-black">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-gray-600">{subtitle}</p>}
      </div>
      {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
    </div>
  )
}

export function StatusBadge({
  active,
  trueLabel = 'Active',
  falseLabel = 'Hidden',
}: {
  active: boolean
  trueLabel?: string
  falseLabel?: string
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        active ? 'bg-[#FFD21F] text-black' : 'bg-gray-200 text-gray-800'
      }`}
    >
      {active ? trueLabel : falseLabel}
    </span>
  )
}

export function ToastBanner({
  message,
  type = 'success',
  onClose,
}: {
  message: string | null
  type?: 'success' | 'error'
  onClose: () => void
}) {
  if (!message) return null
  return (
    <div
      className={`fixed bottom-5 right-5 z-[100] flex max-w-md items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold shadow-lg ${
        type === 'error'
          ? 'border-[#C80000] bg-white text-[#C80000]'
          : 'border-[#FFD21F] bg-white text-black'
      }`}
    >
      {type === 'error' ? (
        <AlertTriangle className="h-5 w-5 shrink-0 text-[#C80000]" />
      ) : (
        <CheckCircle2 className="h-5 w-5 shrink-0 text-green-600" />
      )}
      <span className="flex-1">{message}</span>
      <button type="button" onClick={onClose} className="text-gray-500 hover:text-black">
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}

export function ConfirmModal({
  open,
  title = 'Confirm Delete',
  message = 'Are you sure you want to delete this item? This action cannot be undone.',
  onConfirm,
  onCancel,
  loading = false,
}: {
  open: boolean
  title?: string
  message?: string
  onConfirm: () => void
  onCancel: () => void
  loading?: boolean
}) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-6 shadow-xl">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-red-50 text-[#C80000]">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-lg font-bold text-black">{title}</h3>
            <p className="mt-1 text-sm text-gray-700">{message}</p>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-[#C80000] px-4 py-2 text-sm font-semibold text-white hover:bg-[#A80000] disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}

export function ImageUploader({
  label = 'Image',
  value,
  onChange,
  folder = 'koila-sekuwa',
  multiple = false,
  onMultipleUpload,
}: {
  label?: string
  value?: string
  onChange?: (url: string) => void
  folder?: string
  multiple?: boolean
  onMultipleUpload?: (urls: string[]) => void
}) {
  const { siteSettings } = useSiteStore()
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return
    setError(null)
    setUploading(true)
    try {
      const cfg = {
        cloudName: siteSettings.cloudinaryCloudName,
        uploadPreset: siteSettings.cloudinaryUploadPreset,
      }
      if (multiple && onMultipleUpload) {
        const urls: string[] = []
        for (const f of Array.from(files)) {
          urls.push(await uploadMedia(f, folder, cfg))
        }
        onMultipleUpload(urls)
      } else if (onChange) {
        const url = await uploadMedia(files[0], folder, cfg)
        onChange(url)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed')
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold text-black">{label}</label>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        {!multiple && onChange && (
          <input
            type="text"
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Image URL or upload a file..."
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-black outline-none focus:border-[#C80000]"
          />
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple={multiple}
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#FFD21F] px-3.5 py-2 text-sm font-bold text-black transition hover:bg-[#f2c40f] disabled:opacity-60"
        >
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          {uploading ? 'Uploading...' : multiple ? 'Upload Multiple Images' : 'Upload Image'}
        </button>
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-[#C80000]">{error}</p>}
      {!multiple && value && (
        <div className="mt-2 flex items-center gap-3">
          <img src={value} alt="Preview" className="h-14 w-20 rounded-lg border border-gray-200 object-cover" />
          <button
            type="button"
            onClick={() => onChange?.('')}
            className="text-xs font-semibold text-[#C80000] hover:underline"
          >
            Remove
          </button>
        </div>
      )}
    </div>
  )
}

export function RichTextEditor({
  value,
  onChange,
}: {
  value: string
  onChange: (val: string) => void
}) {
  const ref = useRef<HTMLDivElement>(null)

  const exec = (cmd: string, arg?: string) => {
    document.execCommand(cmd, false, arg)
    if (ref.current) onChange(ref.current.innerHTML)
  }

  return (
    <div className="overflow-hidden rounded-lg border border-gray-300 bg-white">
      <div className="flex flex-wrap gap-1 border-b border-gray-200 bg-gray-50 p-2">
        {[
          { label: 'B', cmd: 'bold' },
          { label: 'I', cmd: 'italic' },
          { label: 'U', cmd: 'underline' },
          { label: 'H2', cmd: 'formatBlock', arg: 'h2' },
          { label: 'H3', cmd: 'formatBlock', arg: 'h3' },
          { label: 'List', cmd: 'insertUnorderedList' },
        ].map((b) => (
          <button
            key={b.label}
            type="button"
            onClick={() => exec(b.cmd, b.arg)}
            className="rounded border border-gray-300 bg-white px-2.5 py-1 text-xs font-bold text-black hover:bg-[#FFD21F]"
          >
            {b.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            const url = window.prompt('Enter URL:')
            if (url) exec('createLink', url)
          }}
          className="rounded border border-gray-300 bg-white px-2.5 py-1 text-xs font-bold text-black hover:bg-[#FFD21F]"
        >
          Link
        </button>
      </div>
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        onInput={(e) => onChange((e.target as HTMLDivElement).innerHTML)}
        dangerouslySetInnerHTML={{ __html: value }}
        className="min-h-[200px] p-3 text-sm leading-relaxed text-black outline-none"
      />
    </div>
  )
}
