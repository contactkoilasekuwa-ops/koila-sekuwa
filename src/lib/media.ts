import { supabase } from './supabase'

export interface CloudinaryConfig {
  cloudName?: string
  uploadPreset?: string
}

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'image/x-icon']
const MAX_SIZE_BYTES = 10 * 1024 * 1024 // 10MB

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return `Unsupported file type (${file.type || 'unknown'}). Please upload JPG, PNG, WebP, GIF, or SVG.`
  }
  if (file.size > MAX_SIZE_BYTES) {
    return `File "${file.name}" exceeds 10MB limit.`
  }
  return null
}

/**
 * Uploads an image to Cloudinary (if cloudName & uploadPreset are configured via env or Website Settings),
 * otherwise falls back to Supabase Storage ('koila-media' bucket) so uploads always work out of the box.
 */
export async function uploadMedia(file: File, folder = 'koila-sekuwa', config?: CloudinaryConfig): Promise<string> {
  const err = validateImageFile(file)
  if (err) throw new Error(err)

  const cloudName = config?.cloudName?.trim() || import.meta.env.VITE_CLOUDINARY_CLOUD_NAME?.trim()
  const uploadPreset = config?.uploadPreset?.trim() || import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET?.trim()

  if (cloudName && uploadPreset) {
    const form = new FormData()
    form.append('file', file)
    form.append('upload_preset', uploadPreset)
    form.append('folder', folder)

    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: 'POST',
      body: form,
    })
    if (!res.ok) {
      const text = await res.text()
      throw new Error(`Cloudinary upload failed: ${text}`)
    }
    const data = await res.json()
    return data.secure_url as string
  }

  // Fallback to Supabase Storage
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const safeName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const { error: uploadError } = await supabase.storage.from('koila-media').upload(safeName, file, {
    cacheControl: '3600',
    upsert: false,
  })
  if (uploadError) {
    throw new Error(`Media upload failed: ${uploadError.message}. Configure Cloudinary in Website Settings or create a public 'koila-media' bucket in Supabase.`)
  }
  const { data } = supabase.storage.from('koila-media').getPublicUrl(safeName)
  return data.publicUrl
}
