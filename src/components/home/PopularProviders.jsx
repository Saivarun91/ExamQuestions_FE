"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";

// Import icons
import {
  Cloud,
  Shield,
  Award,
  Database,
  Code,
  Building,
} from "lucide-react";

// Map string name → icon component
const iconMap = {
  Cloud,
  Shield,
  Award,
  Database,
  Code,
  Building,
};

export default function PopularProviders() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

  useEffect(() => {
    async function loadProviders() {
      try {
        const res = await fetch(`${API_BASE_URL}/api/providers/`, {
          next: { revalidate: 60 },
        });

        if (!res.ok) throw new Error("Failed to fetch providers");

        const data = await res.json();
        setProviders(data);
      } catch (err) {
        console.error("Error loading providers:", err);
      } finally {
        setLoading(false);
      }
    }

    loadProviders();
  }, []);

  if (loading) {
    return (
      <section className="py-20 text-center">
        <p className="text-[#0C1A35]/70">Loading providers...</p>
      </section>
    );
  }

  return (
    <section id="popular-providers" className="py-20 bg-[#F5F8FC]">
      <div className="container mx-auto px-4">

        <h2 className="text-4xl font-bold text-center mb-4 text-[#0C1A35]">
          Popular Certification Providers
        </h2>

        <p className="text-center text-[#0C1A35]/70 mb-12 text-lg">
          Practice questions from the world's leading certification bodies
        </p>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {providers.map((provider, index) => {
            const Icon = iconMap[provider.icon] || Cloud;

            return (
              <Card
                key={provider.id || index}
                className="p-6 flex flex-col items-center justify-center gap-3 hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer border-[#DDE7FF] group bg-white"
              >
                <div className="w-12 h-12 rounded-lg bg-[#1A73E8]/10 flex items-center justify-center group-hover:bg-[#1A73E8]/20 transition-colors">
                  <Icon className="w-6 h-6 text-[#1A73E8]" />
                </div>

                <span className="font-semibold text-center text-[#0C1A35]">
                  {provider.name}
                </span>
              </Card>
            );
          })}
        </div>

      </div>
    </section>
  );
}
