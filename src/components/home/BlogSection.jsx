"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

const BlogSection = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/home/blog-posts/`);
        const data = await res.json();
        
        if (data.success && data.data && Array.isArray(data.data)) {
          // Backend already filters for featured and active, so use all returned posts
          setArticles(data.data);
        } else {
          console.log("No blog posts found or invalid response:", data);
          setArticles([]);
        }
      } catch (err) {
        console.error("Error fetching blog posts:", err);
        setArticles([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  if (loading) {
    return (
      <section className="py-20 bg-[#F5F8FC]">
        <div className="container mx-auto px-4 text-center">
          <p className="text-[#0C1A35]/70">Loading articles...</p>
        </div>
      </section>
    );
  }

  if (!articles.length) {
    return null; // Hide section if no articles
  }

  return (
    <section className="py-20 bg-[#F5F8FC]">
      <div className="container mx-auto px-4">
        <h2 className="text-4xl font-bold text-center mb-4 text-[#0C1A35]">
          Preparation Guides & Tips
        </h2>
        <p className="text-center text-[#0C1A35]/70 mb-12 text-lg">
          Expert advice and strategies to maximize your exam success
        </p>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {articles.map((article, index) => {
            // Generate SEO-friendly blog URL
            const blogUrl = article.slug ? `/blog/${article.slug}` : '#';
            
            return (
              <Link 
                key={article.id || index}
                href={blogUrl}
                className="block group"
              >
                <Card
                  className="overflow-hidden hover:shadow-[0_8px_24px_rgba(26,115,232,0.15)] hover:-translate-y-2 transition-all duration-300 border-[#DDE7FF] cursor-pointer bg-white h-full flex flex-col"
                >
                  {/* Blog Image */}
                  {article.image_url ? (
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={article.image_url}
                        alt={article.meta_title || article.title}
                        title={article.meta_title || article.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/400x300/1A73E8/ffffff?text=Blog+Post';
                        }}
                      />
                      {article.category && (
                        <div className="absolute top-3 left-3">
                          <span className="bg-[#1A73E8] text-white text-xs font-semibold px-3 py-1 rounded-full">
                            {article.category}
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="h-48 bg-gradient-to-br from-[#1A73E8]/10 to-purple-500/10 flex items-center justify-center">
                      <span className="text-[#0C1A35]/30 text-sm">No image</span>
                    </div>
                  )}

                  <CardContent className="p-6 space-y-3 flex-1 flex flex-col">
                    {/* Blog Title */}
                    <h3 className="text-xl font-bold text-[#0C1A35] group-hover:text-[#1A73E8] transition-colors line-clamp-2">
                      {article.title}
                    </h3>

                    {/* Blog Excerpt */}
                    <p className="text-[#0C1A35]/70 text-sm line-clamp-3 flex-1">
                      {article.excerpt}
                    </p>

                    {/* Read More Button */}
                    <div className="flex items-center text-[#1A73E8] font-semibold group-hover:translate-x-2 transition-transform pt-2">
                      Read More
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default BlogSection;
