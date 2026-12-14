"use client";

import { motion } from "framer-motion";
import { Clock, User, ExternalLink } from "lucide-react";
import { blogs } from "@/data/blogs";

export default function BlogSection() {

  return (
    <section id="media-kit" className="py-20 px-4 sm:px-6 lg:px-8 bg-[#070910]">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-4"
          >
            Insights & <span className="text-[#65E7FF]">Media Kit</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-[#9aa8bc] text-lg max-w-2xl mx-auto"
          >
            Explore insights, tutorials, and updates on AI and technology trends.
          </motion.p>
        </div>

        {/* Blog Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {blogs.map((blog, index) => (
            <motion.article
              key={blog.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="group"
            >
              <a
                href={blog.link}
                target="_blank"
                rel="noopener noreferrer"
                className="block h-full"
              >
                <div className="h-full bg-[#121722] border border-white/[0.08] rounded-2xl overflow-hidden hover:border-[#65E7FF]/50 transition-all duration-300 hover:shadow-[0_8px_30px_rgba(101,231,255,0.1)]">
                  {/* Image */}
                  <div className="h-32 bg-gradient-to-br from-[#1a1f2e] to-[#0d111c] flex items-center justify-center relative overflow-hidden">
                    <img
                      src={blog.image}
                      alt={blog.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        const parent = e.currentTarget.parentElement;
                        if (parent) {
                          parent.innerHTML = '<div class="text-4xl opacity-20">📝</div>';
                        }
                      }}
                    />
                    <div className="absolute inset-0 bg-[#65E7FF]/5 group-hover:bg-[#65E7FF]/10 transition-colors duration-300 pointer-events-none" />
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <h2 className="text-lg font-semibold text-white mb-2 line-clamp-2 group-hover:text-[#65E7FF] transition-colors duration-300">
                      {blog.title}
                    </h2>
                    <p className="text-[#9aa8bc] text-xs mb-3 line-clamp-2">
                      {blog.excerpt}
                    </p>

                    {/* Meta */}
                    <div className="flex items-center gap-3 text-xs text-[#6b7280] mb-3">
                      <div className="flex items-center gap-1">
                        <User size={12} />
                        <span>{blog.author}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock size={12} />
                        <span>{blog.readTime}</span>
                      </div>
                    </div>

                    {/* Read More */}
                    <div className="flex items-center gap-2 text-[#65E7FF] text-xs font-medium group-hover:gap-3 transition-all duration-300">
                      Read More <ExternalLink size={14} />
                    </div>
                  </div>
                </div>
              </a>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
