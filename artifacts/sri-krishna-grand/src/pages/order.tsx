import { useParams } from "wouter";
import { motion } from "framer-motion";
import { CheckCircle2, Clock, ChefHat, Package, Truck, Star } from "lucide-react";
import { useGetOrder, getGetOrderQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { SEO } from "@/components/SEO";

const STATUS_STEPS = [
  { key: "received", label: "Order Received", icon: CheckCircle2, description: "We have received your order and are processing it." },
  { key: "preparing", label: "Preparing", icon: ChefHat, description: "Our chefs are crafting your meal with care." },
  { key: "ready", label: "Ready", icon: Package, description: "Your order is packed and ready." },
  { key: "out_for_delivery", label: "Out for Delivery", icon: Truck, description: "Your order is on its way to you." },
  { key: "delivered", label: "Delivered", icon: Star, description: "Enjoy your meal! Thank you for dining with us." },
];

export default function OrderPage() {
  const params = useParams<{ id: string }>();
  const orderId = parseInt(params.id);
  const { data: order, isLoading } = useGetOrder(orderId, { query: { queryKey: getGetOrderQueryKey(orderId), enabled: !!orderId, refetchInterval: 15000 } });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background pt-28 pb-20">
        <div className="container mx-auto px-4 max-w-2xl">
          <Skeleton className="h-10 w-64 mb-4" />
          <Skeleton className="h-6 w-48 mb-10" />
          <div className="space-y-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex gap-4">
                <Skeleton className="w-10 h-10 rounded-full flex-shrink-0" />
                <div className="flex-1">
                  <Skeleton className="h-5 w-36 mb-2" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-background pt-28 flex items-center justify-center">
        <p className="text-muted-foreground">Order not found.</p>
      </div>
    );
  }

  const currentStatusIdx = STATUS_STEPS.findIndex((s) => s.key === order.status);

  return (
    <div className="min-h-screen bg-background pt-28 pb-20">
      <SEO title={`Order #${order.id}`} />
      <div className="container mx-auto px-4 max-w-2xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          {/* Header */}
          <div className="text-center mb-10">
            <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-primary" />
            </div>
            <h1 className="font-serif text-3xl text-foreground mb-1">Order #{order.id}</h1>
            <p className="text-muted-foreground text-sm">
              Placed on {new Date(order.createdAt).toLocaleString("en-IN")}
            </p>
            {order.estimatedTime && order.status !== "delivered" && (
              <div className="inline-flex items-center gap-2 mt-3 bg-primary/10 border border-primary/30 rounded-full px-4 py-1.5 text-sm text-primary">
                <Clock className="w-4 h-4" />
                Estimated: {order.estimatedTime} minutes
              </div>
            )}
          </div>

          {/* Status Track */}
          <div className="bg-card border border-border rounded-2xl p-6 mb-6">
            <h2 className="font-serif text-lg text-foreground mb-6">Order Status</h2>
            {order.status === "cancelled" ? (
              <div className="text-center py-6">
                <p className="text-red-500 font-medium text-lg">Order Cancelled</p>
                <p className="text-muted-foreground text-sm mt-1">Please contact us for assistance.</p>
              </div>
            ) : (
              <div className="space-y-5">
                {STATUS_STEPS.map((step, idx) => {
                  const isCompleted = idx <= currentStatusIdx;
                  const isCurrent = idx === currentStatusIdx;
                  const Icon = step.icon;
                  return (
                    <div key={step.key} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                            isCompleted
                              ? "bg-primary border-primary"
                              : "bg-card border-border"
                          }`}
                        >
                          <Icon className={`w-5 h-5 ${isCompleted ? "text-black" : "text-muted-foreground"}`} />
                        </div>
                        {idx < STATUS_STEPS.length - 1 && (
                          <div className={`w-0.5 h-8 mt-1 ${idx < currentStatusIdx ? "bg-primary" : "bg-border"}`} />
                        )}
                      </div>
                      <div className="flex-1 pb-4">
                        <h3 className={`font-medium ${isCompleted ? "text-foreground" : "text-muted-foreground"}`}>
                          {step.label}
                          {isCurrent && <span className="ml-2 text-xs bg-primary/20 text-primary rounded-full px-2 py-0.5">Current</span>}
                        </h3>
                        <p className={`text-sm mt-0.5 ${isCompleted ? "text-muted-foreground" : "text-muted-foreground/50"}`}>
                          {step.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Order Details */}
          <div className="bg-card border border-border rounded-2xl p-6 mb-6">
            <h2 className="font-serif text-lg text-foreground mb-4">Order Details</h2>
            <div className="space-y-3">
              {(order.items as Array<{ name: string; price: number; quantity: number }>).map((item, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{item.name} x {item.quantity}</span>
                  <span className="text-foreground">Rs. {(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-border space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span><span>Rs. {order.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Delivery</span><span>Rs. {order.deliveryFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>GST</span><span>Rs. {order.gst.toFixed(2)}</span>
              </div>
              {(order.discount ?? 0) > 0 && (
                <div className="flex justify-between text-green-500">
                  <span>Discount</span><span>- Rs. {(order.discount ?? 0).toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-base pt-2 border-t border-border">
                <span className="font-serif">Total</span>
                <span className="text-primary">Rs. {order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Customer Info */}
          <div className="bg-card border border-border rounded-2xl p-6">
            <h2 className="font-serif text-lg text-foreground mb-4">Delivery Info</h2>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p><span className="text-foreground font-medium">Name:</span> {order.customerName}</p>
              <p><span className="text-foreground font-medium">Phone:</span> {order.customerPhone}</p>
              {order.deliveryAddress && <p><span className="text-foreground font-medium">Address:</span> {order.deliveryAddress}</p>}
              <p><span className="text-foreground font-medium">Payment:</span> {order.paymentMethod.toUpperCase()}</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
