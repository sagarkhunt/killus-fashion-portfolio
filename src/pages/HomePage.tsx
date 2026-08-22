import React from 'react';
import { Hero } from '../components/Hero';
import { CategoryStrip } from '../components/CategoryStrip';
import { FeaturedCollections } from '../components/FeaturedCollections';
import { FeaturedProducts } from '../components/FeaturedProducts';
import { AmazonBanner } from '../components/AmazonBanner';
import { WhyKillus } from '../components/WhyKillus';
import { BrandStory } from '../components/BrandStory';
import { CallToAction } from '../components/CallToAction';

export const HomePage: React.FC = () => {
  return (
    <main>
      <Hero />
      <CategoryStrip />
      <FeaturedCollections />
      <FeaturedProducts />
      <AmazonBanner />
      <WhyKillus />
      <BrandStory />
      <CallToAction />
    </main>
  );
};
