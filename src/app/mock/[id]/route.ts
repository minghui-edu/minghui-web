import r1 from './diag-r1';
import r2 from './diag-r2';

/**
 * 第 1、2 回診斷頁（www.minghuiedu.com/mock/1、/mock/2，網址印在題本封面）。
 * 這兩回是免費聯合模考，截止前頁面裡的答案不能公開，所以到開放時間才回診斷頁，之前回等待頁。
 * 其他回（3～8、a～d）是 public/mock-diag/ 的靜態檔，由 next.config.ts 的 rewrites 指過去。
 * 診斷頁內容由 scripts/sync_mock_diag.py 產生。
 */
export const revalidate = 3600;
export const dynamicParams = false;

const ROUNDS: Record<string, { html: string; opensAt: string; opensLabel: string; title: string }> = {
  '1': { html: r1, opensAt: '2026-12-21T00:00:00+08:00', opensLabel: '12/21（一）', title: '第 1 回' },
  '2': { html: r2, opensAt: '2026-12-28T00:00:00+08:00', opensLabel: '12/28（一）', title: '第 2 回' },
};

export function generateStaticParams() {
  return Object.keys(ROUNDS).map((id) => ({ id }));
}

function waitingPage(title: string, opensLabel: string) {
  const line = `https://line.me/R/oaMessage/%40minghuiedu/?${encodeURIComponent('模擬考')}`;
  return `<!DOCTYPE html>
<html lang="zh-Hant"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>學測數學A ${title}報告網頁｜明慧教育</title>
<style>
body{margin:0;font-family:-apple-system,"PingFang TC","Noto Sans TC",sans-serif;background:#0f1f3d;color:#fff;display:flex;min-height:100vh;align-items:center;justify-content:center}
main{max-width:30rem;padding:2rem 1.5rem;text-align:center;line-height:1.7}
h1{font-size:1.6rem;margin:0 0 1rem}
p{color:rgba(255,255,255,.75);margin:0 0 1rem}
a.btn{display:inline-block;margin:.5rem;padding:.8rem 1.4rem;font-weight:600;color:#fff;text-decoration:none}
</style></head>
<body><main>
<h1>${title}報告網頁 ${opensLabel} 開放</h1>
<p>${title}是明慧免費聯合模考，截止寄回前不公布答案。${opensLabel}起，回到這個網址輸入答案，就能拿到計分與分析報告。</p>
<p>還沒參加的話，截止前寄回就能收到個人報告。</p>
<a class="btn" style="background:#06C755" href="${line}">LINE 輸入「模擬考」領題本</a>
<a class="btn" style="border:1px solid rgba(255,255,255,.4)" href="https://www.minghuiedu.com/mock-exam">看參加方式</a>
</main></body></html>`;
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const round = ROUNDS[id];
  if (!round) return new Response('Not found', { status: 404 });
  const open = Date.now() >= new Date(round.opensAt).getTime();
  return new Response(open ? round.html : waitingPage(round.title, round.opensLabel), {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'x-robots-tag': 'noindex, nofollow',
    },
  });
}
