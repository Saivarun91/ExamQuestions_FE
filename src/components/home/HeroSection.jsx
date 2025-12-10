"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { createSlug } from "@/lib/utils";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

const HeroSection = () => {
  const router = useRouter();
  const [heroData, setHeroData] = useState(null);
  const [selectedProvider, setSelectedProvider] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");

  useEffect(() => {
    // Fetch hero section data from backend
    fetch(`${API_BASE_URL}/api/home/hero/`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          setHeroData(data.data);
        }
      })
      .catch((err) => {
        console.error("Error fetching hero section:", err);
        // Keep default values if fetch fails
      });
  }, []);

  const handleSearch = () => {
    // Build query parameters
    const params = new URLSearchParams();
    
    // If provider is selected, add it to query params
    if (selectedProvider) {
      params.set("provider", selectedProvider);
    }
    
    // If search keyword is entered, add it to query params
    if (searchKeyword.trim()) {
      params.set("q", searchKeyword.trim());
    }
    
    // Always redirect to /exams page with query parameters
    const queryString = params.toString();
    router.push(`/exams${queryString ? `?${queryString}` : ""}`);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  // Use stats from backend if available, otherwise use defaults
  const stats = (heroData?.stats && heroData.stats.length > 0) 
    ? heroData.stats.filter(stat => stat.value && stat.label) // Filter out empty stats
    : [
        { value: "94%", label: "matched real exam difficulty" },
        { value: "97%", label: "passed using our practice" },
        { value: "1.8M+", label: "monthly practice sessions" },
      ];

  const title = heroData?.title || "Your Shortcut to Passing Any Certification Exam";
  const subtitle = heroData?.subtitle || "Accurate, updated, exam-style questions trusted by thousands of professionals preparing for their next big certification.";

  // Use background image if provided, otherwise use gradient
  const backgroundStyle = heroData?.background_image_url
    ? {
        backgroundImage: `url(${heroData.background_image_url})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }
    : {};

  return (
    <section 
      className="relative min-h-[550px] flex items-center overflow-hidden"
      style={heroData?.background_image_url ? backgroundStyle : {}}
    >
      {/* Gradient overlay or default gradient background */}
      {heroData?.background_image_url ? (
        <div className="absolute inset-0 bg-gradient-to-br from-[#0C1A35]/90 via-[#0F2847]/85 to-[#132A54]/90"></div>
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-[#0C1A35] via-[#0F2847] to-[#132A54]"></div>
      )}
      
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 right-20 w-[500px] h-[500px] bg-[#1A73E8]/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-20 w-[500px] h-[500px] bg-[#0F3C71]/15 rounded-full blur-3xl"></div>
      </div>

      <div className="container mx-auto px-4 relative z-10 py-12">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          {/* Headline */}
          <div className="space-y-4">
            <h1 className="text-4xl lg:text-5xl font-bold leading-tight text-[#F5F8FF]">
              {title}
            </h1>
            <p className="text-lg text-[#E7ECF6]/90 max-w-2xl mx-auto leading-relaxed">
              {subtitle}
            </p>
          </div>

          {/* Stats Strip */}
          <div className="flex flex-wrap justify-center gap-8 py-4">
            {stats.map((stat, index) => (
              <div key={index} className="text-center space-y-1">
                <div className="text-3xl lg:text-4xl font-bold text-[#E7ECF6] drop-shadow-[0_0_8px_rgba(26,115,232,0.3)]">
                  {stat.value}
                </div>
                <div className="text-xs text-[#E7ECF6]/70 max-w-[130px] border-b border-[#1A73E8]/40 pb-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          {/* Search Bar */}
          <div className="bg-white/10 backdrop-blur-md rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.3)] border border-white/20 p-4 max-w-3xl mx-auto">
            <div className="flex flex-col md:flex-row gap-3 items-center">
              <Select value={selectedProvider} onValueChange={setSelectedProvider}>
                <SelectTrigger className="w-full md:w-[200px] bg-white/95 border-[#BFD4F5] h-10 text-sm text-[#0C1A35]">
                  <SelectValue placeholder="Select Provider" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="aws">AWS</SelectItem>
                  <SelectItem value="azure">Microsoft Azure</SelectItem>
                  <SelectItem value="google">Google Cloud</SelectItem>
                  <SelectItem value="cisco">Cisco</SelectItem>
                  <SelectItem value="comptia">CompTIA</SelectItem>
                </SelectContent>
              </Select>

              <Input
                placeholder="Search exams, codes, or keywords..."
                className="flex-1 bg-white/95 border-[#BFD4F5] h-10 text-sm text-[#0C1A35] placeholder:text-[#0C1A35]/50"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                onKeyPress={handleKeyPress}
              />

              <Button
                onClick={handleSearch}
                className="bg-[#1A73E8] text-white hover:bg-[#1557B0] w-full md:w-auto px-6 h-10 text-sm shadow-[0_4px_14px_rgba(26,115,232,0.4)]"
              >
                <Search className="w-4 h-4 mr-2" />
                Search
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Fade */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-b from-transparent to-white/5 pointer-events-none"></div>
    </section>
  );
};

export default HeroSection;
