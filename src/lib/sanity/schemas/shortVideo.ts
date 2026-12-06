import { defineField, defineType } from 'sanity';

/** 升學資源頁的「短影片」分類：挑 IG／YouTube 流量好的短影片放上官網 */
export const shortVideoSchema = defineType({
  name: 'shortVideo',
  title: '短影片',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: '標題（顯示在卡片下方）', type: 'string', validation: (Rule) => Rule.required() }),
    defineField({
      name: 'platform',
      title: '平台',
      type: 'string',
      options: { list: [{ title: 'Instagram', value: 'instagram' }, { title: 'YouTube', value: 'youtube' }], layout: 'radio' },
      initialValue: 'instagram',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'code',
      title: '影片代碼（IG 網址 /reel/ 後面那串，或 YouTube 影片 ID）',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({ name: 'cover', title: '封面（直式 9:16）', type: 'image', validation: (Rule) => Rule.required() }),
    defineField({ name: 'views', title: '觀看數（上架時的紀錄，排序參考）', type: 'number' }),
    defineField({ name: 'sortOrder', title: '排序（小的在前）', type: 'number', initialValue: 100 }),
    defineField({ name: 'isActive', title: '顯示在官網', type: 'boolean', initialValue: true }),
  ],
  orderings: [{ title: '排序', name: 'sortOrderAsc', by: [{ field: 'sortOrder', direction: 'asc' }] }],
  preview: { select: { title: 'title', subtitle: 'platform', media: 'cover' } },
});
