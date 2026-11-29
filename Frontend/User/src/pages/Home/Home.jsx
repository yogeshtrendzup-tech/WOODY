import React from "react";
import HeroSection from "../../components/Hero/Hero";
import BestSelling from "../../components/BestSelling/BestSelling";
import ProductShowcase from "../../components/ProductShowcase/ProductShowcase";
import NewArrivals from "../../components/NewArrivals/NewArrivals";
import OfferBanner from "../../components/OfferBanner/OfferBanner";
import CustomerReviews from "../../components/CustomerReviews/CustomerReviews";

const Home = () => {
  return (
    <>
      <HeroSection />
      <BestSelling />
      <ProductShowcase />
      <NewArrivals />
      <OfferBanner />
      <CustomerReviews /> 

     </>
  );
};

export default Home;