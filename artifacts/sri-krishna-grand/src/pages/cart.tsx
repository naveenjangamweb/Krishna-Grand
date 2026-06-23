import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Minus, Plus, Trash2, Tag, ShoppingBag, MessageSquare } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { useCreateOrder, useValidateCoupon } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { SEO } from "@/components/SEO";

const PAYMENT_METHODS = [
  { id: "upi", label: "UPI" },
  { id: "phonepe", label: "PhonePe" },
  { id: "googlepay", label: "Google Pay" },
  { id: "paytm", label: "Paytm" },
  { id: "razorpay", label: "Razorpay" },
  { id: "cod", label: "Cash on Delivery" },
];

export default function CartPage() {
  const { items, updateQuantity, removeItem, clearCart, subtotal } = useCart();
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [address, setAddress] = useState("");
  const [orderType, setOrderType] = useState<"delivery" | "pickup">("delivery");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);

  const deliveryFee = orderType === "delivery" ? 40 : 0;
  const gst = Math.round(subtotal * 0.05 * 100) / 100;
  const total = subtotal + deliveryFee + gst - discount;

  const { mutate: validateCoupon, isPending: validating } = useValidateCoupon();
  const { mutate: createOrder, isPending: ordering } = useCreateOrder();

  const handleApplyCoupon = () => {
    validateCoupon(
      { data: { code: couponCode, orderAmount: subtotal } },
      {
        onSuccess: (res) => {
          if (res.valid) {
            setDiscount(res.discount);
            setCouponApplied(true);
            toast({ title: "Coupon applied!", description: res.message });
          } else {
            toast({ title: "Invalid coupon", description: res.message, variant: "destructive" });
          }
        },
      }
    );
  };

  const handlePlaceOrder = () => {
    if (!name || !phone) {
      toast({ title: "Missing details", description: "Please fill in your name and phone number.", variant: "destructive" });
      return;
    }
    if (orderType === "delivery" && !address) {
      toast({ title: "Missing address", description: "Please enter your delivery address.", variant: "destructive" });
      return;
    }
    createOrder(
      {
        data: {
          customerName: name,
          customerPhone: phone,
          customerEmail: email || undefined,
          deliveryAddress: address || undefined,
          items,
          paymentMethod,
          orderType,
          couponCode: couponApplied ? couponCode : undefined,
          userId: user?.id,
        },
      },
      {
        onSuccess: (order) => {
          clearCart();
          navigate(`/order/${order.id}`);
        },
        onError: () => {
          toast({ title: "Order failed", description: "Something went wrong. Please try again.", variant: "destructive" });
        },
      }
    );
  };

  const handleWhatsAppOrder = () => {
    const itemsText = items.map((i) => `- ${i.name} x${i.quantity} = Rs.${i.price * i.quantity}`).join("\n");
    const message = encodeURIComponent(
      `Hello Sri Krishna Grand,\n\nI would like to place an order.\n\nItems:\n${itemsText}\n\nSubtotal: Rs.${subtotal}\nDelivery: Rs.${deliveryFee}\nGST: Rs.${gst}\nTotal: Rs.${total}\n\nName: ${name}\nPhone: ${phone}\nAddress: ${address}\n\nPlease confirm availability.`
    );
    window.open(`https://wa.me/919876543210?text=${message}`, "_blank");
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background pt-28 pb-20 flex items-center justify-center">
        <SEO title="Cart" />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
          <ShoppingBag className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-40" />
          <h2 className="font-serif text-3xl text-foreground mb-2">Your cart is empty</h2>
          <p className="text-muted-foreground mb-6">Add some delicious dishes to get started</p>
          <Button onClick={() => navigate("/menu")} className="bg-primary text-black hover:bg-primary/90 rounded-none uppercase tracking-widest text-xs px-8 h-12">
            Browse Menu
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pt-24 pb-20">
      <SEO title="Your Cart" />
      <div className="container mx-auto px-4 max-w-6xl">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <p className="text-primary text-sm tracking-[0.3em] uppercase mb-2">Review &amp; Checkout</p>
          <h1 className="font-serif text-4xl md:text-5xl text-foreground">Your Order</h1>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Items + Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Cart Items */}
            <div className="bg-card border border-border rounded-2xl p-6">
              <h2 className="font-serif text-xl text-foreground mb-5">Order Items</h2>
              <div className="space-y-4">
                {items.map((item) => (
                  <div key={item.menuItemId} className="flex items-center gap-4">
                    {item.imageUrl && (
                      <img src={item.imageUrl} alt={item.name} className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-foreground truncate">{item.name}</h3>
                      <p className="text-primary font-semibold">Rs. {item.price}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)}
                        className="w-7 h-7 rounded-full border border-border flex items-center justify-center hover:border-primary hover:text-primary transition-colors"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)}
                        className="w-7 h-7 rounded-full border border-border flex items-center justify-center hover:border-primary hover:text-primary transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => removeItem(item.menuItemId)}
                        className="w-7 h-7 rounded-full border border-border flex items-center justify-center hover:border-red-500 hover:text-red-500 transition-colors ml-2"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Customer Details */}
            <div className="bg-card border border-border rounded-2xl p-6">
              <h2 className="font-serif text-xl text-foreground mb-5">Your Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs tracking-widest uppercase text-muted-foreground mb-1.5 block">Name *</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} className="bg-background border-border" placeholder="Your full name" />
                </div>
                <div>
                  <Label className="text-xs tracking-widest uppercase text-muted-foreground mb-1.5 block">Phone *</Label>
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} className="bg-background border-border" placeholder="Mobile number" />
                </div>
                <div className="md:col-span-2">
                  <Label className="text-xs tracking-widest uppercase text-muted-foreground mb-1.5 block">Email</Label>
                  <Input value={email} onChange={(e) => setEmail(e.target.value)} className="bg-background border-border" placeholder="your@email.com" />
                </div>
              </div>

              {/* Order Type */}
              <div className="mt-5">
                <Label className="text-xs tracking-widest uppercase text-muted-foreground mb-2 block">Order Type</Label>
                <div className="flex gap-3">
                  {["delivery", "pickup"].map((t) => (
                    <button
                      key={t}
                      onClick={() => setOrderType(t as "delivery" | "pickup")}
                      className={`flex-1 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                        orderType === t ? "bg-primary text-black border-primary" : "bg-background border-border text-muted-foreground hover:border-primary"
                      }`}
                    >
                      {t === "delivery" ? "Home Delivery" : "Pickup"}
                    </button>
                  ))}
                </div>
              </div>

              {orderType === "delivery" && (
                <div className="mt-4">
                  <Label className="text-xs tracking-widest uppercase text-muted-foreground mb-1.5 block">Delivery Address *</Label>
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    rows={3}
                    className="w-full bg-background border border-border rounded-xl p-3 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="Street, Area, City, Pincode"
                  />
                </div>
              )}
            </div>

            {/* Payment Method */}
            <div className="bg-card border border-border rounded-2xl p-6">
              <h2 className="font-serif text-xl text-foreground mb-5">Payment Method</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {PAYMENT_METHODS.map((pm) => (
                  <button
                    key={pm.id}
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`py-3 px-4 rounded-xl border text-sm font-medium transition-all ${
                      paymentMethod === pm.id ? "bg-primary text-black border-primary" : "bg-background border-border text-muted-foreground hover:border-primary"
                    }`}
                  >
                    {pm.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Summary */}
          <div className="space-y-5">
            {/* Coupon */}
            <div className="bg-card border border-border rounded-2xl p-5">
              <h3 className="font-medium text-foreground mb-3 flex items-center gap-2">
                <Tag className="w-4 h-4 text-primary" />
                Coupon Code
              </h3>
              <div className="flex gap-2">
                <Input
                  value={couponCode}
                  onChange={(e) => { setCouponCode(e.target.value.toUpperCase()); setCouponApplied(false); setDiscount(0); }}
                  className="bg-background border-border text-sm"
                  placeholder="Enter coupon code"
                  disabled={couponApplied}
                />
                <Button
                  onClick={handleApplyCoupon}
                  disabled={!couponCode || couponApplied || validating}
                  size="sm"
                  className="bg-primary text-black hover:bg-primary/90 flex-shrink-0"
                >
                  {couponApplied ? "Applied" : "Apply"}
                </Button>
              </div>
            </div>

            {/* Order Summary */}
            <div className="bg-card border border-border rounded-2xl p-5 sticky top-24">
              <h3 className="font-serif text-xl text-foreground mb-5">Order Summary</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal ({items.length} items)</span>
                  <span className="text-foreground">Rs. {subtotal.toFixed(2)}</span>
                </div>
                {orderType === "delivery" && (
                  <div className="flex justify-between text-muted-foreground">
                    <span>Delivery Fee</span>
                    <span className="text-foreground">Rs. {deliveryFee}</span>
                  </div>
                )}
                <div className="flex justify-between text-muted-foreground">
                  <span>GST (5%)</span>
                  <span className="text-foreground">Rs. {gst.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-500">
                    <span>Discount</span>
                    <span>- Rs. {discount.toFixed(2)}</span>
                  </div>
                )}
                <Separator className="my-3" />
                <div className="flex justify-between text-lg font-bold">
                  <span className="font-serif">Total</span>
                  <span className="text-primary">Rs. {total.toFixed(2)}</span>
                </div>
              </div>

              <Button
                onClick={handlePlaceOrder}
                disabled={ordering}
                className="w-full mt-6 bg-primary text-black hover:bg-primary/90 rounded-none uppercase tracking-widest text-xs h-12"
              >
                {ordering ? "Placing Order..." : "Place Order"}
              </Button>

              <Button
                onClick={handleWhatsAppOrder}
                variant="outline"
                className="w-full mt-3 border-green-500 text-green-500 hover:bg-green-500 hover:text-black rounded-none uppercase tracking-widest text-xs h-12"
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                Order via WhatsApp
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
