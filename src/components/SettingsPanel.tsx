import React from 'react'
import { Info, Music, SlidersHorizontal, Sparkles } from 'lucide-react'
import {
  APPEARANCE_DATA_BASELINE,
  DEFAULT_TITLE,
  INPUT_LIMITS,
} from '../config'
import type { CountMode, PosterSettings, SortMode } from '../types/kohaku'
import { formatSnsId } from '../utils/kohaku'

interface SettingsPanelProps {
  settings: PosterSettings
  onChange: (patch: Partial<PosterSettings>) => void
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  settings,
  onChange,
}) => {
  const authorLabel = settings.authorName.trim() || '〇〇'
  const formattedSnsPreview = formatSnsId(settings.snsId)

  const titlePresets = [
    { label: '第77回（公式風）', value: DEFAULT_TITLE },
    {
      label: `${authorLabel}の予想`,
      value: `${authorLabel}の第77回 紅白歌合戦`,
    },
    { label: '俺の紅白', value: '俺の第77回 紅 白 歌合戦' },
  ]

  return (
    <div className="space-y-4">
      {/* タイトル・作成者設定 */}
      <section className="space-y-3 rounded-xl border border-stone-200 bg-white p-4 shadow-xs">
        <div className="flex items-center gap-1.5 text-xs font-bold text-stone-800">
          <Sparkles className="h-4 w-4 text-amber-600" />
          <span>タイトル・作成者情報</span>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label
              htmlFor="poster-title-input"
              className="text-xs font-semibold text-stone-700"
            >
              ポスタータイトル
            </label>
            <span className="text-[11px] text-stone-400">
              {settings.title.length}/{INPUT_LIMITS.title}
            </span>
          </div>
          <input
            id="poster-title-input"
            type="text"
            maxLength={INPUT_LIMITS.title}
            value={settings.title}
            onChange={(e) => onChange({ title: e.target.value })}
            placeholder={DEFAULT_TITLE}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-rose-500 focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-stone-500">
            ※タイトル内に「紅」「白」を含めると公式風の丸ロゴになります。
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {titlePresets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => onChange({ title: preset.value })}
                className="rounded-lg border border-amber-200 bg-amber-50/70 px-2.5 py-1 text-[11px] font-bold text-amber-900 transition hover:bg-amber-100"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor="author-name-input"
                className="text-xs font-semibold text-stone-700"
              >
                作成者名（ニックネーム）
              </label>
              <span className="text-[11px] text-stone-400">
                {settings.authorName.length}/{INPUT_LIMITS.authorName}
              </span>
            </div>
            <input
              id="author-name-input"
              type="text"
              maxLength={INPUT_LIMITS.authorName}
              value={settings.authorName}
              onChange={(e) => onChange({ authorName: e.target.value })}
              placeholder="例：チャンシー"
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor="sns-id-input"
                className="text-xs font-semibold text-stone-700"
              >
                X（Twitter）ID（任意）
              </label>
              <span className="text-[11px] text-stone-400">
                {formattedSnsPreview || '@自動付与'}
              </span>
            </div>
            <input
              id="sns-id-input"
              type="text"
              maxLength={INPUT_LIMITS.snsId + 1}
              value={settings.snsId}
              onChange={(e) => onChange({ snsId: e.target.value })}
              placeholder="例：your_id（@なしでもOK）"
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-rose-500 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* 表示ルール・出場回数設定 */}
      <section className="space-y-3.5 rounded-xl border border-stone-200 bg-white p-4 shadow-xs">
        <div className="flex items-center gap-1.5 text-xs font-bold text-stone-800">
          <SlidersHorizontal className="h-4 w-4 text-rose-600" />
          <span>一覧の表示ルール設定</span>
        </div>

        {/* 曲名表示切替 */}
        <div className="flex items-center justify-between gap-3 rounded-lg bg-stone-50 px-3 py-2.5">
          <div className="flex items-center gap-2">
            <Music className="h-4 w-4 text-amber-600" />
            <div>
              <div className="text-xs font-bold text-stone-800">曲名の表示</div>
              <div className="text-[11px] text-stone-500">
                歌手名だけスッキリ表示するか、曲名・カバー表記も表示するか切り替え
              </div>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.showSongs}
            onClick={() => onChange({ showSongs: !settings.showSongs })}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
              settings.showSongs ? 'bg-rose-600' : 'bg-stone-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${
                settings.showSongs ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* 出場回数の表示モード */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-700">
              出場回数のカウント方法
            </span>
            <span className="text-[10px] text-stone-400">
              {APPEARANCE_DATA_BASELINE}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {(
              [
                {
                  key: 'plusOne',
                  title: '今回出場として＋1回で表示',
                  desc: '第77回本番の出場回数として表示（例：過去2回→(3) / 未出場→(初)）',
                },
                {
                  key: 'past',
                  title: '過去実績の回数をそのまま表示',
                  desc: '2025年終了時点の実績値を表示（例：過去2回→(2) / 未出場→(初)）',
                },
              ] as { key: CountMode; title: string; desc: string }[]
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => onChange({ countMode: opt.key })}
                className={`rounded-xl border p-2.5 text-left transition ${
                  settings.countMode === opt.key
                    ? 'border-rose-500 bg-rose-50/70 ring-1 ring-rose-500/40'
                    : 'border-stone-200 bg-white hover:bg-stone-50'
                }`}
              >
                <div className="text-xs font-bold text-stone-900">{opt.title}</div>
                <div className="mt-0.5 text-[10px] leading-relaxed text-stone-500">
                  {opt.desc}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 並び順 */}
        <div>
          <span className="mb-1.5 block text-xs font-semibold text-stone-700">
            ポスター内の並び順（ヘッダー注記も自動連動）
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { key: 'kana', label: '五十音順' },
                { key: 'appearances', label: '出場回数が多い順' },
                { key: 'order', label: '登録順' },
              ] as { key: SortMode; label: string }[]
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => onChange({ sortMode: opt.key })}
                className={`rounded-lg border px-2 py-2 text-xs font-bold transition ${
                  settings.sortMode === opt.key
                    ? 'border-stone-800 bg-stone-800 text-white'
                    : 'border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 記録・公開に関する注意書き */}
      <div className="flex items-start gap-2 rounded-xl border border-amber-200/90 bg-amber-50/70 px-3.5 py-3 text-[11px] leading-relaxed text-amber-950">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <div>
          <p className="font-bold">データ記録に関するご案内</p>
          <p className="mt-0.5 text-amber-900/90">
            出力・記録された内容は作成者のスプレッドシートに集計目的で記録されます。個人情報やパスワード等の機密情報は入力しないでください。
          </p>
        </div>
      </div>
    </div>
  )
}
