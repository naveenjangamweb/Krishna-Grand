import { motion } from "framer-motion";
import { Heart, Award, Leaf, Shield, ChefHat, MapPin } from "lucide-react";
import { SEO } from "@/components/SEO";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background pt-24 pb-20">
      <SEO title="About Us" />

      {/* Header */}
      <div className="bg-card border-b border-border py-16">
        <div className="container mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-primary text-sm tracking-[0.3em] uppercase mb-3">Our Story</p>
            <h1 className="font-serif text-4xl md:text-5xl text-foreground mb-4">About Sri Krishna Grand</h1>
            <div className="w-16 h-[1px] bg-primary mx-auto mb-6" />
            <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed text-lg">
              "Authentic Taste, Memorable Moments" — more than a tagline, it is our promise to every guest who walks through our doors.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Story Section */}
      <div className="container mx-auto px-4 py-16 max-w-5xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-20">
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <div className="aspect-square bg-card border border-border rounded-2xl overflow-hidden flex items-center justify-center">
              <img
                src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80"
                alt="Sri Krishna Grand restaurant"
                className="w-full h-full object-cover"
              />
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <h2 className="font-serif text-3xl text-foreground mb-4">Our Heritage</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Sri Krishna Grand was founded with a singular vision — to bring the authentic, time-honored flavors of South Indian and Indian cuisine to the heart of Gadwal, Telangana. Every recipe we serve has been passed down through generations, refined through years of dedication.
            </p>
            <p className="text-muted-foreground leading-relaxed mb-4">
              From the aromatic slow-cooked Hyderabadi Dum Biryani to the crispy Masala Dosa, each dish represents a piece of culinary history, prepared with the finest locally sourced ingredients and a deep respect for tradition.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Over the years, we have served thousands of families, hosted countless celebrations, and created memories that our guests carry long after the last bite. This is not just a restaurant — it is a gathering place, a home away from home.
            </p>
            <div className="flex items-center gap-2 mt-6 text-primary">
              <MapPin className="w-4 h-4" />
              <span className="text-sm font-medium">Gadwal, Telangana, India</span>
            </div>
          </motion.div>
        </div>

        {/* Mission & Vision */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-20">
          {[
            {
              icon: Heart,
              title: "Our Mission",
              desc: "To serve authentic Indian cuisine that honors culinary tradition while delivering exceptional hospitality. We believe every meal should be an experience — a moment to savor, share, and remember.",
            },
            {
              icon: Award,
              title: "Our Vision",
              desc: "To be Gadwal's most beloved dining destination, known not just for our food, but for the warmth, care, and genuine hospitality that makes every visit feel like a celebration.",
            },
          ].map((item) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-card border border-border rounded-2xl p-8"
            >
              <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
                <item.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-serif text-xl text-foreground mb-3">{item.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Chef Introduction */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-card border border-border rounded-2xl p-8 mb-20"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
            <div className="text-center">
              <div className="w-32 h-32 rounded-full bg-primary/10 border-2 border-primary/30 flex items-center justify-center mx-auto mb-4">
                <ChefHat className="w-16 h-16 text-primary" />
              </div>
              <h3 className="font-serif text-xl text-foreground">Head Chef</h3>
              <p className="text-primary text-sm">Master of Dum Biryani</p>
            </div>
            <div className="md:col-span-2">
              <h2 className="font-serif text-3xl text-foreground mb-3">Meet Our Chef</h2>
              <p className="text-muted-foreground leading-relaxed mb-3">
                Our head chef brings over 20 years of culinary mastery, trained in the traditional kitchens of Hyderabad. A specialist in Dum cooking techniques, his biryani has drawn travelers from across Telangana to Gadwal.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                His philosophy is simple: the best food begins with the best ingredients, the most patience, and the most love. Every dish that leaves our kitchen carries his personal commitment to excellence.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Quality & Hygiene */}
        <div className="mb-8">
          <div className="text-center mb-10">
            <h2 className="font-serif text-3xl text-foreground mb-2">Our Commitment</h2>
            <p className="text-muted-foreground">Quality and hygiene are not negotiable — they are our foundation.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: Leaf, title: "Fresh Ingredients", desc: "Sourced daily from local farms and trusted vendors. No frozen shortcuts." },
              { icon: Shield, title: "Hygiene Standards", desc: "FSSAI certified kitchen. Regular audits and strict food safety protocols." },
              { icon: Award, title: "Authentic Recipes", desc: "Traditional recipes passed down generations. Never compromised for convenience." },
              { icon: Heart, title: "Made with Love", desc: "Every dish is cooked with care and served with genuine hospitality." },
            ].map((item) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-card border border-border rounded-xl p-5 text-center"
              >
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                  <item.icon className="w-5 h-5 text-primary" />
                </div>
                <h4 className="font-medium text-foreground mb-2">{item.title}</h4>
                <p className="text-muted-foreground text-xs leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
