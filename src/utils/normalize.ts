import type { ArtistMaster, GojuonRow, SongMaster } from '../types/kohaku'

export const GOJUON_TABS: { key: GojuonRow; label: string }[] = [
  { key: 'all', label: 'すべて' },
  { key: 'あ', label: 'あ' },
  { key: 'か', label: 'か' },
  { key: 'さ', label: 'さ' },
  { key: 'た', label: 'た' },
  { key: 'な', label: 'な' },
  { key: 'は', label: 'は' },
  { key: 'ま', label: 'ま' },
  { key: 'や', label: 'や' },
  { key: 'ら', label: 'ら' },
  { key: 'わ', label: 'わ' },
]

/**
 * カタカナをひらがなへ変換
 */
export function katakanaToHiragana(input: string): string {
  return input.replace(/[\u30a1-\u30f6]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0x60)
  )
}

/**
 * 検索用の文字列正規化
 * - NFKC（全角英数・記号の半角化、半角カナの全角化）
 * - カタカナ → ひらがな
 * - 小文字化
 * - 空白・記号を除去（例: "Mrs. GREEN APPLE" → "mrsgreenapple"）
 */
export function normalizeForSearch(input: string): string {
  if (!input) return ''
  const nfkc = input.normalize('NFKC')
  const hira = katakanaToHiragana(nfkc).toLowerCase()
  return hira
    .replace(/[\s\u3000・･.,\-_~〜!！?？&＆'’"”()（）「」『』♡♥☆★《》:：/／=＝+＋]+/g, '')
    .trim()
}

/**
 * 五十音ソート用の正規化キー生成
 */
export function normalizeForSort(kana: string, fallbackName: string): string {
  const source = (kana || fallbackName || '').normalize('NFKC').trim()
  return katakanaToHiragana(source).toLowerCase()
}

/**
 * 文字列の先頭文字から五十音行（あ〜わ）を判定
 */
export function getGojuonRow(kanaOrName: string): Exclude<GojuonRow, 'all'> {
  const normalized = katakanaToHiragana((kanaOrName || '').normalize('NFKC').trim())
  const first = normalized.charAt(0)

  if (!first) return 'わ'

  if ('あいうえおぁぃぅぇぉゔ'.includes(first)) return 'あ'
  if ('かきくけこがぎぐげご'.includes(first)) return 'か'
  if ('さしすせそざじずぜぞ'.includes(first)) return 'さ'
  if ('たちつてとだぢづでどっ'.includes(first)) return 'た'
  if ('なにぬねの'.includes(first)) return 'な'
  if ('はひふへほばびぶべぼぱぴぷぺぽ'.includes(first)) return 'は'
  if ('まみむめも'.includes(first)) return 'ま'
  if ('やゆよゃゅょ'.includes(first)) return 'や'
  if ('らりるれろ'.includes(first)) return 'ら'
  if ('わをんゎ'.includes(first)) return 'わ'

  // 英数字のみの場合のフォールバック
  const lower = first.toLowerCase()
  if ('aeiou'.includes(lower)) return 'あ'
  if ('kgcq'.includes(lower)) return 'か'
  if ('sz'.includes(lower)) return 'さ'
  if ('td'.includes(lower)) return 'た'
  if ('n'.includes(lower)) return 'な'
  if ('hfbp'.includes(lower)) return 'は'
  if ('m'.includes(lower)) return 'ま'
  if ('y'.includes(lower)) return 'や'
  if ('rl'.includes(lower)) return 'ら'
  return 'わ'
}

/**
 * 複数スペース区切りクエリをAND検索でファジー一致判定
 */
export function matchesFuzzyQuery(targets: (string | undefined)[], query: string): boolean {
  const trimmed = query.trim()
  if (!trimmed) return true

  const tokens = trimmed
    .split(/[\s\u3000]+/)
    .map((t) => normalizeForSearch(t))
    .filter(Boolean)

  if (tokens.length === 0) return true

  const normalizedTargets = targets
    .filter((t): t is string => Boolean(t))
    .map((t) => normalizeForSearch(t))

  return tokens.every((token) =>
    normalizedTargets.some((target) => target.includes(token))
  )
}

export function artistMatchesQuery(artist: ArtistMaster, query: string): boolean {
  return matchesFuzzyQuery(
    [artist.name, artist.kana, ...(artist.aliases ?? []), artist.note],
    query
  )
}

export function songMatchesQuery(song: SongMaster, query: string): boolean {
  return matchesFuzzyQuery(
    [song.title, song.kana, song.artistName, ...(song.aliases ?? [])],
    query
  )
}
