// 간단한 로컬 저장소(LocalStorage) 유틸 - 개발용
// 데이터 URL을 저장/조회하여 최종 표시 시 사용

const keyFor = (photobookId: string, artistId: string) => `smileMerged:${photobookId}:${artistId}`
const prefixForBook = (photobookId: string) => `smileMerged:${photobookId}:
`

export function saveMergedPhoto(photobookId: string, artistId: string, dataUrl: string): void {
  try {
    localStorage.setItem(keyFor(photobookId, artistId), dataUrl)
  } catch (e) {
    // 용량 제한 등으로 저장 실패 가능
    console.warn('로컬 저장 실패:', e)
  }
}

export function getMergedPhoto(photobookId: string, artistId: string): string | null {
  try {
    return localStorage.getItem(keyFor(photobookId, artistId))
  } catch {
    return null
  }
}

export function getAllMergedPhotos(photobookId: string): Record<string, string> {
  const result: Record<string, string> = {}
  const prefix = prefixForBook(photobookId)
  for (let i = 0; i < localStorage.length; i += 1) {
    const k = localStorage.key(i)
    if (!k) continue
    if (k.startsWith(prefix)) {
      const artistId = k.substring(prefix.length)
      const val = localStorage.getItem(k)
      if (val) result[artistId] = val
    }
  }
  return result
}

export function clearMergedPhotos(photobookId: string): void {
  const prefix = prefixForBook(photobookId)
  const keysToRemove: string[] = []
  for (let i = 0; i < localStorage.length; i += 1) {
    const k = localStorage.key(i)
    if (k && k.startsWith(prefix)) keysToRemove.push(k)
  }
  keysToRemove.forEach(k => localStorage.removeItem(k))
}

export function downloadDataUrl(dataUrl: string, filename: string): void {
  try {
    const a = document.createElement('a')
    a.href = dataUrl
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  } catch (e) {
    console.warn('다운로드 실패:', e)
  }
}

