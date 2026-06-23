import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ZoomIn } from "lucide-react";
import { useListGalleryImages } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { SEO } from "@/components/SEO";

const CATEGORIES = [
  { key: "", label: "All" },
  { key: "food", label: "Food" },
  { key: "interior", label: "Interior" },
  { key: "family_dining", label: "Family Dining" },
  { key: "events", label: "Events" },
  { key: "specials", label: "Specials" },
];

const PLACEHOLDER_IMAGES = [
  { id: -1, url: "https://images.unsplash.com/photo-1567529692333-de9fd6772897?w=600&q=80", title: "Hyderabadi Dum Biryani", category: "food", alt: "Biryani" },
  { id: -2, url: "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?w=600&q=80", title: "Restaurant Interior", category: "interior", alt: "Interior" },
  { id: -3, url: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&q=80", title: "Family Dining", category: "family_dining", alt: "Family" },
  { id: -4, url: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&q=80", title: "South Indian Thali", category: "food", alt: "Thali" },
  { id: -5, url: "https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=600&q=80", title: "Masala Dosa", category: "food", alt: "Dosa" },
  { id: -6, url: "https://images.unsplash.com/photo-1514362453360-8f94243c9996?w=600&q=80", title: "Celebration Event", category: "events", alt: "Event" },
  { id: -7, url: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&q=80", title: "Chef Specials", category: "specials", alt: "Specials" },
  { id: -8, url: "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=600&q=80", title: "Dining Area", category: "interior", alt: "Dining" },
  { id: -9, url: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&q=80", title: "Chicken Biryani", category: "food", alt: "Chicken Biryani" },
  { id: -10, url: "https://images.unsplash.com/photo-1624374053855-39a5a1a41402?w=600&q=80", title: "Family Celebration", category: "family_dining", alt: "Family" },
  { id: -11, url: "https://images.unsplash.com/photo-1505275350441-83dcda8eeef5?w=600&q=80", title: "Festival Decor", category: "events", alt: "Festival" },
  { id: -12, url: "https://images.unsplash.com/photo-1576867757603-05b134ebc379?w=600&q=80", title: "Today's Special", category: "specials", alt: "Specials" },
];

export default function GalleryPage() {
  const [activeCategory, setActiveCategory] = useState("");
  const [lightboxImg, setLightboxImg] = useState<{ url: string; title: string } | null>(null);
  const { data: galleryImages, isLoading } = useListGalleryImages({ category: activeCategory || undefined });

  const displayImages = galleryImages?.length
    ? galleryImages
    : PLACEHOLDER_IMAGES.filter((img) => !activeCategory || img.category === activeCategory);

  return (
    <div className="min-h-screen bg-background pt-24 pb-20">
      <SEO title="Gallery" />

      {/* Header */}
      <div className="bg-card border-b border-border py-12">
        <div className="container mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-primary text-sm tracking-[0.3em] uppercase mb-3">A Visual Feast</p>
            <h1 className="font-serif text-4xl md:text-5xl text-foreground mb-4">Our Gallery</h1>
            <div className="w-16 h-[1px] bg-primary mx-auto" />
          </motion.div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10">
        {/* Category Filter */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-8 justify-center flex-wrap">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setActiveCategory(cat.key)}
              className={`px-5 py-2 rounded-full text-sm font-medium border transition-all flex-shrink-0 ${
                activeCategory === cat.key
                  ? "bg-primary text-black border-primary"
                  : "bg-card text-muted-foreground border-border hover:border-primary hover:text-primary"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
            {Array.from({ length: 9 }).map((_, i) => (
              <Skeleton key={i} className="w-full h-56 rounded-xl mb-4 break-inside-avoid" />
            ))}
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-4">
            <AnimatePresence>
              {displayImages.map((img, idx) => (
                <motion.div
                  key={img.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: idx * 0.03 }}
                  className="mb-4 break-inside-avoid relative group cursor-pointer rounded-xl overflow-hidden"
                  onClick={() => setLightboxImg({ url: img.url, title: img.title })}
                >
                  <img
                    src={img.url}
                    alt={img.alt ?? img.title}
                    className="w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center">
                    <ZoomIn className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <p className="text-white text-sm font-medium">{img.title}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxImg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4"
            onClick={() => setLightboxImg(null)}
          >
            <button
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
              onClick={() => setLightboxImg(null)}
            >
              <X className="w-5 h-5 text-white" />
            </button>
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-4xl max-h-[85vh] w-full"
            >
              <img src={lightboxImg.url} alt={lightboxImg.title} className="w-full h-full object-contain rounded-xl" />
              <p className="text-white/70 text-sm mt-3 text-center">{lightboxImg.title}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
