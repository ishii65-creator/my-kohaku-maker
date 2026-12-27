/**
 * マイ紅白メーカー（第77回 NHK紅白歌合戦）
 * Googleスプレッドシート記録用 Google Apps Script サンプル
 *
 * 【セットアップ手順】
 * 1. Googleスプレッドシートを新規作成し、「拡張機能」→「Apps Script」を開く
 * 2. このコードを貼り付けて保存
 * 3. 「デプロイ」→「新しいデプロイ」→ 種類「ウェブアプリ」
 *    - 実行するユーザー: 自分
 *    - アクセスできるユーザー: 全員
 * 4. 発行されたウェブアプリURLをアプリの環境変数 VITE_GAS_ENDPOINT に設定
 */

const SHEET_NAME = 'submissions';

function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const data = JSON.parse(raw);

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow([
        '受信日時',
        'タイトル',
        '作成者名',
        'SNS ID',
        '曲名表示',
        '回数モード',
        '画像比率',
        '紅組数',
        '白組数',
        '特別企画数',
        '合計組数',
        '紅組リスト',
        '白組リスト',
        '特別企画リスト',
        'JSON生データ',
      ]);
    }

    const formatList = (items) => {
      if (!Array.isArray(items)) return '';
      return items
        .slice(0, 25)
        .map((item) => {
          const song = item.songTitle
            ? item.coverOriginalArtist
              ? ` / ${item.songTitle}（原曲：${item.coverOriginalArtist}）`
              : ` / ${item.songTitle}`
            : '';
          return `${item.artistName}(${item.displayCount})${song}`;
        })
        .join('\n');
    };

    const redTeam = Array.isArray(data.redTeam) ? data.redTeam.slice(0, 21) : [];
    const whiteTeam = Array.isArray(data.whiteTeam) ? data.whiteTeam.slice(0, 22) : [];
    const specialTeam = Array.isArray(data.specialTeam) ? data.specialTeam.slice(0, 4) : [];

    sheet.appendRow([
      new Date(),
      String(data.title || '').slice(0, 40),
      String(data.authorName || '').slice(0, 20),
      String(data.snsId || '').slice(0, 21),
      Boolean(data.showSongs),
      String(data.countMode || ''),
      String(data.aspectRatio || ''),
      redTeam.length,
      whiteTeam.length,
      specialTeam.length,
      Math.min(Number(data.totalCount || 0), 47),
      formatList(redTeam),
      formatList(whiteTeam),
      formatList(specialTeam),
      JSON.stringify(data).slice(0, 45000),
    ]);

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
