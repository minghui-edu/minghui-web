// 歷年優秀學員作品（2026-12-20 Claude 依 Timy 指示整理）
// 封面取自各組 Canva 簡報第 1 頁，學員姓名已模糊；不放年份與屆別、不放學員姓名。
// 新增作品：封面放 public/exploration/projects/，在下方陣列加一筆。

export type ProjectField = 'ee' | 'im' | 'biz' | 'law' | 'eco' | 'vet' | 'music';

export const projectFields: Record<ProjectField, string> = {
  ee: '電機工程',
  im: '資管與 App',
  biz: '數據與商管',
  law: '法律',
  eco: '永續設計',
  vet: '獸醫與動物',
  music: '音樂創作',
};

export type CampProject = {
  slug: string;
  title: string;
  field: ProjectField;
  /** 對應科系 */
  dept: string;
  /** 一句話說明 */
  desc: string;
  featured?: boolean;
};

export const campProjects: CampProject[] = [
  { slug: 'accident', title: '全臺事故數據分析與高風險路段警示系統', field: 'biz', dept: '資管・交通・統計', featured: true,
    desc: '整合警方 A1/A2 事故熱點與地理圍欄，打造行車前置預警，降低車禍發生率。' },
  { slug: 'alcolock', title: '一吹即鎖', field: 'ee', dept: '電機・機械', featured: true,
    desc: '透過高精度酒精感測技術防止酒後駕駛，為每一次啟動提供安全保障。' },
  { slug: 'foodloop', title: 'FOODLOOP', field: 'eco', dept: '環工・食科・企管', featured: true,
    desc: 'Give Food a Second Chance，讓剩餘食物有第二次機會，減少浪費。' },
  { slug: 'petmap', title: '犬喵地圖 App', field: 'im', dept: '資管・資工', featured: true,
    desc: '民眾拍照並自動記錄 GPS 回報流浪犬貓，建立全國分布地圖。' },
  { slug: 'refund', title: '網購退貨與「鑑賞期」', field: 'law', dept: '法律', featured: true,
    desc: '七天鑑賞期到底保障什麼？整理網購退貨的消費者權益。' },
  { slug: 'mask', title: '聲波導引面罩', field: 'ee', dept: '電機・醫工・心理', featured: true,
    desc: '用聲波引導，3 分鐘讓大腦學會放鬆。' },
  { slug: 'allergy', title: '隨身過敏原偵測器', field: 'ee', dept: '醫工・電機・食科',
    desc: '隨身攜帶的小裝置，快速偵測食物中的過敏原。' },
  { slug: 'closet', title: '智慧衣櫃 × 永續時尚', field: 'im', dept: '資工・紡織・設計',
    desc: '衣櫃結合 AI，幫你快速搭配穿搭、智慧收納衣物。' },
  { slug: 'fridge', title: '阿嬤的冰箱', field: 'im', dept: '資管・食科',
    desc: '冰箱裡的食物常忘了保存期限，幫家人自動提醒。' },
  { slug: 'adai', title: '停止盲目投放：AI 廣告策略與流量預測平台', field: 'biz', dept: '資管・企管・行銷',
    desc: '從預算規劃到企劃診斷，讓每一分行銷預算都有跡可循。' },
  { slug: 'petview', title: '寵物視界', field: 'vet', dept: '獸醫・動科',
    desc: '狗狗眼中的世界是近視加紅綠色盲，模擬牠們看到的樣子。' },
  { slug: 'airwatch', title: 'AirWATCH', field: 'ee', dept: '電機・資工',
    desc: '不需要實體機身的智慧手錶，用投影技術把螢幕投在使用者面前直接操作。' },
  { slug: 'xinban', title: '心伴：智慧耳機', field: 'ee', dept: '電機・企管',
    desc: '小隊成立「六小科技公司」，提出智慧耳機的產品與品牌企劃。' },
  { slug: 'focus', title: 'Focus plus', field: 'im', dept: '資管・心理',
    desc: '為專注力不足的自己，設計一款時間管理神器。' },
  { slug: 'qingdao', title: '清道智客', field: 'im', dept: '資工・環工',
    desc: '結合感應技術與環保理念的智慧垃圾桶，能自動開合、分類垃圾。' },
  { slug: 'petlaw', title: '寵物飼主的法律責任', field: 'law', dept: '法律',
    desc: '從動物保護與侵權角度，整理飼主要負的法律責任。' },
  { slug: 'xinghe', title: '星河的約定', field: 'music', dept: '音樂・中文',
    desc: '音樂組小隊的原創歌曲，從作詞、作曲到上台發表。' },
  { slug: 'music', title: 'Music：原創歌曲創作', field: 'music', dept: '音樂・中文',
    desc: '音樂組小隊分工作詞、作曲，完成屬於自己的原創歌曲。' },
];
