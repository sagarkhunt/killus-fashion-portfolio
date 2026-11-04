import { Category } from '../types';

export const LOTUS_BRAND_URL = 'https://lotusimall.com/Brands/killus-fashion';

export const categories: Category[] = [
  {
    id: 'boys-clothing',
    name: "Boys' Sets & Co-Ords",
    image: 'https://img.lotusimall.com/lotusimall/Product/3958/uc_20260727095845_5eca38d0.png',
    itemCount: 50,
    lotusUrl: `${LOTUS_BRAND_URL}?catid=boys-clothing`,
    amazonUrl: LOTUS_BRAND_URL,
  },
  {
    id: 'girls-coord',
    name: "Girls' Co-Ord Sets",
    image: 'https://img.lotusimall.com/lotusimall/Product/3958/uc_20260728054123_618e1293.png',
    itemCount: 6,
    lotusUrl: `${LOTUS_BRAND_URL}?catid=girls-clothing`,
    amazonUrl: LOTUS_BRAND_URL,
  },
  {
    id: 'girls-dresses',
    name: "Girls' Dresses & Frocks",
    image: 'https://img.lotusimall.com/lotusimall/Product/3958/uc_20260825074835_e3b965c3.png',
    itemCount: 9,
    lotusUrl: `${LOTUS_BRAND_URL}?catid=girls-dresses`,
    amazonUrl: LOTUS_BRAND_URL,
  },
  {
    id: 'all',
    name: 'All 65+ Outfits',
    image: 'https://img.lotusimall.com/lotusimall/Product/3958/uc_20260727095943_6bf9109a.png',
    itemCount: 65,
    lotusUrl: LOTUS_BRAND_URL,
    amazonUrl: LOTUS_BRAND_URL,
  },
];
