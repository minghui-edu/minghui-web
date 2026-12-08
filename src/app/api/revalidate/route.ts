import { revalidatePath } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import { parseBody } from 'next-sanity/webhook';

/**
 * Sanity 後台改內容時呼叫：整站頁面一天才重新產生一次（省 Vercel 用量），
 * 有人在後台發布或修改時，由 Sanity webhook 打這裡，讓網站馬上拿到新內容。
 * 只認帶正確簽章的請求；簽章密鑰放在 Vercel 環境變數 SANITY_REVALIDATE_SECRET。
 */
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) return NextResponse.json({ ok: false, error: 'not_configured' }, { status: 500 });

  const { isValidSignature, body } = await parseBody<{ _type?: string }>(req, secret);
  if (!isValidSignature) return NextResponse.json({ ok: false, error: 'invalid_signature' }, { status: 401 });

  // 一次改動很少，整站一起標記過期最簡單；頁面要等下一位訪客進來才重新產生
  revalidatePath('/', 'layout');
  return NextResponse.json({ ok: true, type: body?._type ?? null });
}
