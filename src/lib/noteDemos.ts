/**
 * 「一題怎麼用這本筆記解」：每本挑一題文字題真題，選完看每個選項的理由，再對到筆記那一節。
 * 題目與答案出自大考中心、心測中心公布的試題；答對率也是官方統計。
 * image 是正式版筆記的實際內頁（public/note-demo/），改版後要重新擷取。
 */
export type DemoOption = { key: string; text: string; why: string };

type DemoImage = { src: string; width: number; height: number; alt: string };

export const DEMO_GROUPS = ['國文', '英文', '數學', '自然', '社會', '會考'] as const;
export type DemoGroup = (typeof DEMO_GROUPS)[number];

export type NoteDemo = {
  /** /try/[id] 的網址 */
  id: string;
  /** 對應 Sanity note 的 slug */
  noteSlug: string;
  subject: string;
  exam: '學測' | '會考' | '分科';
  /** /try 列表的分組 */
  group: DemoGroup;
  /** 列表上的名稱，沒填就用 exam + subject */
  label?: string;
  /** 筆記名稱，沒填就用「{exam}{subject}精華筆記」 */
  noteName?: string;
  /** 有對應的互動圖解才填 */
  toolSlug?: string;
  toolTask?: string;
  source: string;
  stem: string;
  /** 題目有算式時，用官方考卷的截圖 */
  stemImage?: DemoImage;
  stemNote?: string;
  /** 作文題：沒有選項，按鈕打開寫法 */
  essay?: boolean;
  ask?: string;
  /** 筆記內頁就是這題的詳解，作答後才顯示 */
  spoiler?: boolean;
  options: DemoOption[];
  /** 多選題把所有答案連著寫，例如 ACDE */
  answer: string;
  /** 官方答對率，查不到就不填 */
  rate?: string;
  /** 讀題：先圈出哪個條件 */
  read: string;
  section: string;
  /** 筆記印的頁碼；版本不確定時不填 */
  pages?: string;
  image: DemoImage;
  /** 找筆記：看那一節的哪裡 */
  find: string;
  /** 回題目：用筆記那句話說出理由 */
  back: string;
};

export const NOTE_DEMOS: NoteDemo[] = [
  {
    id: 'biology',
    group: '自然',
    noteSlug: 'biology_note',
    subject: '生物',
    exam: '學測',
    toolSlug: 'mitosis-meiosis-chromosome-dna-content',
    toolTask: '按播放看有絲分裂，再打開「減數分裂」重看一次。注意最後得到幾個細胞、每個細胞有幾條染色體。',
    source: '114 年學測自然科第 1 題',
    stem: '有關有絲分裂和減數分裂的敘述，下列何者正確？',
    options: [
      { key: 'A', text: '有絲分裂會出現紡錘絲，但減數分裂則無', why: '兩種分裂都要靠紡錘絲把染色體拉開。' },
      { key: 'B', text: '在分裂過程中，兩者都會發生同源染色體配對的現象', why: '同源染色體配對（聯會）只出現在減數分裂 I，有絲分裂沒有。' },
      { key: 'C', text: '單細胞生物體不會發生減數分裂，多細胞生物體則有行減數分裂的潛能', why: '許多單細胞真核生物的生活史裡也有減數分裂。看到「單細胞」就想到細菌，會在這裡選錯。' },
      { key: 'D', text: '這兩種分裂的方式是原核生物體及真核生物體共同具有的生命現象', why: '原核生物行二分裂，這兩種分裂都屬於真核生物。' },
      { key: 'E', text: '減數分裂使生物體親代與子代的體細胞染色體數目相同', why: '減數分裂先讓配子的染色體數減半，受精後恢復成 2n，所以親代和子代的體細胞染色體數相同。' },
    ],
    answer: 'E',
    rate: '全體考生只有 32% 答對，選 C 的有 41%。',
    read: '圈出「單細胞」「原核」「體細胞」。這題在考兩種分裂各自發生在誰身上、結果是什麼。',
    section: '2-4 有絲分裂與減數分裂比較',
    pages: '第 21 頁',
    image: { src: '/note-demo/biology_note.webp', width: 1082, height: 1089, alt: '學測生物精華筆記 2-4 節：有絲分裂與減數分裂比較圖和總比較表' },
    find: '看「兩種分裂總比較」。紡錘絲、聯會、原核生物三列，剛好對到 A、B、D；C 的陷阱收在前一節。',
    back: '「產生配子，維持世代染色體數恆定」對到 E。',
  },
  {
    id: 'physics',
    group: '自然',
    noteSlug: 'physics_note',
    subject: '物理',
    exam: '學測',
    toolSlug: 'hydrogen-energy-levels-spectrum-lines',
    toolTask: '選電子從哪一層跳到哪一層，看放出的光有什麼不同。換三組試試看。',
    source: '114 年學測自然科第 24 題',
    stem: '下列關於原子能階的敘述，何者錯誤？',
    options: [
      { key: 'A', text: '原子中的電子可能處在不同的能階', why: '這句正確，所以不能選。原子有好幾個允許的能階，電子可能在其中任一個。' },
      { key: 'B', text: '一個氫原子雖然只有一個電子，但能階躍遷時可能發射不同波長的光子', why: '這句正確，所以不能選。跳的能階差不同，光子的波長就不同。' },
      { key: 'C', text: '原子中的電子吸收能量後，可能從較低的能階躍遷到較高的能階', why: '這句正確，所以不能選。吸收的能量剛好等於能階差，就能往上跳。' },
      { key: 'D', text: '為了使處於穩定狀態之原子的電子維持在特定的能階上，外界必須持續提供特定能量的光子', why: '這句錯誤，就是答案。電子待在穩定的能階不需要一直供光，吸收光子會讓它跳到別的能階。' },
      { key: 'E', text: '原子中的電子從一個能階躍遷到另一個能量較低的能階時，會放出光子', why: '這句正確，所以不能選。往低能階跳，多出來的能量以光子放出。' },
    ],
    answer: 'D',
    rate: '全體考生 64% 答對，選 B 的有 15%。',
    read: '先圈出題目問的是「錯誤」，再看每句在講停留還是跳躍。',
    section: '5-3 原子光譜與能階躍遷',
    pages: '第 44～45 頁',
    image: { src: '/note-demo/physics_note.webp', width: 1082, height: 980, alt: '學測物理精華筆記 5-3 節：能階躍遷圖、說明與多選陷阱' },
    find: '看「能階只允許某些能量值」第二段，還有最下面的陷阱框。',
    back: '「穩定定態不需持續供光」和 D 的說法相反，所以 D 錯誤。',
  },
  {
    id: 'chemistry',
    group: '自然',
    noteSlug: 'chemistry_note',
    subject: '化學',
    exam: '學測',
    toolSlug: 'ph-dilution-indicators',
    toolTask: '拉動起始 pH，看石蕊什麼時候變紅、什麼時候變藍。',
    source: '115 年學測自然科第 19 題',
    stem: '下列反應所得到的溶液，何者可使藍色的石蕊試紙變為紅色？',
    options: [
      { key: 'A', text: '金屬鈉丟入水中', why: '鈉和水反應生成氫氧化鈉，溶液是鹼性。' },
      { key: 'B', text: '氧化鈣溶於水', why: '氧化鈣和水反應生成氫氧化鈣，溶液是鹼性。' },
      { key: 'C', text: '3% 雙氧水以二氧化錳當催化劑進行分解', why: '產物是水和氧氣，沒有生成酸。' },
      { key: 'D', text: '二氧化硫在空氣中與雨水作用', why: '二氧化硫遇水形成酸性物質，所以藍色石蕊試紙會變紅，酸雨就是這樣來的。' },
      { key: 'E', text: '小蘇打溶於水中', why: '名字裡有「氫」，碳酸氫鈉的水溶液卻是弱鹼性。' },
    ],
    answer: 'D',
    rate: '全體考生 83% 答對。',
    read: '藍色石蕊變紅，代表溶液是酸性。所以題目在問：哪一個會生成酸？',
    section: '4-2 pH 倍數與生活酸鹼',
    pages: '第 32～33 頁',
    image: { src: '/note-demo/chemistry_note.webp', width: 1082, height: 740, alt: '學測化學精華筆記 4-2 節：遇水後產物對照表與多選陷阱' },
    find: '看「遇水後看產物」那張表，五個選項各有一列。',
    back: '五列裡只有「二氧化硫進入水」寫著酸性物質，選 D。',
  },
  {
    id: 'earth-science',
    group: '自然',
    noteSlug: 'earth_science_note',
    subject: '地科',
    exam: '學測',
    toolSlug: 'moon-phases-sun-earth-moon',
    toolTask: '先猜上弦月的位置，再把月亮拖到太陽和地球中間，看那時的月相是什麼。',
    source: '114 年學測自然科第 12 題',
    stem: '當月球運行到地球與太陽之間且恰好排列成一直線，才會發生日食現象。有關日食，下列敘述何者正確？',
    options: [
      { key: 'A', text: '每個月會發生一次日食', why: '月球軌道和黃道面大約夾 5°，多數新月時三者沒有排成一直線。' },
      { key: 'B', text: '發生日食當天，月相為滿月', why: '月球在地球和太陽中間時是新月。滿月時可能發生的是月食。' },
      { key: 'C', text: '地表任一處在 12 年當中至少發生一次日全食', why: '日全食只在很窄的帶狀區域看得到，同一地點平均要數百年才遇到一次。' },
      { key: 'D', text: '地表任一處發生日偏食的機會，大於發生日全食', why: '半影掃過的範圍比本影大很多，所以看到日偏食的機會比較大。' },
      { key: 'E', text: '發生日全食的時候，月面會呈現暗紅色', why: '暗紅色月面是月全食。日全食時看到的是黑色月面和日冕。' },
    ],
    answer: 'D',
    rate: '全體考生 55% 答對，選 E 的有 20%。',
    read: '題幹已經說月球在地球和太陽中間，先寫下「新月」兩個字。',
    section: '1-8 日、地、月與月相、日月食',
    pages: '第 11～12 頁',
    image: { src: '/note-demo/earth_science_note.webp', width: 1082, height: 1037, alt: '學測地科精華筆記 1-8 節：日食與月食比較表、成因與多選陷阱' },
    find: '看「日食與月食」比較表，再看「日偏食與日全食」那一段。',
    back: '「半影區範圍很廣，本影區很小」對到 D。',
  },
  {
    id: 'cap-physchem',
    group: '會考',
    noteSlug: 'huikao_physchem_note',
    subject: '理化',
    exam: '會考',
    toolSlug: 'le-chatelier-principle-no2-n2o4-equilibrium',
    toolTask: '同一組氣體。選「加熱」再按播放，只要看最後兩條線有沒有變平。這支圖解也給高中生用，移動方向的說明可以先跳過。',
    source: '113 年會考自然科第 11 題',
    stem: '將裝有紅棕色二氧化氮（NO₂）氣體的密閉玻璃瓶放入冰水中，二氧化氮會互相結合產生無色的四氧化二氮（N₂O₄）氣體，瓶內的顏色會逐漸變淡，反應式為 2 NO₂ ⇌ N₂O₄。當溫度下降至某溫度，且保持恆定，一段時間後玻璃瓶內的顏色便不再改變。關於顏色不再改變時反應速率的說明，下列何者正確？',
    options: [
      { key: 'A', text: '正反應速率等於逆反應速率，且速率為 0', why: '兩邊速率相等是對的，但反應沒有停下來，速率大於 0。' },
      { key: 'B', text: '正反應速率等於逆反應速率，且速率不為 0', why: '兩個方向一樣快，生成多少就用掉多少，所以顏色固定，反應仍在進行。' },
      { key: 'C', text: '正反應速率不等於逆反應速率，且兩速率均不為 0', why: '兩邊速率不同，NO₂ 會繼續變多或變少，顏色就會繼續改變。' },
      { key: 'D', text: '正反應速率不等於逆反應速率，且其中一速率為 0', why: '只剩一個方向在進行，顏色也會繼續改變。' },
    ],
    answer: 'B',
    rate: '全體考生 63% 答對。',
    read: '圈出「顏色便不再改變」。它在告訴你反應已經達到平衡。',
    section: '5-4 可逆反應與動態平衡',
    pages: '第 31 頁',
    image: { src: '/note-demo/huikao_physchem_note.webp', width: 1082, height: 852, alt: '會考理化精華筆記 5-4 節：可逆反應與動態平衡的一眼速記、重點與選項陷阱' },
    find: '看黃底的「一眼速記」，再看最下面的選項陷阱。',
    back: '「平衡時兩方向速率相等，兩個方向仍持續進行」對到 B。',
  },
  {
    id: 'cap-biology',
    group: '會考',
    noteSlug: 'huikao_biology_note',
    subject: '生物',
    exam: '會考',
    toolSlug: 'mark-recapture-population-size-estimate',
    toolTask: '拉「換一次調查」，看同一個族群每次估出來的數字為什麼不一樣。',
    source: '115 年會考自然科第 21 題',
    stem: '某魚池中原僅有黑色鯉魚，小瑛將 50 隻紅色鯉魚放入此魚池。一段時間後，再由此魚池隨機捕捉 50 隻鯉魚，發現其中 5 隻為紅色鯉魚。若從放入鯉魚到捕捉前，沒有鯉魚遷入、遷出、出生、死亡，且根據捉放法計算出來的黑色鯉魚數量為 X，則下列敘述何者正確？',
    options: [
      { key: 'A', text: 'X 為 500 隻，此數值為黑色鯉魚的實際數量', why: '500 是紅色加黑色的總數，還沒扣掉放進去的 50 隻紅色。而且捉放法算出來的是估計值。' },
      { key: 'B', text: 'X 為 500 隻，此數值為黑色鯉魚的可能數量', why: '知道是估計值，這點對了。但 500 是紅色加黑色的總數，要再扣掉 50 隻紅色。' },
      { key: 'C', text: 'X 為 450 隻，此數值為黑色鯉魚的實際數量', why: '450 算對了。但只抓了 50 隻來推算，得到的是估計值，不能當成實際數量。' },
      { key: 'D', text: 'X 為 450 隻，此數值為黑色鯉魚的可能數量', why: '紅色占 5／50，也就是 1／10，所以總數約 50 ÷ 1／10 = 500 隻。扣掉紅色 50 隻，黑色約 450 隻，是估計值。' },
    ],
    answer: 'D',
    rate: '全體考生 55% 答對。',
    read: '圈出兩件事：紅色鯉魚是後來才放進去的；題目只問黑色鯉魚。',
    section: '8-3 族群消長與抽樣估計',
    pages: '第 41 頁',
    image: { src: '/note-demo/huikao_biology_note.webp', width: 1082, height: 617, alt: '會考生物精華筆記 8-3 節：樣本比例推回總體的步驟與檢查表' },
    find: '看「樣本比例推回總體」第二段，再看檢查表的最後一列。',
    back: '「另外放入的要扣掉」得到 450，「結果是估計」得到「可能數量」，選 D。',
  },
  /* 更多科目 */
  {
    id: "civics",
    noteSlug: "civics_note",
    subject: "公民與社會",
    exam: "學測",
    group: "社會",
    source: "114 年學測社會科第 6 題",
    stem: "某國外藝文團體收取高價酬勞（甲）來臺演出，不僅帶動國內購票風潮，更吸引國外粉絲來臺追星與觀光（乙），黃牛票也因此大賣（丙），連該團體帶來給觀眾的紀念品，也發送一空（丁）。上述四項事件何者最可能直接增加當年度臺灣的GDP？",
    options: [
      {
        key: "A",
        text: "甲",
        why: "酬勞付給國外來的團體，這是臺灣向外國買服務，屬於進口。計算 GDP 時進口要扣掉。"
      },
      {
        key: "B",
        text: "乙",
        why: "國外粉絲來臺灣吃住、觀光，買的是臺灣業者新提供的服務，屬於服務出口，會直接增加 GDP。"
      },
      {
        key: "C",
        text: "丙",
        why: "黃牛票是同一張票轉手，演出服務沒有因此多出一份，不能把票價重複算進去。"
      },
      {
        key: "D",
        text: "丁",
        why: "紀念品是團體從國外帶來發送的，不是臺灣當年新生產的東西。"
      }
    ],
    answer: "B",
    read: "題目問「直接增加當年度臺灣的 GDP」。每一項都問兩件事：是不是新的生產？是不是在臺灣生產的？",
    section: "6-1 GDP、所得與統計界線",
    pages: "第 49 頁",
    find: "看最下面那段「外國旅客購買境內業者新提供的服務」，標著 114-6 的就是這題。",
    back: "外國旅客消費是服務出口，對到乙；境外表演者的酬勞是進口，票券轉手不能重複算，甲和丙就排除了。",
    image: {
      src: "/note-demo/civics_note.webp",
      width: 1082,
      height: 733,
      alt: "學測公民與社會精華筆記 6-1 節：GDP 判讀界線表與說明"
    }
  },
  {
    id: "history",
    noteSlug: "history_note",
    subject: "歷史",
    exam: "學測",
    group: "社會",
    source: "114 年學測社會科第 9 題",
    stem: "中國古代國家從封建制轉化為郡縣制的過程中，統治者控制和掌握人民的方式也出現變革，並形成新的社會型態，此變化最重要的意義是：",
    options: [
      {
        key: "A",
        text: "編製戶籍成為統治者動員人力的主要依據",
        why: "封建制下，人民由各級貴族管理。改行郡縣制後，國家用戶籍直接登記人民，徵稅和徵兵都靠它。"
      },
      {
        key: "B",
        text: "頒布法律成為統治者建構權威的主要途徑",
        why: "法律和治理有關，但題目問的是「怎麼掌握人民」，關鍵在直接登記人口。"
      },
      {
        key: "C",
        text: "徵收賦役是消弭社會貧富不均的主要作法",
        why: "徵收賦役是為了取得財源和人力，目的不在消除貧富差距。"
      },
      {
        key: "D",
        text: "計口授田是提高社會勞動生產的主要措施",
        why: "題目問的是掌握人民的方式，授田談的是土地分配，沒有回答到題目。"
      }
    ],
    answer: "A",
    read: "圈出「封建制轉化為郡縣制」和「控制和掌握人民的方式」。答案要說明國家透過什麼管到人。",
    section: "3-1 選官、戶籍與政治權威",
    pages: "第 22 頁",
    find: "看表格「郡縣編戶」那一列，再看下面標著 114-9 的那段。",
    back: "「國家直接掌握戶口，便於徵集人力」就是 A。筆記也提醒，只談法律條文沒有回應到題目，所以 B 不選。",
    image: {
      src: "/note-demo/history_note.webp",
      width: 1082,
      height: 851,
      alt: "學測歷史精華筆記 3-1 節：察舉、科舉、郡縣編戶、儒戶的比較表"
    }
  },
  {
    id: "geography",
    noteSlug: "geography_note",
    subject: "地理",
    exam: "學測",
    group: "社會",
    source: "114 年學測社會科第 21 題",
    stem: "某人想在交通幹道附近尋找開設飲料店的理想店址，他先利用地理資訊系統以交通幹道兩側200公尺內的待租店面為條件進行分析並選取。下列哪項進一步的查詢，最可能使用與上述相同的GIS分析功能？",
    options: [
      {
        key: "A",
        text: "店面所在鄉鎮市的消費人口數",
        why: "人口數是行政區已有的屬性，直接查詢就好，不用畫出距離範圍。"
      },
      {
        key: "B",
        text: "店址所在的土地使用分區類別",
        why: "這是查那個位置屬於哪一種分區，和「幾公尺以內」無關。"
      },
      {
        key: "C",
        text: "店家至周圍公園最短距離路線",
        why: "找最短路線要沿著道路算，用的是路徑分析。"
      },
      {
        key: "D",
        text: "周圍特定距離內的飲料店數量",
        why: "「特定距離內」就是先畫出一圈範圍，再看裡面有什麼，和題目的「兩側 200 公尺內」一樣是環域分析。"
      }
    ],
    answer: "D",
    read: "圈出「兩側200公尺內」。這是用距離畫出一個範圍，再找選項裡誰也在畫範圍。",
    section: "1-3 地理研究、GIS與遙測",
    pages: "第 8 頁",
    find: "看流程圖「指定周圍距離 → 建立環域」，再看表格第一列和第二列的差別。",
    back: "「周圍一定距離」用環域，對到 D；「沿街道如何抵達」用路徑分析，就是 C 的陷阱。",
    image: {
      src: "/note-demo/geography_note.webp",
      width: 1082,
      height: 1114,
      alt: "學測地理精華筆記 1-3 節：環域分析流程圖與 GIS 工具比較表"
    }
  },
  {
    id: "chinese-knowledge",
    noteSlug: "chinese_knowledge_note",
    subject: "國文",
    exam: "學測",
    group: "國文",
    label: "國學常識與文學史",
    noteName: "學測國文重點筆記",
    source: "115 年學測國綜第 28 題",
    stem: "文學除了以視覺接收，也會以聽覺感受。關於文學的聲音表現，敘述適當的是：",
    options: [
      {
        key: "A",
        text: "元代雜劇中註明曲牌的文字可合樂而歌，穿插其間的口白不用押韻",
        why: "曲是用唱的，口白（賓白）是用說的，說的部分不用押韻。"
      },
      {
        key: "B",
        text: "詞在宋代可合樂而歌，僅注重押韻；後世轉以誦讀為主，才講求平仄",
        why: "錯在「僅注重押韻」。宋人依詞牌填詞，字數、平仄、押韻都要照規定，當時就講求平仄。"
      },
      {
        key: "C",
        text: "四言詩音節多為「二/二」，如「蒹葭/蒼蒼，白露/為霜」；五言詩音節多為「二/三」，如「飄飄/何所似，天地/一沙鷗」",
        why: "照著例句念一次就能確認：四言讀成二二，五言讀成二三。"
      },
      {
        key: "D",
        text: "駢文雖以誦讀為主，但注重平仄相諧，如張李德和〈畫菊自序〉「人為萬物之靈，志有萬端之異」，前後句的二、四、六字平仄相對",
        why: "前句「為、物、靈」是平、仄、平，後句「有、端、異」是仄、平、仄，剛好相對。"
      },
      {
        key: "E",
        text: "新月派的新詩講求韻律，有時會押「行內韻」─即一句內有兩個同韻字，如徐志摩〈再別康橋〉「是夕陽中的新娘」、「夏蟲也為我沉默」",
        why: "「陽」和「娘」、「我」和「默」，各自在同一句裡押韻。"
      }
    ],
    answer: "ACDE",
    read: "五個選項講五種文體。先找你能確定的，再把「僅」「才」這種說得很滿的字圈起來。",
    section: "韻文總論、元雜劇的體制、駢文與散文",
    pages: "第 44、65、70 頁",
    find: "看三個地方：八大韻文表的「詞」、元雜劇體制第 4 點、駢文特色第 4 項。",
    back: "「曲（唱）、賓白（說）」對到 A，「依詞牌填」可以判斷 B 有問題，「講平仄」對到 D。C 和 E 照題目給的例句念一次就能判斷。",
    image: {
      src: "/note-demo/chinese_knowledge_note.webp",
      width: 1082,
      height: 1706,
      alt: "學測國文重點筆記：八大韻文時代對應表、元雜劇的體制、駢文與散文對照表"
    }
  },
  {
    id: "chinese-writing",
    noteSlug: "chinese_note",
    subject: "國文作文",
    exam: "學測",
    group: "國文",
    source: "115 年學測國寫第二題（情意題）",
    essay: true,
    stem: "題目：隔在我們之間的種種\n要寫出你和他人之間為什麼有隔閡，試著換位思考，並寫下你的回應。",
    stemNote: "這是題目要求的重點整理，完整題目請看大考中心公布的試題。",
    options: [],
    answer: "",
    ask: "先想兩分鐘：你想寫誰？隔在你們之間的是什麼？",
    read: "題目是抽象的「隔」，先換成一個具體的人、一個具體的場景。例如高三之後和爸爸只剩「考得怎樣」「還好」。",
    section: "溝通與隔閡句庫、範文「隔在我們之間的種種」",
    find: "看「溝通與隔閡」句庫，再看範文首段怎麼把同一組句子放進去。",
    back: "「牆與窗」放開頭，中間寫自己的事，「最遠的距離」留到第三段。換成你自己的經驗，就是一篇的骨架。",
    image: {
      src: "/note-demo/chinese_note.webp",
      width: 1082,
      height: 742,
      alt: "學測國文作文精華筆記：溝通與隔閡句庫、範文首段與句庫應用說明"
    }
  },
  {
    id: "english-writing",
    noteSlug: "english_note",
    subject: "英文作文",
    exam: "學測",
    group: "英文",
    source: "115 年學測英文科英文作文",
    essay: true,
    stem: "近年來養寵物的風氣在臺灣日漸普遍，而寵物在人們生活中的角色也與過去不同。請以此為主題，並參照下列圖片，寫一篇英文作文，文分兩段。第一段描述這些圖片中所呈現的現象；第二段則根據你自身的經驗或觀察，說明此現象的原因以及可能的影響。",
    stemNote: "原題附有圖片，請看大考中心公布的試題。文長至少 120 個單詞。",
    options: [],
    answer: "",
    ask: "先想兩分鐘：第一段的第一句你會怎麼寫？第二段要寫哪兩個原因？",
    read: "題目要三樣東西：圖中的現象、原因、可能的影響。少寫一樣就沒有完成任務。",
    section: "社會現象描述句型、範文「寵物成為家人」",
    find: "看「(B) 社會現象描述」，句型照著現象、原因、影響的順序排。",
    back: "第一段用 In recent years 開頭，再逐張寫圖；第二段用 This phenomenon can be attributed to several factors 接原因，用 As a result 接影響。",
    image: {
      src: "/note-demo/english_note.webp",
      width: 1082,
      height: 1025,
      alt: "學測英文作文精華筆記：社會現象描述句型與 115 年寵物題範文第一段"
    }
  },
  {
    id: "english-synonym",
    noteSlug: "englishword_note",
    subject: "英文替換詞",
    exam: "學測",
    group: "英文",
    noteName: "學測英文高頻替換詞筆記",
    source: "111 年學測英文科第 8 題",
    stem: "The original budget for my round-island trip was NT$5,000, but the ______ cost is likely to be 50 percent higher.",
    options: [
      {
        key: "A",
        text: "moderate",
        why: "適度的、中等的。後面說高出 50%，和「適度」合不起來。"
      },
      {
        key: "B",
        text: "absolute",
        why: "絕對的。absolute cost 沒有回應前面的「原本預算」。"
      },
      {
        key: "C",
        text: "promising",
        why: "有希望的、前景好的，通常形容人或計畫，不形容花費。"
      },
      {
        key: "D",
        text: "eventual",
        why: "最終的。前面是原本的預算，後面是最後的花費，意思剛好相對。"
      }
    ],
    answer: "D",
    read: "圈出 original 和 but。前面是「原本」，後面要找意思相對的「最後」。",
    section: "最後、終於 finally",
    pages: "第 13 頁",
    find: "看「可直接互換」那一行，裡面有 eventually。",
    back: "eventually 是「最後」，去掉 -ly 就是形容詞 eventual「最終的」。記一組替換詞，換了詞性也認得出來。",
    image: {
      src: "/note-demo/englishword_note.webp",
      width: 1082,
      height: 704,
      alt: "學測英文高頻替換詞筆記：finally 的替換詞、語感差異、常見誤用與例句"
    }
  },
  {
    id: "english-vocab-337",
    noteSlug: "vocab337_note",
    subject: "英文單字",
    exam: "學測",
    group: "英文",
    label: "英文常考單字 337",
    noteName: "近五年學測最常出現單字筆記",
    source: "115 年學測英文科第 5 題",
    stem: "It has been confirmed that a balanced ______ of fruit and vegetables is a key element to good health.",
    options: [
      {
        key: "A",
        text: "dimension",
        why: "尺寸、面向，不能接「蔬菜水果」。"
      },
      {
        key: "B",
        text: "integration",
        why: "整合，用在把不同的東西合在一起，不是吃東西。"
      },
      {
        key: "C",
        text: "provision",
        why: "供應、提供。光有人供應還不夠，要吃進去才對健康有幫助。"
      },
      {
        key: "D",
        text: "consumption",
        why: "消耗、消費，也可以指「攝取、食用」。均衡攝取蔬果是健康的關鍵。"
      }
    ],
    answer: "D",
    read: "空格後面是 of fruit and vegetables，結果是 good health。要找一個表示「吃進去」的名詞。",
    section: "Part 3 單字表",
    pages: "第 21 頁",
    find: "看最後一列 consumption，注意「考點／搭配詞」那一欄的 consume。",
    back: "筆記寫的是 energy consumption 能源消耗。同一個字後面換成食物，就是「攝取」。",
    image: {
      src: "/note-demo/vocab337_note.webp",
      width: 1082,
      height: 674,
      alt: "近五年學測最常出現單字筆記：Part 3 單字表，最後一列是 consumption"
    }
  },
  {
    id: "english-vocab",
    noteSlug: "englishword_note2",
    subject: "英文單字",
    exam: "學測",
    group: "英文",
    label: "英文高頻單字",
    noteName: "學測英文高頻單字筆記",
    source: "115 年學測英文科第 3 題",
    stem: "The teaching ______ at the famous high school soon attracted more than a dozen well-qualified applicants.",
    options: [
      {
        key: "A",
        text: "career",
        why: "職涯，指一個人長期的工作生涯。學校開出來讓人應徵的不是 career。"
      },
      {
        key: "B",
        text: "vacancy",
        why: "職缺、空缺。有職缺才會吸引應徵者。"
      },
      {
        key: "C",
        text: "expectation",
        why: "期望，不會吸引人來應徵。"
      },
      {
        key: "D",
        text: "inspiration",
        why: "靈感、啟發，和後面的應徵者接不起來。"
      }
    ],
    answer: "B",
    read: "圈出 applicants（應徵者）。什麼東西會吸引應徵者？",
    section: "第 2 章單字表",
    pages: "第 7 頁",
    find: "看 vacancy 那一列，搭配詞是 job vacancies。",
    back: "job vacancies 是「職缺」，teaching vacancy 就是「教師職缺」。同一頁的 resume、resignation、unemployment 也都和工作有關，可以一起記。",
    image: {
      src: "/note-demo/englishword_note2.webp",
      width: 1082,
      height: 797,
      alt: "學測英文高頻單字筆記第 7 頁單字表，包含 vacancy、resume、resignation 等工作相關單字"
    }
  },
  {
    id: "math-a",
    noteSlug: "gsat_matha_5yr",
    subject: "數學A",
    exam: "學測",
    group: "數學",
    noteName: "學測數A五年真題拆解",
    source: "113 年學測數學A第 6 題",
    spoiler: true,
    stem: "在同一平面上，相距7公里的 A,B 兩砲台，A 在 B 的正東方。某次演習時，A 向西偏北 θ 方向發射砲彈，B 則向東偏北 θ 方向發射砲彈，其中 θ 為銳角，觀測回報兩砲彈皆命中9公里外的同一目標 P。接著 A 改向西偏北 θ/2 方向發射砲彈，彈著點為9公里外的點 Q。試問砲台 B 與彈著點 Q 的距離 BQ 為何？",
    options: [
      {
        key: "1",
        text: "4 公里",
        why: "算出來 BQ² = 25，4 的平方是 16，不合。"
      },
      {
        key: "2",
        text: "4.5 公里",
        why: "4.5 的平方是 20.25，不合。"
      },
      {
        key: "3",
        text: "5 公里",
        why: "BQ² = 7² + 9² − 2·7·9·(5/6) = 130 − 105 = 25，所以 BQ = 5。"
      },
      {
        key: "4",
        text: "5.5 公里",
        why: "5.5 的平方是 30.25，不合。"
      },
      {
        key: "5",
        text: "6 公里",
        why: "6 的平方是 36，不合。"
      }
    ],
    answer: "3",
    rate: "大考中心公布的答對率是 44%。",
    read: "先畫圖：B 在左、A 在右，兩邊都是 9 公里，所以是等腰三角形。再圈出第二次的角度只剩一半。",
    section: "113 年第 6 題詳解",
    find: "先看「解題路線」的三站，知道要走哪幾步，再看每一站怎麼算。",
    back: "等腰三角形求出 cos θ = 7/18，半角公式得到 cos(θ/2) = 5/6，餘弦定理算出 BQ = 5。書裡還有第二種坐標解法。",
    image: {
      src: "/note-demo/gsat_matha_5yr.webp",
      width: 1082,
      height: 1233,
      alt: "學測數A五年真題拆解：113 年第 6 題的解題路線與三站詳解"
    }
  },
  {
    id: "math-b",
    noteSlug: "gsat_mathb_5yr",
    subject: "數學B",
    exam: "學測",
    group: "數學",
    noteName: "學測數B五年真題拆解",
    source: "113 年學測數學B第 1 題",
    spoiler: true,
    stem: "某遊戲共有210位玩家，每位玩家均持有寶石，其中持有1顆的有1位，持有2顆的有2位，依此類推，持有20顆寶石的有20位。試問這些玩家每人持有寶石數量的第90百分位數為下列哪一個選項？",
    options: [
      {
        key: "1",
        text: "16",
        why: "16 顆這一群排在第 121～136 位，還沒到第 189 位。"
      },
      {
        key: "2",
        text: "17",
        why: "17 顆這一群排在第 137～153 位，位置太前面。"
      },
      {
        key: "3",
        text: "18",
        why: "用 20 × 0.9 = 18 就會選到這裡。但每個寶石數的人數不同，要照 210 個人的排隊位置算。"
      },
      {
        key: "4",
        text: "19",
        why: "210 × 0.9 = 189，要看第 189 和第 190 位。19 顆這一群排在第 172～190 位，兩個都是 19。"
      },
      {
        key: "5",
        text: "20",
        why: "20 顆這一群從第 191 位才開始。"
      }
    ],
    answer: "4",
    rate: "大考中心公布的答對率是 58%，低分組有 38% 選了 18。",
    read: "先想像 210 個人依寶石數由少到多排隊。百分位數問的是「排在那個位置的人有幾顆」。",
    section: "113 年第 1 題詳解",
    find: "看第 1 站怎麼累加人數，第 2 站怎麼找位置。",
    back: "至多 18 顆的有 171 人，至多 19 顆的有 190 人，所以第 189、190 位都是 19。",
    image: {
      src: "/note-demo/gsat_mathb_5yr.webp",
      width: 1082,
      height: 982,
      alt: "學測數B五年真題拆解：113 年第 1 題的三站詳解與每個選項說明"
    }
  },
  {
    id: "math-strategy",
    noteSlug: "math_strategy_note",
    subject: "數學作答策略",
    exam: "學測",
    group: "數學",
    noteName: "學測數學考場作答策略手冊",
    source: "113 年學測數學A第 8 題",
    stem: "對任一正整數 n ≥ 2，令 Tₙ 表示邊長為 n, n+1, n+2 的三角形。試選出正確的選項。（註：若三角形的三邊長分別為 a, b, c，令 s = (a+b+c)/2，則三角形面積為 √(s(s−a)(s−b)(s−c))）",
    options: [
      {
        key: "1",
        text: "Tₙ 皆為銳角三角形",
        why: "T₂ 的邊長是 2、3、4，2² + 3² = 13 小於 4² = 16，是鈍角三角形。舉一個反例就能刪掉。"
      },
      {
        key: "2",
        text: "T₂, T₃, T₄, …, T₁₀ 的周長形成等差數列",
        why: "周長是 3n + 3，n 每加 1 就多 3，是等差。這個可以確定。"
      },
      {
        key: "3",
        text: "Tₙ 的面積隨 n 增大而增大",
        why: "三邊都變長，代進題目給的公式，面積跟著變大。這個也可以確定。"
      },
      {
        key: "4",
        text: "T₅ 的三高依序形成等差數列",
        why: "最容易猶豫的一個。邊長 5、6、7 是等差，但高和底成反比，1/5、1/6、1/7 不是等差。"
      },
      {
        key: "5",
        text: "T₃ 的最大角大於 T₂ 的最大角",
        why: "T₃ 是 3、4、5，最大角 90°；T₂ 的最大角是鈍角，所以相反。"
      }
    ],
    answer: "23",
    rate: "大考中心公布的平均得分率是 66%，五個選項全對的考生有 43%。",
    read: "多選題每個選項分開判斷。先標出你有九成把握的，再處理猶豫的。",
    section: "多選題決策流程圖",
    pages: "第 7 頁",
    find: "假設你確定 (2) 和 (3)，在猶豫 (4)。看「2 個」那一欄，再看「把握 < 50%」。",
    back: "只畫 (2)(3)，拿 5 分；多畫 (4) 就錯一個選項，剩 3 分。流程圖最後一行也提醒，第 7、8 題畫到 3 個以上要回頭檢查。",
    image: {
      src: "/note-demo/math_strategy_note.webp",
      width: 1082,
      height: 851,
      alt: "學測數學考場作答策略手冊：多選題決策流程圖"
    }
  },
  {
    id: "physics-5yr",
    noteSlug: "gsat_physics_5yr",
    subject: "物理",
    exam: "學測",
    group: "自然",
    label: "物理真題拆解",
    noteName: "學測物理五年真題拆解",
    source: "115 年學測自然科第 1 題",
    spoiler: true,
    stem: "陽光從太陽發射傳遞至地球大約需時500秒，又已知月球與地球的平均距離約為0.0025天文單位，試問登陸月球的太空船將資訊透過無線電訊號傳達地球大約需時多少秒？",
    options: [
      {
        key: "A",
        text: "0.001",
        why: "比算出來的 1.25 秒小了約一千倍。"
      },
      {
        key: "B",
        text: "0.1",
        why: "比算出來的 1.25 秒小了約十倍。"
      },
      {
        key: "C",
        text: "1",
        why: "500 × 0.0025 = 1.25 秒，最接近 1 秒。"
      },
      {
        key: "D",
        text: "10",
        why: "約是 1.25 秒的八倍。"
      },
      {
        key: "E",
        text: "100",
        why: "約是 1.25 秒的八十倍。"
      }
    ],
    answer: "C",
    rate: "大考中心公布的答對率是 66%。",
    read: "圈出「陽光」和「無線電」。兩個都是電磁波，速度一樣，所以時間只看距離。",
    section: "115 年第 1 題詳解",
    find: "看第 1 站為什麼兩種訊號可以用同一個速度。",
    back: "太陽到地球是 1 天文單位，要 500 秒。月球只有 0.0025 倍遠，時間也是 0.0025 倍，不用換算成公尺。",
    image: {
      src: "/note-demo/gsat_physics_5yr.webp",
      width: 1082,
      height: 1062,
      alt: "學測物理五年真題拆解：115 年第 1 題的兩站詳解與每個選項的選答率"
    }
  },
  {
    id: "chemistry-5yr",
    noteSlug: "gsat_chemistry_5yr",
    subject: "化學",
    exam: "學測",
    group: "自然",
    label: "化學真題拆解",
    noteName: "學測化學五年真題拆解",
    source: "113 年學測自然科第 10 題",
    spoiler: true,
    stem: "五種化合物的分子式分別是甲（C₁₉H₁₉N₇O₆）、乙（C₂₀H₃₀O）、丙（C₂₈H₄₄O）、丁（C₆H₈O₆）與戊（C₂₉H₅₀O₂）。某化合物經完全燃燒後，所得二氧化碳與水重量比為11：3，則此化合物為下列哪一種？（原子量C＝12.0、H＝1.00、O＝16.0）",
    options: [
      {
        key: "A",
        text: "甲",
        why: "碳氫比是 19：19，也就是 1：1，不是 3：4。"
      },
      {
        key: "B",
        text: "乙",
        why: "碳氫比是 20：30，也就是 2：3，不是 3：4。"
      },
      {
        key: "C",
        text: "丙",
        why: "碳氫比是 28：44，也就是 7：11，不是 3：4。"
      },
      {
        key: "D",
        text: "丁",
        why: "碳氫比是 6：8，也就是 3：4，符合。"
      },
      {
        key: "E",
        text: "戊",
        why: "碳氫比是 29：50，不是 3：4。"
      }
    ],
    answer: "D",
    rate: "大考中心公布的答對率是 59%。",
    read: "11：3 是重量比，要先換成莫耳比。再記得一個水分子有兩個氫。",
    section: "113 年第 10 題詳解",
    find: "看第 1 站把重量換成莫耳，第 2 站把氫乘以 2。",
    back: "11/44：3/18 = 3：2，氫要乘 2，所以碳氫比是 3：4，只有丁符合。書裡還有從選項往回驗算的解法。",
    image: {
      src: "/note-demo/gsat_chemistry_5yr.webp",
      width: 1082,
      height: 1048,
      alt: "學測化學五年真題拆解：113 年第 10 題的兩站詳解與另一種解法"
    }
  },
  {
    id: "cap-writing",
    noteSlug: "huikao_composition_note",
    subject: "國文作文",
    exam: "會考",
    group: "會考",
    source: "115 年會考寫作測驗",
    essay: true,
    stem: "在日常生活中，有些事物只要加入巧思、翻新樣式、結合新元素……就可以呈現不同的面貌、開展出其他的用途。你想賦予什麼事物新面貌？又會怎麼做？請結合你的經驗或見聞，寫下對此的感受、想法。",
    stemNote: "原題另附三則圖文案例，請看心測中心公布的試題。不必訂題。",
    options: [],
    answer: "",
    ask: "先想兩分鐘：你想改造什麼東西？你會怎麼動手？",
    read: "把題目裡的問句畫底線：想賦予什麼事物新面貌？又會怎麼做？兩個都要回答，還要寫感受和想法。",
    section: "審題三步驟示範",
    pages: "第 3 頁",
    find: "看筆記用同一題示範的三步：找任務句、判斷類型、選素材與句庫。",
    back: "選一件你真的碰過的舊東西，寫清楚做什麼、為什麼、怎麼做，最後補上感受。",
    image: {
      src: "/note-demo/huikao_composition_note.webp",
      width: 1082,
      height: 512,
      alt: "會考國文作文精華筆記：以 115 年賦予事物新面貌為例的審題三步驟"
    }
  },
  /* 結束 */
];

export const demoNoteName = (d: NoteDemo) => d.noteName ?? `${d.exam}${d.subject}精華筆記`;

export function demoForNote(slug: string) {
  return NOTE_DEMOS.find((d) => d.noteSlug === slug) ?? null;
}

export function getDemo(id: string) {
  return NOTE_DEMOS.find((d) => d.id === id) ?? null;
}
