/** 開啟明慧官方 LINE 並帶入文字（例：「找老師 T023」「應徵 C118」） */
export const LINE_OA = '@minghuiedu';
export const TEACHER_FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSeGT5H8S3a0av8dVEZuplLz_l3wZtIq0XYn3fFBQ1U5SNpTmQ/viewform';
export const PARENT_FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSfbitZuABcC6JbhrdbSdvhfOcM3NNVU4fY5ca4KY32RIICCbw/viewform';

export function lineMsg(text: string) {
  return `https://line.me/R/oaMessage/${encodeURIComponent(LINE_OA)}/?${encodeURIComponent(text)}`;
}
