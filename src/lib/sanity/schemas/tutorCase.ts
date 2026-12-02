import { defineField, defineType } from 'sanity';

/** 家教案件：家長需求表審核後，去掉個資再刊登，給老師應徵 */
export const tutorCaseSchema = defineType({
  name: 'tutorCase',
  title: '家教案件',
  type: 'document',
  fields: [
    defineField({ name: 'code', title: '案件編號（例：C118）', type: 'string', validation: (Rule) => Rule.required() }),
    defineField({ name: 'title', title: '標題（年級＋科目，例：高二數學）', type: 'string', validation: (Rule) => Rule.required() }),
    defineField({ name: 'goal', title: '目標（例：段考、學測）', type: 'string' }),
    defineField({
      name: 'mode',
      title: '上課方式',
      type: 'string',
      options: { list: ['線上', '實體', '線上或實體'], layout: 'radio' },
    }),
    defineField({ name: 'area', title: '地區（只寫到行政區，例：台北中山）', type: 'string' }),
    defineField({ name: 'schedule', title: '時段與堂數（例：週二、四晚上，每堂 2 小時）', type: 'string' }),
    defineField({ name: 'need', title: '狀況說明（不可寫姓名、學校）', type: 'text', rows: 3 }),
    defineField({ name: 'budget', title: '預算時薪（例：900～1,100）', type: 'string' }),
    defineField({
      name: 'minTier',
      title: '適合等級',
      type: 'string',
      options: {
        list: [
          { title: '學長姐級以上', value: 'JR' },
          { title: 'A 級以上', value: 'A' },
          { title: 'S 級以上', value: 'S' },
          { title: 'SS 級', value: 'SS' },
        ],
        layout: 'radio',
      },
    }),
    defineField({
      name: 'status',
      title: '狀態',
      type: 'string',
      options: { list: [{ title: '徵求中', value: 'open' }, { title: '媒合中', value: 'matching' }, { title: '已成交', value: 'closed' }], layout: 'radio' },
      initialValue: 'open',
    }),
    defineField({
      name: 'publishedAt',
      title: '刊登日期',
      type: 'datetime',
      description: '刊登滿 14 天會自動從網站隱藏',
      initialValue: () => new Date().toISOString(),
    }),
    defineField({ name: 'isActive', title: '顯示於網站', type: 'boolean', initialValue: true }),
  ],
  preview: {
    select: { code: 'code', title: 'title', status: 'status' },
    prepare({ code, title, status }) {
      const s = status === 'closed' ? '已成交' : status === 'matching' ? '媒合中' : '徵求中';
      return { title: `${code ?? ''} ${title ?? ''}`, subtitle: s };
    },
  },
});
