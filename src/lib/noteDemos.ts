/**
 * 「一題怎麼用這本筆記解」：每本挑一題文字題真題，選完看每個選項的理由，再對到筆記那一節。
 * 題目與答案出自大考中心、心測中心公布的試題；答對率也是官方統計。
 * image 是正式版筆記的實際內頁（public/note-demo/），改版後要重新擷取。
 */
export type DemoOption = { key: string; text: string; why: string };

export type NoteDemo = {
  /** /try/[id] 的網址 */
  id: string;
  /** 對應 Sanity note 的 slug */
  noteSlug: string;
  subject: string;
  exam: '學測' | '會考';
  toolSlug: string;
  toolTask: string;
  source: string;
  stem: string;
  options: DemoOption[];
  answer: string;
  rate: string;
  /** 讀題：先圈出哪個條件 */
  read: string;
  section: string;
  pages: string;
  image: { src: string; width: number; height: number; alt: string };
  /** 找筆記：看那一節的哪裡 */
  find: string;
  /** 回題目：用筆記那句話說出理由 */
  back: string;
};

export const NOTE_DEMOS: NoteDemo[] = [
  {
    id: 'biology',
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
];

export function demoForNote(slug: string) {
  return NOTE_DEMOS.find((d) => d.noteSlug === slug) ?? null;
}

export function getDemo(id: string) {
  return NOTE_DEMOS.find((d) => d.id === id) ?? null;
}
