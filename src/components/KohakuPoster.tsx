import React from 'react'
import {
  ASPECT_RATIO_DIMENSIONS,
  DEFAULT_SUBTITLE,
  DEFAULT_TITLE,
  HASHTAG_BADGE,
  INPUT_LIMITS,
} from '../config'
import type { PosterSettings, SelectedEntry } from '../types/kohaku'
import {
  formatAppearanceCount,
  formatSnsId,
  getSortNoteLabel,
  sanitizeText,
  sortEntries,
} from '../utils/kohaku'

interface KohakuPosterProps {
  redEntries: SelectedEntry[]
  whiteEntries: SelectedEntry[]
  specialEntries: SelectedEntry[]
  settings: PosterSettings
  posterRef?: React.RefObject<HTMLDivElement | null>
  posterId?: string
}

/**
 * タイトル内の「紅」「白」を公式ポスター風の丸ロゴバッジとして装飾描画する
 */
function renderStyledTitle(rawTitle: string, isCompact: boolean) {
  const safeTitle = sanitizeText(rawTitle, INPUT_LIMITS.title) || DEFAULT_TITLE

  // 最初に現れる「紅」と「白」を丸ロゴ化（含まれない場合は通常の見出し文字）
  const redIdx = safeTitle.indexOf('紅')
  const whiteIdx = safeTitle.indexOf('白', redIdx >= 0 ? redIdx + 1 : 0)

  if (redIdx === -1 && whiteIdx === -1) {
    return <span>{safeTitle}</span>
  }

  const badgeSize = isCompact ? 34 : 40
  const badgeFont = isCompact ? 20 : 24

  const nodes: React.ReactNode[] = []
  let cursor = 0

  const targets: { idx: number; kind: 'red' | 'white' }[] = []
  if (redIdx !== -1) targets.push({ idx: redIdx, kind: 'red' })
  if (whiteIdx !== -1) targets.push({ idx: whiteIdx, kind: 'white' })
  targets.sort((a, b) => a.idx - b.idx)

  targets.forEach((target, i) => {
    const before = safeTitle.slice(cursor, target.idx)
    if (before) {
      nodes.push(
        <span key={`txt-${i}`} className="tracking-[0.06em]">
          {before}
        </span>
      )
    }
    if (target.kind === 'red') {
      nodes.push(
        <span
          key="badge-red"
          style={{
            width: badgeSize,
            height: badgeSize,
            fontSize: badgeFont,
            lineHeight: 1,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '9999px',
            border: '2.5px solid #cf1e38',
            background:
              'radial-gradient(circle at 35% 30%, #fff7f8 0%, #fde6ea 65%, #f9d0d7 100%)',
            color: '#c81632',
            boxShadow: '0 2px 6px rgba(207, 30, 56, 0.22)',
            margin: '0 3px',
            fontWeight: 800,
            verticalAlign: 'middle',
          }}
        >
          紅
        </span>
      )
    } else {
      nodes.push(
        <span
          key="badge-white"
          style={{
            width: badgeSize,
            height: badgeSize,
            fontSize: badgeFont,
            lineHeight: 1,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '9999px',
            border: '2.5px solid #96a1b0',
            background:
              'radial-gradient(circle at 35% 30%, #ffffff 0%, #f1f4f8 65%, #dce2ea 100%)',
            color: '#525d6d',
            boxShadow: '0 2px 6px rgba(100, 114, 134, 0.22)',
            margin: '0 3px',
            fontWeight: 800,
            verticalAlign: 'middle',
          }}
        >
          白
        </span>
      )
    }
    cursor = target.idx + 1
  })

  const tail = safeTitle.slice(cursor)
  if (tail) {
    nodes.push(
      <span key="txt-tail" className="tracking-[0.06em]">
        {tail}
      </span>
    )
  }

  return nodes
}

/**
 * 四隅の和柄（市松模様＋青海波モチーフ）軽量SVG
 */
function CornerWagara({ position }: { position: 'tl' | 'tr' | 'bl' | 'br' }) {
  const transformMap = {
    tl: 'none',
    tr: 'scaleX(-1)',
    bl: 'scaleY(-1)',
    br: 'scale(-1, -1)',
  }
  const posStyle: Record<'tl' | 'tr' | 'bl' | 'br', React.CSSProperties> = {
    tl: { top: 0, left: 0 },
    tr: { top: 0, right: 0 },
    bl: { bottom: 0, left: 0 },
    br: { bottom: 0, right: 0 },
  }

  return (
    <svg
      width="138"
      height="138"
      viewBox="0 0 138 138"
      fill="none"
      aria-hidden="true"
      style={{
        position: 'absolute',
        pointerEvents: 'none',
        transform: transformMap[position],
        ...posStyle[position],
      }}
    >
      {/* 淡い市松模様 */}
      <g fill="#c9a554" fillOpacity="0.14">
        <rect x="0" y="0" width="16" height="16" />
        <rect x="32" y="0" width="16" height="16" />
        <rect x="64" y="0" width="16" height="16" />
        <rect x="16" y="16" width="16" height="16" />
        <rect x="48" y="16" width="16" height="16" />
        <rect x="0" y="32" width="16" height="16" />
        <rect x="32" y="32" width="16" height="16" />
        <rect x="16" y="48" width="16" height="16" />
        <rect x="0" y="64" width="16" height="16" />
      </g>
      <g fill="#d64155" fillOpacity="0.06">
        <rect x="16" y="0" width="16" height="16" />
        <rect x="0" y="16" width="16" height="16" />
        <rect x="48" y="0" width="16" height="16" />
        <rect x="0" y="48" width="16" height="16" />
      </g>
      {/* 淡い青海波（和柄の波紋） */}
      <g stroke="#b89240" strokeOpacity="0.2" strokeWidth="1.2">
        <path d="M 10 112 A 28 28 0 0 1 66 112" />
        <path d="M 18 112 A 20 20 0 0 1 58 112" />
        <path d="M 26 112 A 12 12 0 0 1 50 112" />
        <path d="M 54 92 A 24 24 0 0 1 102 92" />
        <path d="M 62 92 A 16 16 0 0 1 94 92" />
      </g>
    </svg>
  )
}

/**
 * 右上のシンプルなマイクと音符のSVGイラスト
 */
function MicAndNotesIllustration({ compact }: { compact: boolean }) {
  const scale = compact ? 0.85 : 1
  return (
    <svg
      width={Math.round(74 * scale)}
      height={Math.round(74 * scale)}
      viewBox="0 0 80 80"
      fill="none"
      aria-hidden="true"
    >
      {/* 背景の柔らかな金円 */}
      <circle cx="46" cy="38" r="24" fill="#d4aa52" fillOpacity="0.14" />
      {/* クラシックマイク */}
      <g transform="translate(14, 10) rotate(-14 28 32)">
        <rect
          x="20"
          y="10"
          width="16"
          height="26"
          rx="8"
          fill="#fdfbf6"
          stroke="#8c6d2c"
          strokeWidth="2.2"
        />
        <line x1="22" y1="18" x2="34" y2="18" stroke="#c59c45" strokeWidth="1.5" />
        <line x1="21" y1="23" x2="35" y2="23" stroke="#c59c45" strokeWidth="1.5" />
        <line x1="22" y1="28" x2="34" y2="28" stroke="#c59c45" strokeWidth="1.5" />
        <path
          d="M 14 26 C 14 35, 20 42, 28 42 C 36 42, 42 35, 42 26"
          stroke="#8c6d2c"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <line x1="28" y1="42" x2="28" y2="54" stroke="#8c6d2c" strokeWidth="2.4" />
        <line
          x1="20"
          y1="54"
          x2="36"
          y2="54"
          stroke="#8c6d2c"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </g>
      {/* 音符1（紅アクセント） */}
      <g fill="#cf2640" fillOpacity="0.82">
        <ellipse cx="14" cy="30" rx="4.2" ry="3.1" transform="rotate(-18 14 30)" />
        <rect x="17" y="13" width="2" height="16" rx="1" />
        <path d="M 18 13 C 23 14, 26 17, 25 22 C 23 19, 21 17.5, 18 17.5 Z" />
      </g>
      {/* 音符2（ゴールドアクセント） */}
      <g fill="#b98a2e" fillOpacity="0.85">
        <ellipse cx="59" cy="23" rx="3.4" ry="2.5" transform="rotate(-18 59 23)" />
        <ellipse cx="69" cy="20" rx="3.4" ry="2.5" transform="rotate(-18 69 20)" />
        <rect x="61.5" y="9" width="1.8" height="13.5" rx="0.9" />
        <rect x="71.5" y="6.5" width="1.8" height="13" rx="0.9" />
        <path d="M 61.5 9 L 73.3 6.2 L 73.3 9.2 L 61.5 12 Z" />
      </g>
    </svg>
  )
}

/**
 * 比率と登録組数・曲名有無に応じて見切れゼロのタイポグラフィ密度を算出
 */
function computeLayoutMetrics(
  aspectRatio: PosterSettings['aspectRatio'],
  maxColumnRows: number,
  showSongs: boolean,
  hasSpecial: boolean
) {
  const isSquare = aspectRatio === '1:1'
  const isTall = aspectRatio === '9:16'

  // 1行あたりの空間に応じてフォントサイズ・行余白を最適化
  if (isSquare) {
    if (showSongs) {
      if (maxColumnRows >= 18) {
        return {
          padX: 24,
          padY: 13,
          headerPb: 4,
          titleSize: 24,
          subtitleSize: 12.5,
          colHeaderPy: 4,
          colHeaderSize: 13.5,
          artistSize: 10.7,
          countSize: 10,
          songSize: 8.3,
          rowPy: 0.9,
          artistLineHeight: 1.13,
          songLineHeight: 1.08,
          songMarginTop: 0,
          specialArtistSize: 11,
          specialSongSize: 8.4,
          compactHeader: true,
        }
      }
      return {
        padX: 26,
        padY: 18,
        headerPb: 8,
        titleSize: 27,
        subtitleSize: 14,
        colHeaderPy: 6,
        colHeaderSize: 15,
        artistSize: 12.6,
        countSize: 11.5,
        songSize: 9.4,
        rowPy: 2.5,
        artistLineHeight: 1.2,
        songLineHeight: 1.18,
        songMarginTop: 1,
        specialArtistSize: 12.4,
        specialSongSize: 9.4,
        compactHeader: true,
      }
    }
    return {
      padX: 26,
      padY: 18,
      headerPb: 8,
      titleSize: 27,
      subtitleSize: 14,
      colHeaderPy: 6,
      colHeaderSize: 15,
      artistSize: maxColumnRows >= 18 ? 13.8 : 15,
      countSize: maxColumnRows >= 18 ? 12.2 : 13.2,
      songSize: 9.5,
      rowPy: maxColumnRows >= 18 ? 2.6 : 4,
      artistLineHeight: 1.2,
      songLineHeight: 1.18,
      songMarginTop: 1,
      specialArtistSize: 13.6,
      specialSongSize: 9.5,
      compactHeader: true,
    }
  }

  if (isTall) {
    return {
      padX: 24,
      padY: 26,
      headerPb: 12,
      titleSize: 27,
      subtitleSize: 15,
      colHeaderPy: 8,
      colHeaderSize: 16,
      artistSize: showSongs ? (maxColumnRows >= 19 ? 13 : 14) : maxColumnRows >= 19 ? 15 : 16,
      countSize: showSongs ? 11.8 : 13.2,
      songSize: maxColumnRows >= 19 ? 9.8 : 10.5,
      rowPy: showSongs ? (maxColumnRows >= 19 ? 3.5 : 5) : maxColumnRows >= 19 ? 5.5 : 7,
      artistLineHeight: 1.2,
      songLineHeight: 1.18,
      songMarginTop: 1,
      specialArtistSize: 13.8,
      specialSongSize: 10.2,
      compactHeader: false,
    }
  }

  // 4:5 (800 x 1000) — デフォルト SNS 最適比率
  if (showSongs) {
    if (maxColumnRows >= 18) {
      return {
        padX: 26,
        padY: 18,
        headerPb: 8,
        titleSize: 28,
        subtitleSize: 14,
        colHeaderPy: 6,
        colHeaderSize: 15,
        artistSize: hasSpecial ? 12.2 : 12.8,
        countSize: 11.2,
        songSize: 9.2,
        rowPy: hasSpecial ? 1.6 : 2.4,
        artistLineHeight: 1.18,
        songLineHeight: 1.14,
        songMarginTop: 1,
        specialArtistSize: 12.2,
        specialSongSize: 9.2,
        compactHeader: true,
      }
    }
    return {
      padX: 28,
      padY: 20,
      headerPb: 10,
      titleSize: 29,
      subtitleSize: 15,
      colHeaderPy: 7,
      colHeaderSize: 15.5,
      artistSize: 13.5,
      countSize: 12,
      songSize: 10,
      rowPy: 3.5,
      artistLineHeight: 1.2,
      songLineHeight: 1.18,
      songMarginTop: 1,
      specialArtistSize: 13.2,
      specialSongSize: 9.8,
      compactHeader: false,
    }
  }

  return {
    padX: 28,
    padY: 20,
    headerPb: 10,
    titleSize: 30,
    subtitleSize: 15,
    colHeaderPy: 7,
    colHeaderSize: 16,
    artistSize: maxColumnRows >= 18 ? 14.5 : 15.8,
    countSize: maxColumnRows >= 18 ? 12.8 : 13.6,
    songSize: 10,
    rowPy: maxColumnRows >= 18 ? 3.4 : 5,
    artistLineHeight: 1.2,
    songLineHeight: 1.18,
    songMarginTop: 1,
    specialArtistSize: 14,
    specialSongSize: 10,
    compactHeader: false,
  }
}

export const KohakuPoster: React.FC<KohakuPosterProps> = ({
  redEntries,
  whiteEntries,
  specialEntries,
  settings,
  posterRef,
  posterId,
}) => {
  const { width, height } = ASPECT_RATIO_DIMENSIONS[settings.aspectRatio]

  const sortedRed = sortEntries(redEntries, settings.sortMode)
  const sortedWhite = sortEntries(whiteEntries, settings.sortMode)
  const sortedSpecial = sortEntries(specialEntries, settings.sortMode)

  const maxColumnRows = Math.max(sortedRed.length, sortedWhite.length, 1)
  const hasSpecial = sortedSpecial.length > 0
  const m = computeLayoutMetrics(
    settings.aspectRatio,
    maxColumnRows,
    settings.showSongs,
    hasSpecial
  )

  const author = sanitizeText(settings.authorName, INPUT_LIMITS.authorName)
  const sns = formatSnsId(settings.snsId)
  const creditParts: string[] = []
  if (author || sns) {
    const authorDisplay = author && sns ? `${author}（${sns}）` : author || sns
    creditParts.push(`制作：${authorDisplay}`)
  }
  creditParts.push(`${settings.createdYearMonth}制作`)
  const footerLeftText = creditParts.join(' / ')

  const titleLen = (sanitizeText(settings.title, INPUT_LIMITS.title) || DEFAULT_TITLE).length
  const adjustedTitleSize =
    titleLen > 24 ? Math.max(19, m.titleSize - 6) : titleLen > 18 ? Math.max(22, m.titleSize - 3) : m.titleSize

  const renderEntryRow = (entry: SelectedEntry, team: 'red' | 'white', index: number) => {
    const countLabel = formatAppearanceCount(entry.pastAppearances, settings.countMode)
    const isDebut = countLabel === '初'
    const hasSong = settings.showSongs && Boolean(entry.songTitle)
    const coverText = entry.coverOriginalArtist
      ? `（原曲：${entry.coverOriginalArtist}）`
      : ''

    return (
      <div
        key={entry.entryId}
        style={{
          paddingTop: m.rowPy,
          paddingBottom: m.rowPy,
          paddingLeft: 10,
          paddingRight: 10,
          borderBottom:
            index === (team === 'red' ? sortedRed.length : sortedWhite.length) - 1
              ? 'none'
              : '1px solid rgba(196, 178, 145, 0.28)',
          backgroundColor:
            index % 2 === 1
              ? team === 'red'
                ? 'rgba(225, 42, 69, 0.025)'
                : 'rgba(120, 134, 154, 0.03)'
              : 'transparent',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            gap: 6,
          }}
        >
          <span
            style={{
              fontSize: m.artistSize,
              lineHeight: m.artistLineHeight,
              fontWeight: 700,
              color: '#1e1915',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              letterSpacing: '0.01em',
            }}
          >
            {entry.artistName}
          </span>
          <span
            style={{
              fontSize: m.countSize,
              lineHeight: m.artistLineHeight,
              fontWeight: isDebut ? 700 : 600,
              color: isDebut
                ? team === 'red'
                  ? '#c81e39'
                  : '#3d4c63'
                : '#645c52',
              flexShrink: 0,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            ({countLabel})
          </span>
        </div>
        {hasSong && (
          <div
            style={{
              fontSize: m.songSize,
              lineHeight: m.songLineHeight,
              color: '#6b6052',
              marginTop: m.songMarginTop,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              paddingRight: 4,
            }}
          >
            <span style={{ color: team === 'red' ? '#d4485d' : '#738297', marginRight: 3 }}>
              ♪
            </span>
            <span>{entry.songTitle}</span>
            {coverText && (
              <span style={{ color: '#8a7c69', fontSize: Math.max(8, m.songSize - 0.5) }}>
                {coverText}
              </span>
            )}
          </div>
        )}
      </div>
    )
  }

  return (
    <div
      ref={posterRef}
      id={posterId}
      style={{
        width,
        height,
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: `${m.padY}px ${m.padX}px`,
        background:
          'linear-gradient(155deg, #fdfcf6 0%, #faf3df 46%, #f4e6c1 100%)',
        color: '#1f1b16',
        fontFamily: "var(--font-sans-jp)",
        boxSizing: 'border-box',
        border: '1px solid #dfd0ac',
      }}
    >
      {/* 内側の金細線フレーム（和風モダン公式ポスター風） */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 8,
          border: '1.2px solid rgba(190, 152, 74, 0.42)',
          borderRadius: 6,
          pointerEvents: 'none',
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 12,
          border: '0.7px solid rgba(190, 152, 74, 0.22)',
          borderRadius: 4,
          pointerEvents: 'none',
        }}
      />

      {/* 四隅の市松模様＆和柄SVG */}
      <CornerWagara position="tl" />
      <CornerWagara position="tr" />
      <CornerWagara position="bl" />
      <CornerWagara position="br" />

      {/* ヘッダー */}
      <header
        style={{
          position: 'relative',
          zIndex: 2,
          textAlign: 'center',
          paddingBottom: m.headerPb,
          flexShrink: 0,
        }}
      >
        {/* 右上のマイク＆音符イラスト */}
        <div
          style={{
            position: 'absolute',
            top: -4,
            right: 2,
            pointerEvents: 'none',
          }}
        >
          <MicAndNotesIllustration compact={m.compactHeader} />
        </div>

        {/* タイトル */}
        <div
          className="font-serif-jp"
          style={{
            fontSize: adjustedTitleSize,
            fontWeight: 800,
            lineHeight: 1.25,
            color: '#2a2117',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexWrap: 'nowrap',
            paddingLeft: 44,
            paddingRight: 44,
            whiteSpace: 'nowrap',
          }}
        >
          {renderStyledTitle(settings.title, m.compactHeader)}
        </div>

        {/* サブタイトル */}
        <div
          style={{
            marginTop: m.compactHeader ? 4 : 6,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
          }}
        >
          <span
            style={{
              height: 1.2,
              width: 38,
              background:
                'linear-gradient(90deg, rgba(196,154,69,0) 0%, rgba(196,154,69,0.8) 100%)',
            }}
          />
          <span
            className="font-serif-jp"
            style={{
              fontSize: m.subtitleSize,
              fontWeight: 700,
              letterSpacing: '0.26em',
              color: '#5a4626',
              paddingLeft: '0.26em',
            }}
          >
            {DEFAULT_SUBTITLE}
          </span>
          <span
            style={{
              height: 1.2,
              width: 38,
              background:
                'linear-gradient(90deg, rgba(196,154,69,0.8) 0%, rgba(196,154,69,0) 100%)',
            }}
          />
        </div>

        {/* 並び順連動注記 */}
        <div
          style={{
            marginTop: 2,
            fontSize: m.compactHeader ? 10 : 10.5,
            color: '#756752',
            letterSpacing: '0.03em',
          }}
        >
          {getSortNoteLabel(settings.sortMode)}
        </div>
      </header>

      {/* メインエリア：紅組・白組2カラム ＋ 下部特別企画 */}
      <main
        style={{
          position: 'relative',
          zIndex: 2,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: m.compactHeader ? 8 : 10,
          minHeight: 0,
        }}
      >
        {/* 紅組 / 白組 2カラム */}
        <div
          style={{
            flex: 1,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 12,
            minHeight: 0,
          }}
        >
          {/* 左：紅組 */}
          <section
            style={{
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: 'rgba(255, 255, 255, 0.93)',
              borderRadius: 8,
              border: '1px solid rgba(214, 48, 72, 0.25)',
              boxShadow: '0 3px 10px rgba(154, 114, 52, 0.08)',
              overflow: 'hidden',
              minHeight: 0,
            }}
          >
            <div
              style={{
                background:
                  'linear-gradient(90deg, #cf1f3a 0%, #e53d56 60%, #ee536b 100%)',
                color: '#ffffff',
                padding: `${m.colHeaderPy}px 12px`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexShrink: 0,
              }}
            >
              <span
                className="font-serif-jp"
                style={{
                  fontSize: m.colHeaderSize,
                  fontWeight: 800,
                  letterSpacing: '0.2em',
                }}
              >
                紅組
              </span>
              <span
                style={{
                  fontSize: 10.5,
                  fontWeight: 600,
                  opacity: 0.92,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {sortedRed.length}組
              </span>
            </div>

            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: sortedRed.length === 0 ? 'center' : 'flex-start',
                padding: '2px 0',
                overflow: 'hidden',
              }}
            >
              {sortedRed.length > 0 ? (
                sortedRed.map((entry, idx) => renderEntryRow(entry, 'red', idx))
              ) : (
                <div
                  style={{
                    textAlign: 'center',
                    fontSize: 12,
                    color: '#b0a28f',
                    padding: 16,
                  }}
                >
                  紅組の歌手を選択してください
                </div>
              )}
            </div>
          </section>

          {/* 右：白組 */}
          <section
            style={{
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: 'rgba(255, 255, 255, 0.93)',
              borderRadius: 8,
              border: '1px solid rgba(140, 152, 168, 0.35)',
              boxShadow: '0 3px 10px rgba(154, 114, 52, 0.08)',
              overflow: 'hidden',
              minHeight: 0,
            }}
          >
            <div
              style={{
                background:
                  'linear-gradient(90deg, #e5e9ef 0%, #d2d9e2 55%, #e1e6ed 100%)',
                color: '#252e3a',
                padding: `${m.colHeaderPy}px 12px`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: '1px solid rgba(148, 160, 178, 0.45)',
                flexShrink: 0,
              }}
            >
              <span
                className="font-serif-jp"
                style={{
                  fontSize: m.colHeaderSize,
                  fontWeight: 800,
                  letterSpacing: '0.2em',
                }}
              >
                白組
              </span>
              <span
                style={{
                  fontSize: 10.5,
                  fontWeight: 600,
                  color: '#4e5b6d',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {sortedWhite.length}組
              </span>
            </div>

            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: sortedWhite.length === 0 ? 'center' : 'flex-start',
                padding: '2px 0',
                overflow: 'hidden',
              }}
            >
              {sortedWhite.length > 0 ? (
                sortedWhite.map((entry, idx) => renderEntryRow(entry, 'white', idx))
              ) : (
                <div
                  style={{
                    textAlign: 'center',
                    fontSize: 12,
                    color: '#b0a28f',
                    padding: 16,
                  }}
                >
                  白組の歌手を選択してください
                </div>
              )}
            </div>
          </section>
        </div>

        {/* 下部中央：特別企画の白カード */}
        <section
          style={{
            flexShrink: 0,
            backgroundColor: 'rgba(255, 255, 255, 0.94)',
            borderRadius: 8,
            border: '1px solid rgba(196, 156, 76, 0.42)',
            boxShadow: '0 3px 10px rgba(154, 114, 52, 0.08)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              background:
                'linear-gradient(90deg, #b88b35 0%, #d7b15e 50%, #b88b35 100%)',
              color: '#ffffff',
              padding: `${m.compactHeader ? 4 : 5}px 12px`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <span
              className="font-serif-jp"
              style={{
                fontSize: m.compactHeader ? 12.5 : 13.5,
                fontWeight: 800,
                letterSpacing: '0.24em',
                paddingLeft: '0.24em',
              }}
            >
              特別企画
            </span>
            {sortedSpecial.length > 0 && (
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 600,
                  opacity: 0.92,
                }}
              >
                （{sortedSpecial.length}組）
              </span>
            )}
          </div>

          {sortedSpecial.length > 0 ? (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns:
                  sortedSpecial.length === 1 ? '1fr' : '1fr 1fr',
                gap: '2px 14px',
                padding: `${m.compactHeader ? 4 : 6}px 14px`,
              }}
            >
              {sortedSpecial.map((entry) => {
                const countLabel = formatAppearanceCount(
                  entry.pastAppearances,
                  settings.countMode
                )
                const hasSong = settings.showSongs && Boolean(entry.songTitle)
                const coverText = entry.coverOriginalArtist
                  ? `（原曲：${entry.coverOriginalArtist}）`
                  : ''
                return (
                  <div
                    key={entry.entryId}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      alignItems:
                        sortedSpecial.length === 1 ? 'center' : 'stretch',
                      padding: '2px 4px',
                      borderBottom: '1px dashed rgba(196, 170, 120, 0.25)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'baseline',
                        justifyContent:
                          sortedSpecial.length === 1
                            ? 'center'
                            : 'space-between',
                        gap: 6,
                      }}
                    >
                      <span
                        style={{
                          fontSize: m.specialArtistSize,
                          fontWeight: 700,
                          color: '#261e14',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {entry.artistName}
                      </span>
                      <span
                        style={{
                          fontSize: m.countSize,
                          fontWeight: 600,
                          color: '#826735',
                          flexShrink: 0,
                        }}
                      >
                        ({countLabel})
                      </span>
                    </div>
                    {hasSong && (
                      <div
                        style={{
                          fontSize: m.specialSongSize,
                          lineHeight: 1.18,
                          color: '#6b6052',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <span style={{ color: '#b88b35', marginRight: 3 }}>♪</span>
                        {entry.songTitle}
                        {coverText && (
                          <span style={{ color: '#8a7c69' }}>{coverText}</span>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          ) : (
            <div
              style={{
                textAlign: 'center',
                fontSize: 11,
                color: '#b0a28f',
                padding: m.compactHeader ? '6px 12px' : '9px 12px',
              }}
            >
              特別企画枠（最大4組・未設定でも出力できます）
            </div>
          )}
        </section>
      </main>

      {/* フッター */}
      <footer
        style={{
          position: 'relative',
          zIndex: 2,
          marginTop: m.compactHeader ? 6 : 8,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexShrink: 0,
        }}
      >
        <div
          style={{
            fontSize: 10.5,
            color: '#6e5e46',
            fontWeight: 500,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {footerLeftText}
        </div>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            padding: '2.5px 9px',
            borderRadius: 9999,
            backgroundColor: 'rgba(255, 255, 255, 0.86)',
            border: '1px solid rgba(190, 152, 74, 0.48)',
            fontSize: 10.5,
            fontWeight: 700,
            color: '#4e3c1f',
            flexShrink: 0,
            letterSpacing: '0.02em',
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: '9999px',
              backgroundColor: '#d4203b',
              display: 'inline-block',
            }}
          />
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: '9999px',
              backgroundColor: '#b7c1ce',
              display: 'inline-block',
              marginLeft: -2,
            }}
          />
          <span>{HASHTAG_BADGE}</span>
        </div>
      </footer>
    </div>
  )
}
