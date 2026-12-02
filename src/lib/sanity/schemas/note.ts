import { defineField, defineType } from 'sanity';

export const noteSchema = defineType({
  name: 'note',
  title: '筆記商品',
  type: 'document',
  fields: [
    defineField({ name: 'title',       title: '商品名稱',     type: 'string',  validation: (Rule) => Rule.required() }),
    defineField({ name: 'slug',        title: 'URL 代稱',     type: 'slug',    options: { source: 'title' }, validation: (Rule) => Rule.required() }),
    defineField({ name: 'cover',       title: '封面圖片',     type: 'image',   options: { hotspot: true } }),
    defineField({ name: 'subject',     title: '科目',         type: 'string' }),
    defineField({ name: 'tagline',     title: '一句話賣點（商品卡顯示）', type: 'string' }),
    defineField({
      name: 'category',
      title: '商城分類',
      type: 'string',
      options: { list: ['作文', '英文詞彙', '國文', '數學', '自然', '國中會考'] },
    }),
    defineField({ name: 'sortOrder',   title: '排序（數字小的排前面）', type: 'number' }),
    defineField({ name: 'trialKeyword', title: '免費試讀的 LINE 關鍵字', type: 'string', description: '只能填 LINE 關鍵字總表上已存在的詞，例如 英作、國寫、單字' }),
    defineField({ name: 'level',       title: '難度／學級',   type: 'string' }),
    defineField({ name: 'author',      title: '作者',         type: 'string' }),
    defineField({ name: 'pages',       title: '頁數',         type: 'number' }),
    defineField({ name: 'price',       title: '售價（NT$）',  type: 'number' }),
    defineField({ name: 'description',     title: '商品說明（舊版，保留備用）', type: 'text' }),
    defineField({ name: 'targetAudience', title: '適合誰', type: 'text', description: '描述適合的讀者對象，可換行分段' }),
    defineField({ name: 'features',       title: '筆記特色', type: 'text', description: '條列或說明本筆記的亮點與優勢，可換行分段' }),
    defineField({ name: 'aboutAuthor',    title: '關於作者', type: 'text', description: '作者學歷、教學經歷、成就等，可換行分段' }),
    defineField({
      name: 'contents',
      title: '內容目錄',
      type: 'array',
      of: [{ type: 'string' }],
      description: '每行一個章節，例如：力學：牛頓定律、動量守恆',
    }),
    defineField({
      name: 'includes',
      title: '購買包含',
      type: 'array',
      of: [{ type: 'string' }],
      description: '每行一項，例如：PDF 筆記全文（68 頁）',
    }),
    defineField({
      name: 'tags',
      title: '標籤',
      type: 'array',
      of: [{ type: 'string' }],
    }),
    defineField({ name: 'purchaseUrl',  title: '購買連結（綠界等）', type: 'url' }),
    defineField({ name: 'paperUrl',     title: '紙本版購買連結（賣貨便等，選填）', type: 'url', description: '填了才會在商品頁顯示「購買紙本版」按鈕' }),
    defineField({ name: 'paperPrice',   title: '紙本版售價（NT$）', type: 'number' }),
    defineField({ name: 'paperNote',    title: '紙本版說明（一句話）', type: 'string', description: '例如：7-11 取貨付款，運費 38 元由買家付' }),
    defineField({
      name: 'previewImages',
      title: '筆記預覽圖片（最多 10 張）',
      type: 'array',
      of: [{ type: 'image', options: { hotspot: true } }],
      validation: (Rule) => Rule.max(10),
    }),
    defineField({ name: 'isAvailable', title: '上架中',       type: 'boolean', initialValue: true }),
  ],
  preview: {
    select: { title: 'title', subtitle: 'price', media: 'cover' },
    prepare({ title, subtitle, media }) {
      return { title, subtitle: subtitle ? `NT$ ${subtitle}` : '未定價', media };
    },
  },
});
