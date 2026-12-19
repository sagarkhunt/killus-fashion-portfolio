import { Category } from '../types';

export const LOTUS_BRAND_URL = '/Brands/killus-fashion';

export const categories: Category[] = [
  {
    id: 'boys-clothing',
    name: "Boys' Sets & Co-Ords",
    image: '/assets/products/kf-3618382-bla-bei/main.jpg',
    itemCount: 50,
    lotusUrl: `${LOTUS_BRAND_URL}#boys-clothing`,
    amazonUrl: LOTUS_BRAND_URL,
  },
  {
    id: 'girls-coord',
    name: "Girls' Co-Ord Sets",
    image: '/assets/products/kf-3619019-bla-cre/main.jpg',
    itemCount: 6,
    lotusUrl: `${LOTUS_BRAND_URL}#girls-coord`,
    amazonUrl: LOTUS_BRAND_URL,
  },
  {
    id: 'girls-dresses',
    name: "Girls' Dresses & Frocks",
    image: '/assets/products/kf-3638316-cre/main.jpg',
    itemCount: 9,
    lotusUrl: `${LOTUS_BRAND_URL}#girls-dresses`,
    amazonUrl: LOTUS_BRAND_URL,
  },
  {
    id: 'all',
    name: 'All 65+ Outfits',
    image: '/assets/products/kf-3618400-whi-gre/main.jpg',
    itemCount: 65,
    lotusUrl: LOTUS_BRAND_URL,
    amazonUrl: LOTUS_BRAND_URL,
  },
];
