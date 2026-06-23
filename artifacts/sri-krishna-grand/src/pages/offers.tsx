import { useState } from "react";
import { motion } from "framer-motion";
import { Copy, Check, Tag, Percent, Zap } from "lucide-react";
import { useListOffers } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { SEO } from "@/components/SEO";
import { useToast } from "@/hooks/use-toast";

export default function OffersPage() {
  const { data: offers, isLoading } = useListOffers();
  const { toast } = useToast();
  const [copied, setCopied] = useState<number | null>(null);

  const handleCopy = (offerId: number, code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(offerId);
    toast({ title: "Copied!", description: `Coupon code "${code}" copied to clipboard.` });
    setTimeout(() => setCopied(null), 2500);
  };

  const iconForType = (type: string) => {
    if (type === "flat") return Zap;
    if (type === "bogo") return Zap;
    return Percent;
  };

  return (
    <div className="min-h-screen bg-background pt-24 pb-20">
      <SEO title="Offers &amp; Deals" />

      {/* Header */}
      <div className="bg-card border-b border-border py-12">
        <div className="container mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-primary text-sm tracking-[0.3em] uppercase mb-3">Exclusive</p>
            <h1 className="font-serif text-4xl md:text-5xl text-foreground mb-4">Offers &amp; Deals</h1>
            <div className="w-16 h-[1px] bg-primary mx-auto mb-4" />
            <p className="text-muted-foreground max-w-xl mx-auto">
              Enjoy our special offers, seasonal deals, and loyalty rewards. Use the coupon codes at checkout.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-5xl">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-48 rounded-2xl" />
            ))}
          </div>
        ) : !offers?.length ? (
          <div className="text-center py-20 text-muted-foreground">
            <Tag className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p>No offers available right now. Check back soon!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {offers.map((offer, idx) => {
              const Icon = iconForType(offer.discountType);
              return (
                <motion.div
                  key={offer.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.08 }}
                  className="bg-card border border-border rounded-2xl overflow-hidden relative group hover:border-primary/50 transition-all duration-300"
                >
                  {/* Top accent */}
                  <div className="h-1 bg-gradient-to-r from-primary/60 via-primary to-primary/60" />

                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                        <Icon className="w-6 h-6 text-primary" />
                      </div>
                      <div className="text-right">
                        <span className="text-3xl font-bold text-primary">
                          {offer.discountType === "flat"
                            ? `Rs.${offer.discountValue}`
                            : offer.discountType === "bogo"
                            ? "B1G1"
                            : `${offer.discountValue}%`}
                        </span>
                        <p className="text-xs text-muted-foreground">OFF</p>
                      </div>
                    </div>

                    <h3 className="font-serif text-xl text-foreground mb-2">{offer.title}</h3>
                    <p className="text-muted-foreground text-sm mb-4 leading-relaxed">{offer.description}</p>

                    {offer.minOrderAmount && (
                      <p className="text-xs text-muted-foreground mb-3">
                        Min. order: Rs. {offer.minOrderAmount}
                        {offer.maxDiscount ? ` | Max discount: Rs. ${offer.maxDiscount}` : ""}
                      </p>
                    )}

                    <div className="text-xs text-muted-foreground mb-4">
                      Valid till: {new Date(offer.validUntil).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}
                    </div>

                    {offer.couponCode && (
                      <button
                        onClick={() => handleCopy(offer.id, offer.couponCode!)}
                        className="w-full flex items-center justify-between bg-background border border-border rounded-xl px-4 py-3 group/btn hover:border-primary transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <Tag className="w-4 h-4 text-primary" />
                          <span className="font-mono font-bold text-primary tracking-widest">{offer.couponCode}</span>
                        </div>
                        {copied === offer.id ? (
                          <Check className="w-4 h-4 text-green-500" />
                        ) : (
                          <Copy className="w-4 h-4 text-muted-foreground group-hover/btn:text-primary transition-colors" />
                        )}
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Loyalty Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-14 bg-card border border-primary/30 rounded-2xl p-8 text-center"
        >
          <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Zap className="w-7 h-7 text-primary" />
          </div>
          <h2 className="font-serif text-2xl text-foreground mb-3">Loyalty Rewards Program</h2>
          <p className="text-muted-foreground max-w-xl mx-auto mb-4 leading-relaxed">
            Earn 1 loyalty point for every Rs. 10 spent. Redeem 100 points for Rs. 50 off your next order.
            Register an account to start earning rewards today.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 text-center">
            {[
              { step: "1", title: "Order Food", desc: "Place orders through our platform" },
              { step: "2", title: "Earn Points", desc: "Get 1 point per Rs. 10 spent" },
              { step: "3", title: "Get Rewards", desc: "Redeem points for discounts" },
            ].map((s) => (
              <div key={s.step} className="bg-background border border-border rounded-xl p-4">
                <div className="w-8 h-8 rounded-full bg-primary text-black text-sm font-bold flex items-center justify-center mx-auto mb-2">{s.step}</div>
                <h4 className="font-medium text-foreground text-sm mb-1">{s.title}</h4>
                <p className="text-xs text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
