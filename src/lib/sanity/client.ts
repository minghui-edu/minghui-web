import { createClient } from '@sanity/client';
import { sanityConfig } from './config';

// 本機預覽草稿用：只有設了 SANITY_PREVIEW_TOKEN 才讀草稿，正式站不會設這個變數
const previewToken = process.env.SANITY_PREVIEW_TOKEN;

export const sanityClient = createClient(
  previewToken
    ? { ...sanityConfig, token: previewToken, perspective: 'drafts', useCdn: false }
    : sanityConfig,
);
