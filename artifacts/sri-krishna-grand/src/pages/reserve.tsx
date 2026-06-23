import { useState } from "react";
import { motion } from "framer-motion";
import { Calendar, Clock, Users, User, Phone, Mail, FileText, CheckCircle } from "lucide-react";
import { useCreateReservation } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SEO } from "@/components/SEO";
import { useToast } from "@/hooks/use-toast";

export default function ReservePage() {
  const { toast } = useToast();
  const { mutate: createReservation, isPending, isSuccess } = useCreateReservation();

  const [form, setForm] = useState({
    name: "", phone: "", email: "", date: "", time: "", guests: "2", notes: "",
  });

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.date || !form.time) {
      toast({ title: "Missing fields", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }
    createReservation(
      { data: { name: form.name, phone: form.phone, email: form.email || undefined, date: form.date, time: form.time, guests: parseInt(form.guests), notes: form.notes || undefined } },
      {
        onError: () => toast({ title: "Failed", description: "Could not submit reservation. Please try again.", variant: "destructive" }),
      }
    );
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-background pt-28 pb-20 flex items-center justify-center">
        <SEO title="Table Reserved" />
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-md mx-auto px-4">
          <div className="w-20 h-20 rounded-full bg-primary/10 border-2 border-primary flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-primary" />
          </div>
          <h2 className="font-serif text-3xl text-foreground mb-3">Reservation Received!</h2>
          <p className="text-muted-foreground leading-relaxed mb-6">
            Thank you, <strong className="text-foreground">{form.name}</strong>. Your table reservation request has been received.
            We will confirm your booking via phone shortly.
          </p>
          <div className="bg-card border border-border rounded-2xl p-5 text-sm text-left space-y-2 mb-6">
            <div className="flex justify-between"><span className="text-muted-foreground">Date</span><span className="text-foreground font-medium">{form.date}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Time</span><span className="text-foreground font-medium">{form.time}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Guests</span><span className="text-foreground font-medium">{form.guests} people</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Contact</span><span className="text-foreground font-medium">{form.phone}</span></div>
          </div>
          <p className="text-xs text-muted-foreground">For immediate assistance, call us at +91-9876543210</p>
        </motion.div>
      </div>
    );
  }

  const TIME_SLOTS = ["11:00 AM", "11:30 AM", "12:00 PM", "12:30 PM", "1:00 PM", "1:30 PM", "2:00 PM", "7:00 PM", "7:30 PM", "8:00 PM", "8:30 PM", "9:00 PM", "9:30 PM"];

  return (
    <div className="min-h-screen bg-background pt-24 pb-20">
      <SEO title="Reserve a Table" />
      <div className="bg-card border-b border-border py-12">
        <div className="container mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-primary text-sm tracking-[0.3em] uppercase mb-3">Book Your</p>
            <h1 className="font-serif text-4xl md:text-5xl text-foreground mb-4">Reserve a Table</h1>
            <div className="w-16 h-[1px] bg-primary mx-auto mb-4" />
            <p className="text-muted-foreground max-w-xl mx-auto">Reserve your dining experience at Sri Krishna Grand. We'll confirm within 2 hours.</p>
          </motion.div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-2xl">
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          onSubmit={handleSubmit}
          className="bg-card border border-border rounded-2xl p-8 space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <Label className="text-xs tracking-widest uppercase text-muted-foreground mb-1.5 block flex items-center gap-1.5">
                <User className="w-3 h-3" /> Full Name *
              </Label>
              <Input value={form.name} onChange={set("name")} className="bg-background border-border" placeholder="Your name" required />
            </div>
            <div>
              <Label className="text-xs tracking-widest uppercase text-muted-foreground mb-1.5 block flex items-center gap-1.5">
                <Phone className="w-3 h-3" /> Phone Number *
              </Label>
              <Input value={form.phone} onChange={set("phone")} className="bg-background border-border" placeholder="+91 XXXXX XXXXX" required />
            </div>
            <div className="md:col-span-2">
              <Label className="text-xs tracking-widest uppercase text-muted-foreground mb-1.5 block flex items-center gap-1.5">
                <Mail className="w-3 h-3" /> Email Address
              </Label>
              <Input value={form.email} onChange={set("email")} type="email" className="bg-background border-border" placeholder="your@email.com" />
            </div>
            <div>
              <Label className="text-xs tracking-widest uppercase text-muted-foreground mb-1.5 block flex items-center gap-1.5">
                <Calendar className="w-3 h-3" /> Date *
              </Label>
              <Input
                value={form.date}
                onChange={set("date")}
                type="date"
                min={new Date().toISOString().split("T")[0]}
                className="bg-background border-border"
                required
              />
            </div>
            <div>
              <Label className="text-xs tracking-widest uppercase text-muted-foreground mb-1.5 block flex items-center gap-1.5">
                <Clock className="w-3 h-3" /> Time *
              </Label>
              <select
                value={form.time}
                onChange={set("time")}
                className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                required
              >
                <option value="">Select time</option>
                {TIME_SLOTS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <Label className="text-xs tracking-widest uppercase text-muted-foreground mb-1.5 block flex items-center gap-1.5">
                <Users className="w-3 h-3" /> Number of Guests *
              </Label>
              <div className="flex gap-2 flex-wrap">
                {["1", "2", "3", "4", "5", "6", "7", "8+"].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, guests: g }))}
                    className={`w-12 h-12 rounded-xl border text-sm font-medium transition-all ${
                      form.guests === g ? "bg-primary text-black border-primary" : "bg-background border-border text-muted-foreground hover:border-primary"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
            <div className="md:col-span-2">
              <Label className="text-xs tracking-widest uppercase text-muted-foreground mb-1.5 block flex items-center gap-1.5">
                <FileText className="w-3 h-3" /> Special Notes
              </Label>
              <textarea
                value={form.notes}
                onChange={set("notes")}
                rows={3}
                className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="Birthday, anniversary, dietary requirements, seating preferences..."
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={isPending}
            className="w-full bg-primary text-black hover:bg-primary/90 rounded-none uppercase tracking-widest text-xs h-12"
          >
            {isPending ? "Submitting..." : "Request Reservation"}
          </Button>

          <p className="text-center text-xs text-muted-foreground">
            By submitting, you agree to receive confirmation via phone. Reservations are subject to availability.
          </p>
        </motion.form>

        {/* Info */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { icon: Clock, title: "Dining Hours", desc: "Lunch: 11 AM - 3 PM\nDinner: 7 PM - 11 PM" },
            { icon: Users, title: "Group Bookings", desc: "For parties of 10+, call us directly at +91-9876543210" },
            { icon: Calendar, title: "Cancellation", desc: "Cancel up to 2 hours before your reservation time" },
          ].map((info) => (
            <div key={info.title} className="bg-card border border-border rounded-xl p-4 text-center">
              <info.icon className="w-6 h-6 text-primary mx-auto mb-2" />
              <h4 className="font-medium text-foreground text-sm mb-1">{info.title}</h4>
              <p className="text-xs text-muted-foreground whitespace-pre-line">{info.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
