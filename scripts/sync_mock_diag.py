#!/usr/bin/env python3
"""把模考診斷頁複製進官網。

來源：明慧教育/01_產品/學測數學模擬卷/診斷頁/ 的 12 個 HTML（模考整合 session 產出）。
網址（題本封面會印，不能改）：
  www.minghuiedu.com/mock/1～8、/mock/a～d

- 第 3～8 回、分冊 A～D：複製成 public/mock-diag/<id>.html，next.config.ts 的 rewrites 把 /mock/<id> 指過去（純靜態）。
- 第 1、2 回：聯合模考截止前不能公開答案，所以轉成 src/app/mock/[id]/diag-r<id>.ts 字串，
  由 src/app/mock/[id]/route.ts 依開放時間決定回診斷頁或等待頁（每小時重新產生一次）。

用法：python3 scripts/sync_mock_diag.py [來源資料夾]
換檔後要 commit、推預覽，看過再上正式站。
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
DEFAULT_SRC = pathlib.Path.home() / 'Desktop/Timy 工作區/明慧教育/01_產品/學測數學模擬卷/診斷頁'

FILES = {
    '1': '數A第1回_診斷頁.html',
    '2': '數A第2回_診斷頁.html',
    '3': '數A第3回_診斷頁.html',
    '4': '數A第4回_診斷頁.html',
    '5': '數A第5回_診斷頁.html',
    '6': '數A第6回_診斷頁.html',
    '7': '數A第7回_診斷頁.html',
    '8': '數A第8回_診斷頁.html',
    'a': '分冊A_第一冊_診斷頁.html',
    'b': '分冊B_第二冊_診斷頁.html',
    'c': '分冊C_第三冊A_診斷頁.html',
    'd': '分冊D_第四冊A_診斷頁.html',
}
GATED = {'1', '2'}
BANNED = ['內部校對稿', '待校稿', '待確認', 'TODO', '需人工', 'Codex', '盲寫']
NOINDEX = '<meta name="robots" content="noindex, nofollow">'


def main() -> None:
    src = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_SRC
    static_dir = ROOT / 'public/mock-diag'
    gated_dir = ROOT / 'src/app/mock/[id]'
    static_dir.mkdir(parents=True, exist_ok=True)
    problems = []
    for key, name in FILES.items():
        html = (src / name).read_text(encoding='utf-8')
        for word in BANNED:
            if word in html:
                problems.append(f'{name} 含「{word}」')
        html = html.replace('貼到申請表就能做跨回總分析報告', '傳給明慧就能做跨回總分析報告')
        if 'name="robots"' not in html:
            html = html.replace('<head>', '<head>\n' + NOINDEX, 1)
        if key in GATED:
            out = gated_dir / f'diag-r{key}.ts'
            out.write_text(
                '// 由 scripts/sync_mock_diag.py 產生，不要手改\n'
                f'const html: string = {json.dumps(html, ensure_ascii=False)};\nexport default html;\n',
                encoding='utf-8',
            )
        else:
            out = static_dir / f'{key}.html'
            out.write_text(html, encoding='utf-8')
        print(f'{key:>2} ← {name}（{len(html.encode()) // 1024} KB）→ {out.relative_to(ROOT)}')
    if problems:
        print('\n注意，這些字樣不該出現在正式頁面：')
        for p in problems:
            print('  -', p)


if __name__ == '__main__':
    main()
