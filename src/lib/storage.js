import { supabase } from './supabase'

export const BUCKET = 'family-photos'
const SIGNED_URL_TTL = 60 * 60
const REFRESH_MARGIN_MS = 5 * 60 * 1000

const urlCache = new Map()
let pending = new Map()
let flushTimer = null

function cachedUrl(path) {
  const hit = urlCache.get(path)
  return hit && hit.expiresAt - REFRESH_MARGIN_MS > Date.now() ? hit.url : null
}

async function flush() {
  const batch = pending
  pending = new Map()
  flushTimer = null
  const paths = [...batch.keys()]
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrls(paths, SIGNED_URL_TTL)
  const expiresAt = Date.now() + SIGNED_URL_TTL * 1000
  const byPath = new Map((data ?? []).map((item) => [item.path, item]))
  for (const [path, waiters] of batch) {
    const item = byPath.get(path)
    if (!error && item?.signedUrl) {
      urlCache.set(path, { url: item.signedUrl, expiresAt })
      waiters.forEach(({ resolve }) => resolve(item.signedUrl))
    } else {
      waiters.forEach(({ reject }) => reject(error ?? new Error(item?.error ?? 'No se pudo cargar la imagen')))
    }
  }
}

export function getSignedUrl(path) {
  if (!path) return Promise.resolve(null)
  if (/^https?:\/\//.test(path)) return Promise.resolve(path)
  const cached = cachedUrl(path)
  if (cached) return Promise.resolve(cached)
  return new Promise((resolve, reject) => {
    const waiters = pending.get(path) ?? []
    waiters.push({ resolve, reject })
    pending.set(path, waiters)
    if (!flushTimer) flushTimer = setTimeout(flush, 15)
  })
}

export function peekSignedUrl(path) {
  if (!path) return null
  if (/^https?:\/\//.test(path)) return path
  return cachedUrl(path)
}

export const IMAGE_PRESETS = {
  full: { maxSizeMB: 0.5, maxWidthOrHeight: 1600 },
  thumb: { maxSizeMB: 0.08, maxWidthOrHeight: 480 },
  avatar: { maxSizeMB: 0.15, maxWidthOrHeight: 512 },
}

export async function compressImage(file, preset = 'full', onProgress) {
  const { default: imageCompression } = await import('browser-image-compression')
  return imageCompression(file, {
    ...IMAGE_PRESETS[preset],
    useWebWorker: true,
    fileType: 'image/jpeg',
    initialQuality: 0.85,
    onProgress,
  })
}

export async function uploadFile(blob, path, { upsert = false } = {}) {
  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, {
    contentType: blob.type || 'image/jpeg',
    cacheControl: '31536000',
    upsert,
  })
  if (error) throw error
  urlCache.delete(path)
  return path
}

export async function removeFiles(paths) {
  const valid = paths.filter((p) => p && !/^https?:\/\//.test(p))
  if (!valid.length) return
  const { error } = await supabase.storage.from(BUCKET).remove(valid)
  if (error) throw error
  valid.forEach((p) => urlCache.delete(p))
}

export async function uploadAvatar(file, folder) {
  const compressed = await compressImage(file, 'avatar')
  const path = `${folder}/${crypto.randomUUID()}.jpg`
  return uploadFile(compressed, path)
}

export async function readPhotoDate(file) {
  try {
    const { default: exifr } = await import('exifr/dist/lite.esm.mjs')
    const tags = await exifr.parse(file, {
      ifd0: false,
      exif: ['DateTimeOriginal', 'CreateDate'],
      gps: false,
      interop: false,
      ifd1: false,
    })
    const date = tags?.DateTimeOriginal ?? tags?.CreateDate
    return date instanceof Date && !Number.isNaN(date.getTime()) ? date : null
  } catch {
    return null
  }
}
