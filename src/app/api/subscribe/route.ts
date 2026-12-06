import { NextResponse } from 'next/server';

/**
 * 明慧學習電子報訂閱：轉送到電子報系統的 Apps Script（doPost），
 * 由它寫進名單試算表、寄歡迎信。上限與重複寄送的保護都在 Apps Script 那邊。
 */
const APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbx1sPPymjn8bKoxsQKM6D1Ja8O7DL14IC5N33OFXDr2Ex_lS5WFxagj0s0pYnZLaybi/exec';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const GRADES = ['國中', '高一', '高二', '高三', '其他'];

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'bad_request' }, { status: 400 });
  }

  // 隱藏欄位有值就是機器人，假裝成功
  if (body.website) return NextResponse.json({ ok: true });

  const email = String(body.email ?? '').trim().toLowerCase();
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    return NextResponse.json({ ok: false, error: 'email' }, { status: 400 });
  }
  const role = body.role === 'parent' ? 'parent' : 'student';
  const grade = GRADES.includes(String(body.grade)) ? String(body.grade) : '其他';
  const source = String(body.source ?? '').slice(0, 150);

  try {
    const res = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ email, role, grade, source }).toString(),
      redirect: 'follow',
      cache: 'no-store',
    });
    const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
    if (!data?.ok) {
      return NextResponse.json({ ok: false, error: data?.error ?? 'server' }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: 'server' }, { status: 502 });
  }
}
