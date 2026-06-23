import { useState } from "react";
import { motion } from "framer-motion";
import {
  LayoutDashboard, ShoppingBag, Calendar, UtensilsCrossed, Users, Tag, TrendingUp, ChevronRight, RefreshCw
} from "lucide-react";
import {
  useGetAdminDashboard, useGetOrderStats, useListOrders, useUpdateOrderStatus,
  useListReservations, useUpdateReservation, useListMenuItems, useListUsers,
  useGetRevenueStats, useListOffers, getGetAdminDashboardQueryKey, getListOrdersQueryKey
} from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth-context";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { SEO } from "@/components/SEO";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";

const TABS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "orders", label: "Orders", icon: ShoppingBag },
  { id: "reservations", label: "Reservations", icon: Calendar },
  { id: "menu", label: "Menu", icon: UtensilsCrossed },
  { id: "customers", label: "Customers", icon: Users },
];

const STATUS_LABELS = ["received", "preparing", "ready", "out_for_delivery", "delivered", "cancelled"];

export default function AdminPage() {
  const { user, isAdmin } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState("dashboard");

  const { data: dashboard, isLoading: loadingDash } = useGetAdminDashboard();
  const { data: revenue } = useGetRevenueStats();
  const { data: orders, isLoading: loadingOrders } = useListOrders({});
  const { data: reservations } = useListReservations({});
  const { data: menuItems } = useListMenuItems({});
  const { data: users } = useListUsers();
  const { mutate: updateStatus } = useUpdateOrderStatus();
  const { mutate: updateRes } = useUpdateReservation();

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-background pt-28 pb-20 flex items-center justify-center">
        <SEO title="Admin" />
        <div className="text-center">
          <h2 className="font-serif text-2xl text-foreground mb-2">Access Denied</h2>
          <p className="text-muted-foreground mb-6">You need admin access to view this page.</p>
          <Button onClick={() => navigate("/login")} className="bg-primary text-black hover:bg-primary/90 text-xs rounded-none uppercase tracking-widest px-8 h-12">
            Login as Admin
          </Button>
        </div>
      </div>
    );
  }

  const handleStatusChange = (orderId: number, status: string) => {
    updateStatus(
      { id: orderId, data: { status } },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListOrdersQueryKey({}) });
          toast({ title: "Order status updated" });
        },
      }
    );
  };

  const handleResStatus = (resId: number, status: string) => {
    updateRes({ id: resId, data: { status } }, { onSuccess: () => toast({ title: "Reservation updated" }) });
  };

  const statCards = dashboard
    ? [
        { label: "Today's Orders", value: dashboard.todayOrders, icon: ShoppingBag, color: "text-blue-400" },
        { label: "Today's Revenue", value: `Rs. ${dashboard.todayRevenue.toFixed(0)}`, icon: TrendingUp, color: "text-primary" },
        { label: "Total Customers", value: dashboard.totalCustomers, icon: Users, color: "text-purple-400" },
        { label: "Pending Orders", value: dashboard.pendingOrders, icon: RefreshCw, color: "text-orange-400" },
      ]
    : [];

  return (
    <div className="min-h-screen bg-background pt-24 pb-20">
      <SEO title="Admin Dashboard" />
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <p className="text-primary text-xs tracking-widest uppercase mb-1">Sri Krishna Grand</p>
          <h1 className="font-serif text-3xl text-foreground">Admin Dashboard</h1>
        </motion.div>

        {/* Tab Nav */}
        <div className="flex gap-1 bg-card border border-border rounded-xl p-1 mb-6 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-shrink-0 flex items-center gap-2 py-2.5 px-4 rounded-lg text-xs font-medium transition-all uppercase tracking-widest ${
                activeTab === tab.id ? "bg-primary text-black" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Dashboard Tab */}
        {activeTab === "dashboard" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {loadingDash ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {statCards.map((s) => (
                  <div key={s.label} className="bg-card border border-border rounded-2xl p-5">
                    <div className="flex items-start justify-between mb-3">
                      <s.icon className={`w-5 h-5 ${s.color}`} />
                    </div>
                    <div className={`text-2xl font-bold ${s.color} mb-1`}>{s.value}</div>
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Revenue Chart */}
            {revenue && revenue.length > 0 && (
              <div className="bg-card border border-border rounded-2xl p-6 mb-6">
                <h2 className="font-serif text-lg text-foreground mb-4">Revenue (Last 30 Days)</h2>
                <ResponsiveContainer width="100%" height={250}>
                  <AreaChart data={revenue}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                    <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }}
                      labelStyle={{ color: "hsl(var(--foreground))" }}
                    />
                    <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" fill="url(#revGrad)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Popular Items */}
            {dashboard?.popularItems && dashboard.popularItems.length > 0 && (
              <div className="bg-card border border-border rounded-2xl p-6">
                <h2 className="font-serif text-lg text-foreground mb-4">Popular Items</h2>
                <div className="space-y-3">
                  {dashboard.popularItems.map((item) => (
                    <div key={item.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                      <div className="flex items-center gap-3">
                        <span className={`w-2 h-2 rounded-full ${item.isVeg ? "bg-green-500" : "bg-red-500"}`} />
                        <span className="text-sm text-foreground">{item.name}</span>
                        <Badge className="bg-primary/10 text-primary text-[10px] rounded-sm">Bestseller</Badge>
                      </div>
                      <span className="text-primary text-sm font-medium">Rs. {item.price}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Orders Tab */}
        {activeTab === "orders" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {loadingOrders ? (
              <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
            ) : (
              <div className="bg-card border border-border rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        {["ID", "Customer", "Items", "Total", "Status", "Action"].map((h) => (
                          <th key={h} className="text-left py-3 px-4 text-xs text-muted-foreground uppercase tracking-widest font-medium">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {orders?.slice(0, 50).reverse().map((order) => (
                        <tr key={order.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                          <td className="py-3 px-4 text-primary font-medium">#{order.id}</td>
                          <td className="py-3 px-4">
                            <div className="text-foreground">{order.customerName}</div>
                            <div className="text-muted-foreground text-xs">{order.customerPhone}</div>
                          </td>
                          <td className="py-3 px-4 text-muted-foreground text-xs max-w-[200px] truncate">
                            {(order.items as Array<{ name: string; quantity: number }>).map((i) => `${i.name}x${i.quantity}`).join(", ")}
                          </td>
                          <td className="py-3 px-4 text-foreground font-medium">Rs. {order.total.toFixed(0)}</td>
                          <td className="py-3 px-4">
                            <span className="capitalize text-xs bg-muted px-2 py-1 rounded-full">{order.status.replace(/_/g, " ")}</span>
                          </td>
                          <td className="py-3 px-4">
                            <select
                              value={order.status}
                              onChange={(e) => handleStatusChange(order.id, e.target.value)}
                              className="bg-background border border-border rounded-md px-2 py-1 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                            >
                              {STATUS_LABELS.map((s) => (
                                <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Reservations Tab */}
        {activeTab === "reservations" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      {["ID", "Name", "Phone", "Date & Time", "Guests", "Status", "Action"].map((h) => (
                        <th key={h} className="text-left py-3 px-4 text-xs text-muted-foreground uppercase tracking-widest font-medium">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {reservations?.slice().reverse().map((res) => (
                      <tr key={res.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                        <td className="py-3 px-4 text-primary">#{res.id}</td>
                        <td className="py-3 px-4 text-foreground">{res.name}</td>
                        <td className="py-3 px-4 text-muted-foreground">{res.phone}</td>
                        <td className="py-3 px-4 text-foreground">{res.date} {res.time}</td>
                        <td className="py-3 px-4 text-foreground">{res.guests}</td>
                        <td className="py-3 px-4">
                          <span className="capitalize text-xs bg-muted px-2 py-1 rounded-full">{res.status}</span>
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={res.status}
                            onChange={(e) => handleResStatus(res.id, e.target.value)}
                            className="bg-background border border-border rounded-md px-2 py-1 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                          >
                            {["pending", "confirmed", "cancelled", "completed"].map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!reservations?.length && (
                  <div className="py-12 text-center text-muted-foreground">No reservations yet.</div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* Menu Tab */}
        {activeTab === "menu" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      {["Name", "Category", "Price", "Type", "Status"].map((h) => (
                        <th key={h} className="text-left py-3 px-4 text-xs text-muted-foreground uppercase tracking-widest font-medium">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {menuItems?.map((item) => (
                      <tr key={item.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                        <td className="py-3 px-4">
                          <div className="text-foreground font-medium">{item.name}</div>
                          {item.isBestseller && <span className="text-[10px] text-primary">Bestseller</span>}
                        </td>
                        <td className="py-3 px-4 text-muted-foreground">{item.categoryName}</td>
                        <td className="py-3 px-4 text-primary font-medium">Rs. {item.price}</td>
                        <td className="py-3 px-4">
                          <span className={`text-xs font-medium ${item.isVeg ? "text-green-400" : "text-red-400"}`}>
                            {item.isVeg ? "Veg" : "Non-Veg"}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`text-xs ${item.isAvailable ? "text-green-400" : "text-muted-foreground"}`}>
                            {item.isAvailable ? "Available" : "Unavailable"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* Customers Tab */}
        {activeTab === "customers" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      {["ID", "Name", "Email", "Phone", "Role", "Loyalty Points", "Joined"].map((h) => (
                        <th key={h} className="text-left py-3 px-4 text-xs text-muted-foreground uppercase tracking-widest font-medium">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {users?.map((u) => (
                      <tr key={u.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                        <td className="py-3 px-4 text-muted-foreground">{u.id}</td>
                        <td className="py-3 px-4 text-foreground font-medium">{u.name}</td>
                        <td className="py-3 px-4 text-muted-foreground">{u.email}</td>
                        <td className="py-3 px-4 text-muted-foreground">{u.phone}</td>
                        <td className="py-3 px-4">
                          <Badge className={`text-[10px] ${u.role === "admin" ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"}`}>
                            {u.role}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-primary">{u.loyaltyPoints}</td>
                        <td className="py-3 px-4 text-muted-foreground text-xs">{new Date(u.createdAt).toLocaleDateString("en-IN")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!users?.length && (
                  <div className="py-12 text-center text-muted-foreground">No customers yet.</div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
