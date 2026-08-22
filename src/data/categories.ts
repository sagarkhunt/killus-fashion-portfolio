import { Category } from '../types';

const AMAZON_STORE_URL = 'https://www.amazon.in/stores/KillusFashion/page/64F63DC1-7F27-424F-9AC2-8C5EDF226B84?lp_asin=B0G825FPHH&ref_=ast_bln';

export const categories: Category[] = [
  {
    id: 'girls-coord',
    name: "Girls' Co-ord Sets",
    image: '/assets/kids/amazon_prod_4.png',
    itemCount: 14,
    amazonUrl: AMAZON_STORE_URL,
  },
  {
    id: 'party-dress',
    name: 'Blazer & Party Sets',
    image: '/assets/kids/amazon_prod_5.png',
    itemCount: 6,
    amazonUrl: AMAZON_STORE_URL,
  },
  {
    id: 'boys-coord',
    name: "Boys' Sets & Outfits",
    image: '/assets/kids/amazon_prod_1.png',
    itemCount: 4,
    amazonUrl: AMAZON_STORE_URL,
  },
  {
    id: 'baby-wear',
    name: 'Toddler & Baby Wear',
    image: '/assets/kids/amazon_prod_6.png',
    itemCount: 3,
    amazonUrl: AMAZON_STORE_URL,
  },
  {
    id: 'ribbed-floral',
    name: 'Ribbed & Floral Sets',
    image: '/assets/kids/amazon_prod_8.png',
    itemCount: 6,
    amazonUrl: AMAZON_STORE_URL,
  },
  {
    id: 'one-shoulder',
    name: 'One-Shoulder Sets',
    image: '/assets/kids/amazon_prod_10.png',
    itemCount: 3,
    amazonUrl: AMAZON_STORE_URL,
  },
];
