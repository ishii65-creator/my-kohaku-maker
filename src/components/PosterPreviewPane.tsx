import React, { useEffect, useRef, useState } from 'react'
import { toPng } from 'html-to-image'
import {
  Check,
  CloudUpload,
  Copy,
  Download,
  FileText,
  Loader2,
  Music,
  Share2,
} from 'lucide-react'
import { ASPECT_RATIO_DIMENSIONS } from '../config'
import type { AspectRatio, PosterSettings, SelectedEntry } from '../types/kohaku'
import { submitToGas } from '../utils/gas'
import { buildCopyListText, buildXShareText } from '../utils/kohaku'
import { KohakuPoster } from './KohakuPoster'

interface PosterPreviewPaneProps {
  redEntries: SelectedEntry[]
  whiteEntries: SelectedEntry[]
  specialEntries: SelectedEntry[]
  settings: PosterSettings
  onChangeSettings: (patch: Partial<PosterSettings>) => void
  onToast: (message: string, tone?: 'success' | 'info' | 'error') => void
}

const ASPECT_OPTIONS: AspectRatio[] = ['4:5', '1:1', '9:16']

export const PosterPreviewPane: React.FC<PosterPreviewPaneProps> = ({
  redEntries,
  whiteEntries,
  specialEntries,
  settings,
  onChangeSettings,
  onToast,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const posterRef = useRef<HTMLDivElement | null>(null)

  const [scale, setScale] = useState(0.55)
  const [isExporting, setIsExporting] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [copied, setCopied] = useState(false)

  const totalCount =
    redEntries.length + whiteEntries.length + specialEntries.length
  const dims = ASPECT_RATIO_DIMENSIONS[settings.aspectRatio]

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const updateScale = () => {
      const availableWidth = Math.max(240, el.clientWidth - 16)
      // 9:16は縦長になりすぎないよう最大高さも意識しつつ自然に縮小
      const maxPreviewHeight = settings.aspectRatio === '9:16' ? 680 : 660
      const widthScale = availableWidth / dims.width
      const heightScale = maxPreviewHeight / dims.height
      setScale(Math.min(widthScale, heightScale, 1))
    }

    updateScale()
    const observer = new ResizeObserver(updateScale)
    observer.observe(el)
    return () => observer.disconnect()
  }, [dims.width, dims.height, settings.aspectRatio])

  const handleSavePng = async () => {
    if (totalCount === 0) {
      onToast('1組以上選択してから画像を保存してください。', 'info')
      return
    }
    if (!posterRef.current || isExporting) return

    setIsExporting(true)
    try {
      // フォント読み込み完了を待機して文字崩れを防止
      if ('fonts' in document) {
        await document.fonts.ready
      }

      const dataUrl = await toPng(posterRef.current, {
        width: dims.width,
        height: dims.height,
        pixelRatio: 2.5,
        cacheBust: true,
        backgroundColor: '#fdfcf6',
        style: {
          transform: 'none',
          transformOrigin: 'top left',
        },
      })

      const link = document.createElement('a')
      const ratioSlug = settings.aspectRatio.replace(':', 'x')
      link.download = `my-kohaku-77th-${ratioSlug}.png`
      link.href = dataUrl
      link.click()

      // 画像保存タイミングでGASへ自動記録（未設定でもエラーにしない）
      const gasRes = await submitToGas(
        redEntries,
        whiteEntries,
        specialEntries,
        settings
      )
      if (gasRes.status === 'sent') {
        onToast('高画質PNGを保存し、スプレッドシートへ記録しました！', 'success')
      } else {
        onToast('高画質PNGを保存しました！', 'success')
      }
    } catch (err) {
      console.error('PNG export failed:', err)
      onToast(
        '画像の生成に失敗しました。ブラウザを変えてもう一度お試しください。',
        'error'
      )
    } finally {
      setIsExporting(false)
    }
  }

  const handleRecordOnly = async () => {
    if (totalCount === 0) {
      onToast('1組以上選択してから記録してください。', 'info')
      return
    }
    if (isSubmitting) return
    setIsSubmitting(true)
    try {
      const res = await submitToGas(
        redEntries,
        whiteEntries,
        specialEntries,
        settings
      )
      onToast(
        res.message,
        res.status === 'sent'
          ? 'success'
          : res.status === 'error'
            ? 'error'
            : 'info'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handlePrintPdf = () => {
    if (totalCount === 0) {
      onToast('1組以上選択してからPDFを出力してください。', 'info')
      return
    }
    window.print()
  }

  const handleShareX = () => {
    if (totalCount === 0) {
      onToast('1組以上選択してからシェアしてください。', 'info')
      return
    }
    const text = buildXShareText(
      redEntries,
      whiteEntries,
      specialEntries,
      settings
    )
    const intentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`
    window.open(intentUrl, '_blank', 'noopener,noreferrer')
  }

  const handleCopyText = async () => {
    if (totalCount === 0) {
      onToast('1組以上選択してからコピーしてください。', 'info')
      return
    }
    const text = buildCopyListText(
      redEntries,
      whiteEntries,
      specialEntries,
      settings
    )
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      onToast('リストをクリップボードにコピーしました！', 'success')
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      onToast('コピーに失敗しました。ブラウザの権限をご確認ください。', 'error')
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {/* 上部コントロール：比率切替 ＋ 曲名表示トグル */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-stone-200 bg-white px-3.5 py-2.5 shadow-xs">
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-bold text-stone-500">比率</span>
          <div className="inline-flex rounded-xl bg-stone-100 p-0.5">
            {ASPECT_OPTIONS.map((ratio) => {
              const info = ASPECT_RATIO_DIMENSIONS[ratio]
              const active = settings.aspectRatio === ratio
              return (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => onChangeSettings({ aspectRatio: ratio })}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    active
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                  title={info.sublabel}
                >
                  {info.label}
                </button>
              )
            })}
          </div>
          <span className="hidden text-[11px] text-stone-400 sm:inline">
            {dims.sublabel}
          </span>
        </div>

        {/* プレビュー側の曲名表示トグル */}
        <button
          type="button"
          id="preview-toggle-songs"
          onClick={() => onChangeSettings({ showSongs: !settings.showSongs })}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
            settings.showSongs
              ? 'border-rose-300 bg-rose-50 text-rose-800'
              : 'border-stone-300 bg-stone-50 text-stone-600 hover:bg-stone-100'
          }`}
        >
          <Music className="h-3.5 w-3.5" />
          <span>{settings.showSongs ? '曲名を表示中' : '歌手名のみ表示中'}</span>
        </button>
      </div>

      {/* ライブポスタープレビュー領域 */}
      <div
        ref={containerRef}
        className="flex flex-col items-center justify-center rounded-2xl border border-amber-200/80 bg-gradient-to-b from-stone-100/90 to-stone-200/60 p-3 shadow-inner"
      >
        <div
          style={{
            width: Math.round(dims.width * scale),
            height: Math.round(dims.height * scale),
            position: 'relative',
            overflow: 'clip',
            borderRadius: 8,
            boxShadow: '0 14px 36px rgba(68, 49, 20, 0.18)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: dims.width,
              height: dims.height,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
          >
            <KohakuPoster
              redEntries={redEntries}
              whiteEntries={whiteEntries}
              specialEntries={specialEntries}
              settings={settings}
              posterRef={posterRef}
              posterId="kohaku-poster-canvas"
            />
          </div>
        </div>
        <p className="mt-2 text-[11px] text-stone-500">
          出力サイズ：{Math.round(dims.width * 2.5)} × {Math.round(dims.height * 2.5)}px 高解像度PNG
        </p>
      </div>

      {/* 出力・シェアアクションバー */}
      <div className="space-y-2 rounded-2xl border border-stone-200 bg-white p-3.5 shadow-xs">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            id="btn-save-png"
            type="button"
            disabled={isExporting || totalCount === 0}
            onClick={handleSavePng}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#cf1f3a] to-[#e63e58] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {isExporting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            <span>{isExporting ? '高画質PNGを生成中...' : 'PNG画像を保存'}</span>
          </button>

          <button
            id="btn-record-gas"
            type="button"
            disabled={isSubmitting || totalCount === 0}
            onClick={handleRecordOnly}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-400 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-950 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CloudUpload className="h-4 w-4 text-amber-700" />
            )}
            <span>{isSubmitting ? '送信中...' : '完成して記録する'}</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            id="btn-export-pdf"
            type="button"
            disabled={totalCount === 0}
            onClick={handlePrintPdf}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-2 text-xs font-bold text-stone-700 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <FileText className="h-3.5 w-3.5 text-stone-500" />
            <span>A4 PDF保存</span>
          </button>

          <button
            id="btn-share-x"
            type="button"
            disabled={totalCount === 0}
            onClick={handleShareX}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-stone-900 px-2.5 py-2 text-xs font-bold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Xでシェア</span>
          </button>

          <button
            id="btn-copy-text"
            type="button"
            disabled={totalCount === 0}
            onClick={handleCopyText}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-2 text-xs font-bold text-stone-700 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-stone-500" />
            )}
            <span>{copied ? 'コピー済' : 'テキストコピー'}</span>
          </button>
        </div>

        <p className="text-center text-[10.5px] text-stone-500">
          {totalCount === 0
            ? '1組以上選択すると画像保存・PDF出力・シェアが有効になります。'
            : '※「PNG画像を保存」または「完成して記録する」でスプレッドシートに集計目的で記録されます。'}
        </p>
      </div>
    </div>
  )
}
