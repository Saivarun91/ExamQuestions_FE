"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Star, Quote, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

const Testimonials = () => {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const itemsPerPage = 4;

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/home/testimonials/`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          // Filter already happens on backend, but double-check
          const activeTestimonials = data.data.filter(t => t.is_active !== false);
          setTestimonials(activeTestimonials);
        }
      })
      .catch((err) => console.error("Error fetching testimonials:", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <section className="py-20 bg-gradient-to-br from-[#F5F8FC] to-white">
        <div className="container mx-auto px-4 text-center">
          <p className="text-[#0C1A35]/70">Loading testimonials...</p>
        </div>
      </section>
    );
  }

  if (!testimonials.length) {
    return null; // Hide section if no testimonials
  }

  const totalPages = Math.ceil(testimonials.length / itemsPerPage);
  const canGoPrev = currentIndex > 0;
  const canGoNext = currentIndex < totalPages - 1;

  const handlePrev = () => {
    if (canGoPrev) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleNext = () => {
    if (canGoNext) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const startIndex = currentIndex * itemsPerPage;
  const visibleTestimonials = testimonials.slice(startIndex, startIndex + itemsPerPage);

  return (
    <section className="py-20 bg-[#0B1A35]">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4 text-white">
            Success Stories From Real Learners
          </h2>
          <p className="text-lg text-white/80 max-w-3xl mx-auto">
            Real experiences from professionals who passed using AllExamQuestions
          </p>
        </div>

        {/* Carousel Navigation */}
        <div className="relative max-w-6xl mx-auto">
          {/* Previous Button */}
          {testimonials.length > itemsPerPage && (
            <>
              <Button
                onClick={handlePrev}
                disabled={!canGoPrev}
                variant="outline"
                size="icon"
                className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 bg-white shadow-lg border-[#D3E3FF] hover:bg-[#1A73E8] hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>

              {/* Next Button */}
              <Button
                onClick={handleNext}
                disabled={!canGoNext}
                variant="outline"
                size="icon"
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 bg-white shadow-lg border-[#D3E3FF] hover:bg-[#1A73E8] hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </>
          )}

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {visibleTestimonials.map((testimonial, index) => (
            <Card
              key={testimonial.id || index}
              className="border-none bg-white hover:shadow-[0_8px_24px_rgba(255,255,255,0.2)] transition-all duration-300 hover:-translate-y-1"
            >
              <CardContent className="p-6 space-y-4">
                {/* Avatar and Name */}
                <div className="flex flex-col items-center text-center gap-3">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#1A73E8] to-purple-500 flex items-center justify-center text-white font-bold text-2xl flex-shrink-0">
                    {testimonial.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-[#0C1A35] text-lg">{testimonial.name}</h3>
                    <p className="text-sm text-[#0C1A35]/60">{testimonial.role}</p>
                  </div>
                </div>

                {/* Rating */}
                <div className="flex gap-1 justify-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < (testimonial.rating || 5)
                          ? "fill-[#1A73E8] text-[#1A73E8]"
                          : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>

                {/* Testimonial Text */}
                <p className="text-[#0C1A35]/70 text-center text-sm leading-relaxed">
                  "{testimonial.review || testimonial.text}"
                </p>
              </CardContent>
            </Card>
            ))}
          </div>

          {/* Carousel Indicators */}
          {testimonials.length > itemsPerPage && (
            <div className="flex justify-center gap-2 mt-8">
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentIndex(i)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    i === currentIndex
                      ? "bg-[#1A73E8] w-8"
                      : "bg-[#D3E3FF] hover:bg-[#1A73E8]/50"
                  }`}
                  aria-label={`Go to page ${i + 1}`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Total Count */}
        <div className="text-center mt-6">
          <p className="text-sm text-white/60">
            Showing {startIndex + 1}-{Math.min(startIndex + itemsPerPage, testimonials.length)} of {testimonials.length} testimonials
          </p>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;

