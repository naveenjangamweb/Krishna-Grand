import { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Phone, Mail, Clock, CheckCircle, Send } from "lucide-react";
import { useSubmitContact } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SEO } from "@/components/SEO";
import { useToast } from "@/hooks/use-toast";

export default function ContactPage() {
  const { toast } = useToast();
  const { mutate: submitContact, isPending, isSuccess } = useSubmitContact();
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const set = (f: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [f]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitContact(
      { data: { name: form.name, email: form.email, phone: form.phone || undefined, subject: form.subject || undefined, message: form.message } },
      {
        onError: () => toast({ title: "Failed to send", description: "Please try again later.", variant: "destructive" }),
      }
    );
  };

  return (
    <div className="min-h-screen bg-background pt-24 pb-20">
      <SEO title="Contact Us" />
      <div className="bg-card border-b border-border py-12">
        <div className="container mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-primary text-sm tracking-[0.3em] uppercase mb-3">Get in Touch</p>
            <h1 className="font-serif text-4xl md:text-5xl text-foreground mb-4">Contact Us</h1>
            <div className="w-16 h-[1px] bg-primary mx-auto" />
          </motion.div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Info */}
          <div className="lg:col-span-2 space-y-5">
            {[
              {
                icon: MapPin,
                title: "Address",
                lines: ["Sri Krishna Grand", "Main Road, Gadwal", "Jogulamba Gadwal District", "Telangana - 509125"],
              },
              { icon: Phone, title: "Phone", lines: ["+91-9876543210", "+91-9876543211"] },
              { icon: Mail, title: "Email", lines: ["info@srikrishnagrand.com", "orders@srikrishnagrand.com"] },
              { icon: Clock, title: "Hours", lines: ["Lunch: 11:00 AM – 3:00 PM", "Dinner: 7:00 PM – 11:00 PM", "Open all days"] },
            ].map((item) => (
              <div key={item.title} className="bg-card border border-border rounded-xl p-5 flex gap-4">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <item.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-foreground text-sm mb-1">{item.title}</h3>
                  {item.lines.map((l) => (
                    <p key={l} className="text-muted-foreground text-sm">{l}</p>
                  ))}
                </div>
              </div>
            ))}

            {/* Map placeholder */}
            <div className="bg-card border border-border rounded-xl overflow-hidden h-40">
              <iframe
                title="Sri Krishna Grand Location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3812.5!2d77.8021!3d16.2346!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sGadwal%2C+Telangana!5e0!3m2!1sen!2sin!4v1!5m2!1sen!2sin"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
              />
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-3">
            <div className="bg-card border border-border rounded-2xl p-8">
              {isSuccess ? (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-10">
                  <CheckCircle className="w-14 h-14 text-primary mx-auto mb-4" />
                  <h3 className="font-serif text-2xl text-foreground mb-2">Message Sent!</h3>
                  <p className="text-muted-foreground">Thank you for reaching out. We'll get back to you within 24 hours.</p>
                </motion.div>
              ) : (
                <>
                  <h2 className="font-serif text-2xl text-foreground mb-6">Send us a Message</h2>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-xs tracking-widest uppercase text-muted-foreground mb-1.5 block">Name *</Label>
                        <Input value={form.name} onChange={set("name")} className="bg-background border-border" placeholder="Your name" required />
                      </div>
                      <div>
                        <Label className="text-xs tracking-widest uppercase text-muted-foreground mb-1.5 block">Email *</Label>
                        <Input value={form.email} onChange={set("email")} type="email" className="bg-background border-border" placeholder="your@email.com" required />
                      </div>
                      <div>
                        <Label className="text-xs tracking-widest uppercase text-muted-foreground mb-1.5 block">Phone</Label>
                        <Input value={form.phone} onChange={set("phone")} className="bg-background border-border" placeholder="+91 XXXXX XXXXX" />
                      </div>
                      <div>
                        <Label className="text-xs tracking-widest uppercase text-muted-foreground mb-1.5 block">Subject</Label>
                        <Input value={form.subject} onChange={set("subject")} className="bg-background border-border" placeholder="How can we help?" />
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs tracking-widest uppercase text-muted-foreground mb-1.5 block">Message *</Label>
                      <textarea
                        value={form.message}
                        onChange={set("message")}
                        rows={5}
                        required
                        className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-1 focus:ring-primary"
                        placeholder="Tell us how we can help you..."
                      />
                    </div>
                    <Button type="submit" disabled={isPending} className="w-full bg-primary text-black hover:bg-primary/90 rounded-none uppercase tracking-widest text-xs h-12">
                      <Send className="w-4 h-4 mr-2" />
                      {isPending ? "Sending..." : "Send Message"}
                    </Button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
