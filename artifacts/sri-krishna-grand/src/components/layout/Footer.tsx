import { Link } from "wouter";
import { Facebook, Instagram, Twitter, MapPin, Phone, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSubscribeNewsletter } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export function Footer() {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const subscribe = useSubscribeNewsletter();

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    
    subscribe.mutate(
      { data: { email } },
      {
        onSuccess: () => {
          toast({
            title: "Subscribed Successfully",
            description: "Thank you for subscribing to our newsletter.",
          });
          setEmail("");
        },
        onError: () => {
          toast({
            variant: "destructive",
            title: "Subscription Failed",
            description: "Please try again later.",
          });
        },
      }
    );
  };

  return (
    <footer className="bg-background border-t border-border pt-16 pb-8">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <span className="font-serif text-2xl font-bold tracking-wider text-primary">
                SRI KRISHNA
              </span>
              <span className="font-serif text-2xl font-light text-foreground">
                GRAND
              </span>
            </Link>
            <p className="text-muted-foreground font-serif italic text-sm mt-4">
              Authentic Taste, Memorable Moments.
            </p>
            <div className="flex space-x-4 pt-2">
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-serif text-lg text-primary uppercase tracking-widest mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link href="/menu" className="text-muted-foreground hover:text-primary transition-colors text-sm uppercase tracking-wider">Menu</Link></li>
              <li><Link href="/reserve" className="text-muted-foreground hover:text-primary transition-colors text-sm uppercase tracking-wider">Reservations</Link></li>
              <li><Link href="/offers" className="text-muted-foreground hover:text-primary transition-colors text-sm uppercase tracking-wider">Offers</Link></li>
              <li><Link href="/gallery" className="text-muted-foreground hover:text-primary transition-colors text-sm uppercase tracking-wider">Gallery</Link></li>
              <li><Link href="/about" className="text-muted-foreground hover:text-primary transition-colors text-sm uppercase tracking-wider">Our Story</Link></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="font-serif text-lg text-primary uppercase tracking-widest mb-4">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex items-start space-x-3 text-muted-foreground text-sm">
                <MapPin className="w-5 h-5 text-primary shrink-0" />
                <span>Sri Krishna Grand,<br/>Main Road, Gadwal,<br/>Telangana 509125</span>
              </li>
              <li className="flex items-center space-x-3 text-muted-foreground text-sm">
                <Phone className="w-5 h-5 text-primary shrink-0" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-center space-x-3 text-muted-foreground text-sm">
                <Mail className="w-5 h-5 text-primary shrink-0" />
                <span>info@srikrishnagrand.com</span>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="font-serif text-lg text-primary uppercase tracking-widest mb-4">Newsletter</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Subscribe to receive updates, access to exclusive deals, and more.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2">
              <Input 
                type="email" 
                placeholder="Enter your email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-transparent border-primary/30 focus-visible:ring-primary"
                required
              />
              <Button type="submit" variant="default" className="w-full uppercase tracking-widest text-xs" disabled={subscribe.isPending}>
                Subscribe
              </Button>
            </form>
          </div>
          
        </div>
        
        <div className="pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-muted-foreground text-center md:text-left">
          <p>© {new Date().getFullYear()} Sri Krishna Grand. All rights reserved.</p>
          <div className="flex space-x-4">
            <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
