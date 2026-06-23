import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { User, Package, MapPin, Star, LogOut, Edit2, Check } from "lucide-react";
import { useGetUserOrders, useUpdateUser, getGetUserOrdersQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { SEO } from "@/components/SEO";
import { useToast } from "@/hooks/use-toast";

const STATUS_COLORS: Record<string, string> = {
  received: "text-blue-400 bg-blue-400/10",
  preparing: "text-yellow-400 bg-yellow-400/10",
  ready: "text-green-400 bg-green-400/10",
  out_for_delivery: "text-orange-400 bg-orange-400/10",
  delivered: "text-primary bg-primary/10",
  cancelled: "text-red-400 bg-red-400/10",
};

const TABS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "orders", label: "Orders", icon: Package },
  { id: "rewards", label: "Rewards", icon: Star },
];

export default function AccountPage() {
  const { user, logout, setUser, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("profile");
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(user?.name ?? "");
  const [editPhone, setEditPhone] = useState(user?.phone ?? "");

  const { data: orders, isLoading: loadingOrders } = useGetUserOrders(user?.id ?? 0, {
    query: { queryKey: getGetUserOrdersQueryKey(user?.id ?? 0), enabled: !!user?.id },
  });
  const { mutate: updateUser, isPending: updating } = useUpdateUser();

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen bg-background pt-28 pb-20 flex items-center justify-center">
        <SEO title="My Account" />
        <div className="text-center">
          <User className="w-14 h-14 mx-auto mb-4 text-muted-foreground opacity-30" />
          <h2 className="font-serif text-2xl text-foreground mb-2">Please login</h2>
          <p className="text-muted-foreground mb-6">You need to be logged in to view your account.</p>
          <Button onClick={() => navigate("/login")} className="bg-primary text-black hover:bg-primary/90 rounded-none uppercase tracking-widest text-xs px-8 h-12">
            Login
          </Button>
        </div>
      </div>
    );
  }

  const handleSave = () => {
    updateUser(
      { id: user.id, data: { name: editName, phone: editPhone } },
      {
        onSuccess: (updated) => {
          setUser(updated);
          setEditing(false);
          toast({ title: "Profile updated!" });
        },
        onError: () => toast({ title: "Update failed", variant: "destructive" }),
      }
    );
  };

  return (
    <div className="min-h-screen bg-background pt-24 pb-20">
      <SEO title="My Account" />
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center">
              <User className="w-7 h-7 text-primary" />
            </div>
            <div>
              <h1 className="font-serif text-2xl text-foreground">{user.name}</h1>
              <p className="text-muted-foreground text-sm">{user.email}</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => { logout(); navigate("/"); }}
            className="border-red-500/50 text-red-400 hover:bg-red-500/10 text-xs"
          >
            <LogOut className="w-3.5 h-3.5 mr-1.5" />
            Logout
          </Button>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-1 bg-card border border-border rounded-xl p-1 mb-6">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.id ? "bg-primary text-black" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Profile Tab */}
        {activeTab === "profile" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-card border border-border rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-xl text-foreground">Profile Details</h2>
              <Button variant="outline" size="sm" onClick={() => setEditing(!editing)} className="text-xs">
                <Edit2 className="w-3.5 h-3.5 mr-1.5" />
                {editing ? "Cancel" : "Edit"}
              </Button>
            </div>
            <div className="space-y-4">
              {editing ? (
                <>
                  <div>
                    <label className="text-xs text-muted-foreground uppercase tracking-widest block mb-1.5">Name</label>
                    <Input value={editName} onChange={(e) => setEditName(e.target.value)} className="bg-background" />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground uppercase tracking-widest block mb-1.5">Phone</label>
                    <Input value={editPhone} onChange={(e) => setEditPhone(e.target.value)} className="bg-background" />
                  </div>
                  <Button onClick={handleSave} disabled={updating} className="bg-primary text-black hover:bg-primary/90 text-xs">
                    <Check className="w-3.5 h-3.5 mr-1.5" />
                    Save Changes
                  </Button>
                </>
              ) : (
                <>
                  {[{ label: "Name", value: user.name }, { label: "Email", value: user.email }, { label: "Phone", value: user.phone }, { label: "Member Since", value: new Date(user.createdAt).toLocaleDateString("en-IN") }].map((f) => (
                    <div key={f.label} className="flex flex-col md:flex-row md:items-center gap-1 py-3 border-b border-border last:border-0">
                      <span className="text-xs text-muted-foreground uppercase tracking-widest w-32">{f.label}</span>
                      <span className="text-foreground">{f.value}</span>
                    </div>
                  ))}
                </>
              )}
            </div>
          </motion.div>
        )}

        {/* Orders Tab */}
        {activeTab === "orders" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {loadingOrders ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
              </div>
            ) : !orders?.length ? (
              <div className="text-center py-20 text-muted-foreground bg-card border border-border rounded-2xl">
                <Package className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p className="mb-4">No orders yet.</p>
                <Button onClick={() => navigate("/menu")} className="bg-primary text-black hover:bg-primary/90 text-xs rounded-none uppercase tracking-widest px-6 h-10">
                  Order Now
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div key={order.id} className="bg-card border border-border rounded-2xl p-5 cursor-pointer hover:border-primary/50 transition-colors" onClick={() => navigate(`/order/${order.id}`)}>
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <span className="font-medium text-foreground">Order #{order.id}</span>
                        <p className="text-xs text-muted-foreground mt-0.5">{new Date(order.createdAt).toLocaleString("en-IN")}</p>
                      </div>
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${STATUS_COLORS[order.status] ?? "text-muted-foreground bg-muted"}`}>
                        {order.status.replace(/_/g, " ")}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      {(order.items as Array<{ name: string; quantity: number }>).map((i) => `${i.name} x${i.quantity}`).join(", ")}
                    </p>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-muted-foreground">{order.paymentMethod.toUpperCase()}</span>
                      <span className="text-primary font-semibold">Rs. {order.total.toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Rewards Tab */}
        {activeTab === "rewards" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-card border border-border rounded-2xl p-6">
            <h2 className="font-serif text-xl text-foreground mb-5">Loyalty Rewards</h2>
            <div className="text-center py-8 mb-6">
              <div className="w-20 h-20 rounded-full bg-primary/10 border-2 border-primary flex items-center justify-center mx-auto mb-3">
                <Star className="w-10 h-10 text-primary" />
              </div>
              <span className="text-5xl font-bold text-primary">{user.loyaltyPoints}</span>
              <p className="text-muted-foreground mt-1">Total Points Earned</p>
              <p className="text-sm text-muted-foreground mt-1">Rs. {Math.floor(user.loyaltyPoints / 100) * 50} redeemable value</p>
            </div>
            <div className="bg-background border border-border rounded-xl p-4 space-y-3">
              {[
                { label: "Points earned", value: `${user.loyaltyPoints} pts` },
                { label: "Points value", value: `Rs. ${Math.floor(user.loyaltyPoints / 100) * 50}` },
                { label: "Earning rate", value: "1 point per Rs. 10 spent" },
                { label: "Redemption", value: "100 points = Rs. 50 off" },
              ].map((row) => (
                <div key={row.label} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{row.label}</span>
                  <span className="text-foreground font-medium">{row.value}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
