"use client";

import { useEffect } from "react";
import Header from "@/components/layout/Header";
import HeroSection from "@/components/home/HeroSection";
import TopCategories from "@/components/home/TopCategories";
import FeaturedExams from "@/components/home/FeaturedExams";
import ValuePrepositions from "@/components/home/ValuePrepositions";
import PopularProviders from "@/components/home/PopularProviders";
import RecentlyUpdated from "@/components/home/RecentlyUpdated";
import Testimonials from "@/components/home/Testimonials";
import BlogSection from "@/components/home/BlogSection";
import EmailSubscribe from "@/components/home/EmailSubscribe";
import HomeFAQ from "@/components/home/HomeFAQ";

export default function Page() {
  useEffect(() => {
    // Handle anchor links on page load
    const hash = window.location.hash;
    if (hash) {
      const element = document.getElementById(hash.substring(1));
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
      }
    }
  }, []);

  return (
    <div className="min-h-screen">
      <main>
        <HeroSection />
        <TopCategories />
        <FeaturedExams />
        <ValuePrepositions />
        <PopularProviders />
        <RecentlyUpdated />
        <Testimonials />
        <BlogSection />
        <EmailSubscribe />
        <HomeFAQ />
      </main>
    </div>
  );
}
