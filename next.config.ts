import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // non-www → www（統一域名，修正重複索引）
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'minghuiedu.com' }],
        destination: 'https://www.minghuiedu.com/:path*',
        permanent: true,
      },
      // 舊網站中文路徑 → 新路由（同時處理 decoded 與 URL-encoded 兩種形式）
      { source: '/科系探索活動', destination: '/exploration', permanent: true },
      { source: '/科系探索活動/', destination: '/exploration', permanent: true },
      { source: '/科系探索領袖營', destination: '/exploration', permanent: true },
      { source: '/科系探索領袖營/', destination: '/exploration', permanent: true },
      { source: '/%E7%A7%91%E7%B3%BB%E6%8E%A2%E7%B4%A2%E6%B4%BB%E5%8B%95', destination: '/exploration', permanent: true },
      { source: '/%E7%A7%91%E7%B3%BB%E6%8E%A2%E7%B4%A2%E6%B4%BB%E5%8B%95/', destination: '/exploration', permanent: true },
      { source: '/%E7%A7%91%E7%B3%BB%E6%8E%A2%E7%B4%A2%E9%A0%98%E8%A2%96%E7%87%9F', destination: '/exploration', permanent: true },
      { source: '/%E7%A7%91%E7%B3%BB%E6%8E%A2%E7%B4%A2%E9%A0%98%E8%A2%96%E7%87%9F/', destination: '/exploration', permanent: true },
      // 舊版 tutor UUID 路徑 → 師資列表
      {
        source: '/tutor/de989ab8-d714-4812-aa63-2eae26f3b6e3',
        destination: '/tutor',
        permanent: true,
      },
      // 舊網站中文路徑 → 師資、關於我們
      { source: '/專業家教', destination: '/tutor', permanent: true },
      { source: '/專業家教/', destination: '/tutor', permanent: true },
      { source: '/%E5%B0%88%E6%A5%AD%E5%AE%B6%E6%95%99', destination: '/tutor', permanent: true },
      { source: '/%E5%B0%88%E6%A5%AD%E5%AE%B6%E6%95%99/', destination: '/tutor', permanent: true },
      { source: '/關於我們', destination: '/about', permanent: true },
      { source: '/關於我們/', destination: '/about', permanent: true },
      { source: '/%E9%97%9C%E6%96%BC%E6%88%91%E5%80%91', destination: '/about', permanent: true },
      { source: '/%E9%97%9C%E6%96%BC%E6%88%91%E5%80%91/', destination: '/about', permanent: true },
    ];
  },
  images: {
    // Vercel 圖片優化額度用完會回 402（破圖）。Sanity CDN 本身已依 urlFor 的寬高裁切，直接用原網址。
    unoptimized: true,
    remotePatterns: [
      { protocol: 'https', hostname: 'cdn.sanity.io' },
      { protocol: 'https', hostname: 'img.youtube.com' },
      { protocol: 'https', hostname: 'cdn2.ettoday.net' },
    ],
  },
  transpilePackages: ['next-sanity'],
};

export default nextConfig;
