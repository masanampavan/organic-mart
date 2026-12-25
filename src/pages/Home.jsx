import React from 'react';
import Hero from '../components/Hero';
import FeaturedProducts from '../components/FeaturedProducts';
import Benefits from '../components/Benefits';
import BestSellers from '../components/BestSellers';
import Testimonials from '../components/Testimonials';
import Newsletter from '../components/Newsletter';
import Footer from '../components/Footer';
import Background3D from '../components/Background3D';

const Home = () => {
  return (
    <div className="relative">
      <Background3D />
      <div className="relative z-10">
        <Hero />
        <FeaturedProducts />
        <Benefits />
        <BestSellers />
        <Testimonials />
        <Newsletter />
        <Footer />
      </div>
    </div>
  );
};

export default Home;
