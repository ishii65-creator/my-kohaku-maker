import {
  GAS_COOLDOWN_MS,
  GAS_ENDPOINT,
  INPUT_LIMITS,
  MAX_TOTAL_ENTRIES,
  TEAM_LIMITS,
} from '../config'
import type {
  GasSubmissionPayload,
  GasSubmitResult,
  GasTeamItem,
  PosterSettings,
  SelectedEntry,
} from '../types/kohaku'
import {
  formatAppearanceCount,
  formatSnsId,
  sanitizeText,
  sortEntries,
} from './kohaku'

let lastSubmittedAt = 0
let lastPayloadSignature = ''

function toGasItem(entry: SelectedEntry, settings: PosterSettings): GasTeamItem {
  return {
    artistName: sanitizeText(entry.artistName, INPUT_LIMITS.artistName),
    displayCount: formatAppearanceCount(entry.pastAppearances, settings.countMode),
    pastAppearances: entry.pastAppearances,
    songTitle: sanitizeText(entry.songTitle, INPUT_LIMITS.songTitle),
    coverOriginalArtist: sanitizeText(
      entry.coverOriginalArtist,
      INPUT_LIMITS.coverOriginalArtist
    ),
    isCustomArtist: Boolean(entry.isCustomArtist),
  }
}

export function buildGasPayload(
  red: SelectedEntry[],
  white: SelectedEntry[],
  special: SelectedEntry[],
  settings: PosterSettings
): GasSubmissionPayload {
  const redItems = sortEntries(red, settings.sortMode)
    .slice(0, TEAM_LIMITS.red)
    .map((e) => toGasItem(e, settings))
  const whiteItems = sortEntries(white, settings.sortMode)
    .slice(0, TEAM_LIMITS.white)
    .map((e) => toGasItem(e, settings))
  const specialItems = sortEntries(special, settings.sortMode)
    .slice(0, TEAM_LIMITS.special)
    .map((e) => toGasItem(e, settings))

  const totalCount = Math.min(
    redItems.length + whiteItems.length + specialItems.length,
    MAX_TOTAL_ENTRIES
  )

  return {
    submittedAt: new Date().toISOString(),
    title: sanitizeText(settings.title, INPUT_LIMITS.title),
    authorName: sanitizeText(settings.authorName, INPUT_LIMITS.authorName),
    snsId: formatSnsId(settings.snsId),
    showSongs: settings.showSongs,
    countMode: settings.countMode,
    aspectRatio: settings.aspectRatio,
    redTeam: redItems,
    whiteTeam: whiteItems,
    specialTeam: specialItems,
    totalCount,
  }
}

function getPayloadSignature(payload: GasSubmissionPayload): string {
  const { submittedAt: _ignored, ...rest } = payload
  return JSON.stringify(rest)
}

/**
 * GAS Webアプリへリストデータを送信
 * - CORSプリフライト回避のため Content-Type: text/plain;charset=utf-8 で送信
 * - 10秒クールダウン＆同一データの連続送信を防止
 * - VITE_GAS_ENDPOINT 未設定時はエラーにせずローカル確認用にコンソールへ出力
 */
export async function submitToGas(
  red: SelectedEntry[],
  white: SelectedEntry[],
  special: SelectedEntry[],
  settings: PosterSettings
): Promise<GasSubmitResult> {
  const payload = buildGasPayload(red, white, special, settings)

  if (payload.totalCount === 0) {
    return {
      status: 'error',
      message: '1組以上選択してから記録してください。',
    }
  }

  if (!GAS_ENDPOINT) {
    console.info(
      '[マイ紅白メーカー] VITE_GAS_ENDPOINT が未設定のためスプレッドシート送信をスキップしました。送信予定データ:',
      payload
    )
    return {
      status: 'skipped_no_endpoint',
      message: 'GAS送信先が未設定のためローカルモードで完了しました。',
    }
  }

  const now = Date.now()
  const signature = getPayloadSignature(payload)

  if (signature === lastPayloadSignature && now - lastSubmittedAt < GAS_COOLDOWN_MS * 3) {
    return {
      status: 'skipped_duplicate',
      message: '同一内容のため重複記録をスキップしました。',
    }
  }

  if (now - lastSubmittedAt < GAS_COOLDOWN_MS) {
    const remainingSec = Math.ceil((GAS_COOLDOWN_MS - (now - lastSubmittedAt)) / 1000)
    return {
      status: 'skipped_cooldown',
      message: `連続送信防止のため記録をスキップしました（あと${remainingSec}秒後に再送信可能）。`,
    }
  }

  try {
    const response = await fetch(GAS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    })

    // GAS Web App はリダイレクトや opaque 応答になる場合もあるため ok または status 0 を成功扱い
    if (!response.ok && response.type !== 'opaque') {
      throw new Error(`HTTP ${response.status}`)
    }

    lastSubmittedAt = now
    lastPayloadSignature = signature

    return {
      status: 'sent',
      message: 'スプレッドシートに記録しました。',
    }
  } catch (err) {
    console.warn('[マイ紅白メーカー] GAS送信中にエラーが発生しました:', err)
    return {
      status: 'error',
      message: 'スプレッドシートへの記録に失敗しましたが、ローカル出力は利用できます。',
    }
  }
}
