import { useEffect } from "react";
import { Link } from "wouter";
import { SEO } from "@/components/SEO";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useListFeaturedItems, useListTodaySpecials } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  const { data: featuredItems, isLoading: loadingFeatured } = useListFeaturedItems();
  const { data: todaySpecials, isLoading: loadingSpecials } = useListTodaySpecials();

  return (
    <div className="min-h-screen bg-background">
      <SEO title="Home" />
      
      {/* Hero Section */}
      <section className="relative h-[90vh] md:h-screen w-full overflow-hidden">
        <div className="absolute inset-0 bg-black/60 z-10" />
        <img 
          src="/hero-ambiance.png" 
          alt="Sri Krishna Grand Luxury Ambience" 
          className="absolute inset-0 w-full h-full object-cover"
        />
        
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
          >
            <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl text-primary font-bold tracking-widest drop-shadow-2xl mb-4">
              SRI KRISHNA
            </h1>
            <h2 className="font-serif text-3xl md:text-5xl lg:text-6xl text-white font-light tracking-[0.2em] mb-8">
              GRAND
            </h2>
            <div className="w-24 h-[2px] bg-primary mx-auto mb-8" />
            <p className="font-serif text-lg md:text-xl text-white/90 italic tracking-wide max-w-2xl mx-auto mb-10">
              "Authentic Taste, Memorable Moments"
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button asChild size="lg" className="w-full sm:w-auto uppercase tracking-widest text-sm bg-primary text-black hover:bg-primary/90 h-14 px-8 rounded-none">
                <Link href="/reserve">Book a Table</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="w-full sm:w-auto uppercase tracking-widest text-sm border-primary text-primary hover:bg-primary hover:text-black h-14 px-8 rounded-none">
                <Link href="/menu">View Menu</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Welcome Section */}
      <section className="py-24 px-4 bg-background">
        <div className="container mx-auto max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h3 className="text-primary uppercase tracking-[0.3em] text-sm mb-4">Welcome To</h3>
            <h2 className="font-serif text-4xl md:text-5xl mb-8">A Heritage of Flavors</h2>
            <p className="text-muted-foreground leading-relaxed text-lg mb-8">
              Located in the heart of Gadwal, Sri Krishna Grand offers an unparalleled luxury dining experience. 
              We bring you the rich, authentic tastes of South India, prepared with traditional recipes passed down 
              through generations. Immerse yourself in an opulent setting adorned with golden accents, where every 
              meal is a celebration of our culinary heritage.
            </p>
            <img src="/thali.png" alt="Authentic Thali" className="w-full max-w-2xl mx-auto rounded-lg shadow-2xl border border-primary/20" />
          </motion.div>
        </div>
      </section>
      
      {/* Featured Items Placeholder - Full implementation would map over featuredItems */}
      <section className="py-24 px-4 bg-card border-y border-border">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h3 className="text-primary uppercase tracking-[0.3em] text-sm mb-4">Culinary Excellence</h3>
            <h2 className="font-serif text-4xl md:text-5xl">Signature Dishes</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Example Card */}
            <Card className="bg-background border-border overflow-hidden group rounded-none">
              <div className="aspect-square relative overflow-hidden">
                <img src="/biryani.png" alt="Hyderabadi Biryani" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
              </div>
              <CardContent className="p-6 text-center">
                <h4 className="font-serif text-2xl mb-2">Hyderabadi Dum Biryani</h4>
                <p className="text-muted-foreground text-sm mb-4 line-clamp-2">Authentic slow-cooked biryani with aromatic spices and tender meat.</p>
                <div className="text-primary font-serif text-xl mb-4">₹ 350</div>
                <Button variant="outline" className="uppercase tracking-widest text-xs rounded-none border-primary/50 hover:bg-primary hover:text-black">
                  Order Now
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

    </div>
  );
}
