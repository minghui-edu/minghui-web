'use client';

import { useState, type FormEvent } from 'react';
import { Mail, Download } from 'lucide-react';
import { track } from '@/lib/analytics';

export const FREE_FILES = [
  { href: '/free/science-topic-map.pdf', title: '學測自然五年考點地圖', desc: '111～115 年 289 題逐題分類，看哪些單元每年都考' },
  { href: '/free/chinese-writing-map.pdf', title: '學測國寫九年考題地圖', desc: '知性題、情意題九年題目整理成一張表' },
];

type Props = { source: string; variant?: 'card' | 'page' | 'hero' };

/**
 * 明慧學習電子報訂閱框。送出後 /api/subscribe 寫進名單並寄歡迎信，
 * 頁面上同時直接給兩份免費 PDF，不用等信。
 */
export function NewsletterSignup({ source, variant = 'card' }: Props) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'student' | 'parent'>('student');
  const [grade, setGrade] = useState('高三');
  const [agree, setAgree] = useState(false);
  const [website, setWebsite] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!agree) { setState('error'); setMsg('請先勾選同意收信。'); return; }
    setState('sending'); setMsg('');
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, role, grade, source, website }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.ok) {
        setState('done');
        track('newsletter_signup', { cta_location: variant === 'page' ? 'newsletter_page' : variant === 'hero' ? 'articles_hero' : 'article_bottom', content_id: source, item_name: role });
      } else {
        setState('error');
        setMsg(data.error === 'email' ? 'Email 格式好像不對，再檢查一次。' : '系統忙線中，過一下再試，或直接加 LINE @minghuiedu。');
      }
    } catch {
      setState('error');
      setMsg('網路好像斷了，過一下再試。');
    }
  };

  const hero = variant === 'hero';
  const box = variant === 'page' ? 'p-6 sm:p-8 bg-white' : hero ? 'p-5 sm:p-6 bg-white rounded-xl shadow-lg' : 'mt-10 p-6 sm:p-8';
  const boxStyle = variant === 'page'
    ? { border: '1px solid var(--border)', borderTop: '3px solid var(--accent)' }
    : hero ? { borderTop: '3px solid var(--accent)' }
    : { background: 'var(--cream)', border: '1px solid var(--border)' };

  if (state === 'done') {
    return (
      <div className={box} style={boxStyle}>
        <p className="font-display font-bold text-xl mb-2" style={{ color: 'var(--navy)' }}>訂閱成功，兩份資料在這裡</p>
        <p className="text-sm mb-5" style={{ color: 'var(--muted)' }}>同一份連結也寄到你的信箱了。沒收到的話，看一下垃圾郵件或「促銷內容」分頁。</p>
        <ul className="space-y-3">
          {FREE_FILES.map((f) => (
            <li key={f.href}>
              <a href={f.href} target="_blank" rel="noopener" data-track="free_file_download" data-item-name={f.title} className="flex items-start gap-3 p-4 bg-white" style={{ border: '1px solid var(--border)' }}>
                <Download aria-hidden="true" size={18} className="shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
                <span>
                  <span className="block font-bold" style={{ color: 'var(--navy)' }}>{f.title}</span>
                  <span className="block text-sm" style={{ color: 'var(--muted)' }}>{f.desc}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className={box} style={boxStyle} noValidate>
      <div className="flex items-center gap-2 mb-2">
        <Mail aria-hidden="true" size={18} style={{ color: 'var(--accent)' }} />
        <p className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>明慧學習電子報・免費</p>
      </div>
      <p className={`font-display font-bold mb-2 ${hero ? 'text-lg' : 'text-xl'}`} style={{ color: 'var(--navy)' }}>填 Email，先送你兩份學測考點地圖</p>
      <p className={`text-sm ${hero ? 'mb-4' : 'mb-5'}`} style={{ color: 'var(--muted)' }}>
        {hero ? '自然五年考點地圖＋國寫九年考題地圖，之後每週四一封讀書方法。' : '學測自然五年考點地圖、國寫九年考題地圖。之後每週四寄一封，講一個讀書方法或考點，家長另有家長版。'}
      </p>

      <label className="block text-sm font-semibold mb-1" style={{ color: 'var(--navy)' }} htmlFor={`nl-email-${source}`}>Email</label>
      <input
        id={`nl-email-${source}`}
        type="email"
        required
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@gmail.com"
        className="w-full px-3 py-2.5 mb-4 bg-white text-base"
        style={{ border: '1px solid var(--border)', color: 'var(--navy)' }}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <fieldset>
          <legend className="text-sm font-semibold mb-1" style={{ color: 'var(--navy)' }}>我是</legend>
          <div className="flex gap-4 text-sm" style={{ color: 'var(--navy)' }}>
            <label className="flex items-center gap-1.5"><input type="radio" name={`nl-role-${source}`} checked={role === 'student'} onChange={() => setRole('student')} />學生</label>
            <label className="flex items-center gap-1.5"><input type="radio" name={`nl-role-${source}`} checked={role === 'parent'} onChange={() => setRole('parent')} />家長</label>
          </div>
        </fieldset>
        <label className="block text-sm" style={{ color: 'var(--navy)' }}>
          <span className="block font-semibold mb-1">{role === 'parent' ? '孩子的年級' : '年級'}</span>
          <select value={grade} onChange={(e) => setGrade(e.target.value)} className="w-full px-3 py-2 bg-white" style={{ border: '1px solid var(--border)' }}>
            {['國中', '高一', '高二', '高三', '其他'].map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </label>
      </div>

      {/* 給機器人填的隱藏欄位 */}
      <input type="text" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      <label className="flex items-start gap-2 text-sm mb-5" style={{ color: 'var(--muted)' }}>
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1" />
        <span>我同意收明慧教育的學習電子報，每週約一封，每封信都可以一鍵取消。</span>
      </label>

      <button type="submit" disabled={state === 'sending'} className="hero-cta-primary inline-flex items-center gap-2 px-6 py-3 font-semibold text-sm disabled:opacity-60">
        {state === 'sending' ? '送出中…' : '免費訂閱，拿兩份地圖'}
      </button>
      {state === 'error' && <p role="alert" className="text-sm mt-3" style={{ color: '#B42318' }}>{msg}</p>}
    </form>
  );
}
