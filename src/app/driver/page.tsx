"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Truck, 
  MapPin, 
  Phone, 
  Package, 
  CheckCircle2, 
  Clock, 
  ChevronRight,
  Navigation,
  ExternalLink,
  AlertCircle,
  RefreshCcw,
  User,
  MoreVertical,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { getInHouseOrders, acceptOrder, completeDelivery, updateDriverLocation } from "@/lib/firestore";
import { sendOTPEmail } from "@/app/actions/emails";
import { Order, OrderStatus } from "@/lib/types";
import { formatPrice } from "@/lib/data";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";

export default function DriverPage() {
  const { user, userProfile, loading: authLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
    const ordersRef = useRef<Order[]>([]);
    const watchIdRef = useRef<number | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("available");
  
  const [showOTPDialog, setShowOTPDialog] = useState(false);
  const [otpValue, setOtpValue] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<{lat: number, lng: number} | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);

  const startWatching = (highAccuracy: boolean = true) => {
    console.log(`Starting geolocation watch (highAccuracy: ${highAccuracy})...`);
    
    if (watchIdRef.current !== undefined) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCurrentLocation({ lat: latitude, lng: longitude });
        setLocationError(null);
        
        const currentOrders = ordersRef.current;
        const activeOrders = currentOrders.filter(o => o.status === "out_for_delivery" && o.driverId === user?.uid);
        activeOrders.forEach(order => {
          updateDriverLocation(order.id, latitude, longitude);
        });
      },
      (error) => {
        const errorMessage = error.message || "Unknown geolocation error";
        console.error(`Geolocation error (code: ${error.code}, highAccuracy: ${highAccuracy}): ${errorMessage}`);
        
        const message = error.code === 1 
          ? "Location permission denied" 
          : error.code === 2
          ? "Position unavailable"
          : error.code === 3
          ? "Location request timed out"
          : errorMessage;
        
        if (highAccuracy && (error.code === 3 || error.code === 2)) {
          console.log("Retrying without high accuracy...");
          startWatching(false);
          setLocationError(`${message}. Using low accuracy...`);
        } else {
          setLocationError(message);
        }
      },
      { 
        enableHighAccuracy: highAccuracy, 
        timeout: highAccuracy ? 15000 : 30000,
        maximumAge: 60000 
      }
    );
  };

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const allInHouse = await getInHouseOrders();
      setOrders(allInHouse);
      ordersRef.current = allInHouse;
    } catch (error) {
      toast.error("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    startWatching(true);

    return () => {
      if (watchIdRef.current !== undefined) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = undefined;
      }
    };
  }, [user]); // Only restart if user changes

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push("/auth/signin?redirect=/driver");
      } else if (userProfile && userProfile.role !== "delivery_agent" && userProfile.role !== "admin") {
        toast.error("Access denied. Delivery agent privileges required.");
        router.push("/");
      } else {
        fetchOrders();
      }
    }
  }, [user, userProfile, authLoading, router]);

  if (authLoading || loading || !userProfile || (userProfile.role !== "delivery_agent" && userProfile.role !== "admin")) {
    return (
      <div className="min-h-screen bg-mesh flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <RefreshCcw className="w-8 h-8 animate-spin text-purple-500" />
          <p className="text-muted-foreground font-medium">Verifying driver credentials...</p>
        </div>
      </div>
    );
  }

  const handleAcceptOrder = async (orderId: string) => {
    if (!user) return;
    
    setSelectedOrderId(orderId);
    setIsProcessing(true);
    try {
      // Force request location permission if not already available
      if (!currentLocation) {
        toast.info("Requesting live location permission...");
        await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              const { latitude, longitude } = position.coords;
              setCurrentLocation({ lat: latitude, lng: longitude });
              // Also start the continuous watch
              startWatching(true);
              resolve(position);
            },
            (error) => {
              console.error("Location error during acceptance:", error);
              reject(error);
            },
            { enableHighAccuracy: true, timeout: 10000 }
          );
        });
      }

      await acceptOrder(orderId, user.uid, user.displayName || "Driver");
      toast.success("Order accepted! Customer notified via email.");
      fetchOrders();
    } catch (error: any) {
      console.error("Accept error:", error);
      let message = "Failed to accept order";
      if (error.code === 1) {
        message = "Location permission denied. GPS is required to accept orders.";
      } else if (error.code === 3) {
        message = "Location request timed out. Please ensure you are in an open area.";
      }
      toast.error(message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSendOTP = async (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    try {
      const res = await sendOTPEmail(order.shippingAddress.email, order.deliveryOTP!, order.orderNumber);
      if (res.success) {
        toast.success("OTP sent to customer's email!");
      } else {
        toast.error("Failed to send OTP email");
      }
    } catch (error) {
      toast.error("An error occurred while sending OTP");
    }
  };

  const handleOpenOTPDialog = (orderId: string) => {
    setSelectedOrderId(orderId);
    setShowOTPDialog(true);
  };

  const handleCompleteDelivery = async () => {
    if (!selectedOrderId) return;
    
    const order = orders.find(o => o.id === selectedOrderId);
    // Note: deliveryOTP might be stored as a string or number in Firebase
    if (String(order?.deliveryOTP) !== otpValue) {
      toast.error("Invalid delivery OTP. Please ask the customer for the correct code.");
      return;
    }

    setIsProcessing(true);
    try {
      await completeDelivery(selectedOrderId);
      toast.success("Delivery completed successfully!");
      setShowOTPDialog(false);
      setOtpValue("");
      fetchOrders();
    } catch (error) {
      toast.error("Failed to complete delivery");
    } finally {
      setIsProcessing(false);
    }
  };

  const availableOrders = orders.filter(o => o.status === "pending" || o.status === "confirmed");
  const myActiveOrders = orders.filter(o => o.status === "out_for_delivery" && o.driverId === user?.uid);
  const completedOrders = orders.filter(o => o.status === "delivered" && o.driverId === user?.uid);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-mesh flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <RefreshCcw className="w-8 h-8 animate-spin text-purple-500" />
          <p className="text-muted-foreground font-medium">Loading driver dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-mesh pb-20">
      {/* Driver Header */}
      <div className="bg-card/50 backdrop-blur-md border-b border-border sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
              <Truck className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h1 className="font-bold">Driver Dashboard</h1>
              <div className="flex items-center gap-2">
                <p className="text-xs text-muted-foreground">In-house Deliveries - Vadodara</p>
                <div className="flex items-center gap-1.5">
                  <div className={`w-2 h-2 rounded-full ${currentLocation ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                  <span className="text-[10px] uppercase font-bold tracking-wider opacity-70">
                    {currentLocation ? 'Location Active' : locationError ? 'Location Error' : 'Seeking Location...'}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={fetchOrders}>
            <RefreshCcw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Stats Summary */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="bg-card/30 backdrop-blur-sm border-border">
            <CardContent className="p-4 flex flex-col items-center justify-center text-center">
              <Package className="w-5 h-5 text-purple-400 mb-2" />
              <p className="text-2xl font-bold">{availableOrders.length}</p>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Available</p>
            </CardContent>
          </Card>
          <Card className="bg-card/30 backdrop-blur-sm border-border">
            <CardContent className="p-4 flex flex-col items-center justify-center text-center">
              <Clock className="w-5 h-5 text-blue-400 mb-2" />
              <p className="text-2xl font-bold">{myActiveOrders.length}</p>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Active</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="available" value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 h-12 bg-card/50 backdrop-blur-md p-1">
            <TabsTrigger value="available" className="rounded-lg data-[state=active]:bg-purple-500/20 data-[state=active]:text-purple-400">
              Available
            </TabsTrigger>
            <TabsTrigger value="active" className="rounded-lg data-[state=active]:bg-blue-500/20 data-[state=active]:text-blue-400">
              Active
            </TabsTrigger>
            <TabsTrigger value="completed" className="rounded-lg data-[state=active]:bg-green-500/20 data-[state=active]:text-green-400">
              History
            </TabsTrigger>
          </TabsList>

          <div className="mt-6">
            <TabsContent value="available" className="space-y-4">
              {availableOrders.length === 0 ? (
                <EmptyState icon={Package} title="No available orders" description="New orders in Vadodara will appear here." />
              ) : (
                availableOrders.map(order => (
                  <OrderCard 
                    key={order.id} 
                    order={order} 
                    actionLabel="Accept Order" 
                    onAction={() => handleAcceptOrder(order.id)}
                    isLoading={isProcessing && selectedOrderId === order.id}
                    type="available"
                  />
                ))
              )}
            </TabsContent>

            <TabsContent value="active" className="space-y-4">
              {myActiveOrders.length === 0 ? (
                <EmptyState icon={Navigation} title="No active deliveries" description="Accept an order from the available list to start." />
              ) : (
                myActiveOrders.map(order => (
                    <OrderCard 
                      key={order.id} 
                      order={order} 
                      actionLabel="Verify OTP to Deliver" 
                      onAction={() => handleOpenOTPDialog(order.id)}
                      onSendOTP={() => handleSendOTP(order.id)}
                      isLoading={isProcessing && selectedOrderId === order.id}
                      type="active"
                    />
                ))
              )}
            </TabsContent>

            <TabsContent value="completed" className="space-y-4">
              {completedOrders.length === 0 ? (
                <EmptyState icon={CheckCircle2} title="No completed deliveries" description="Your delivery history will show up here." />
              ) : (
                completedOrders.map(order => (
                  <OrderCard 
                    key={order.id} 
                    order={order} 
                    type="completed"
                  />
                ))
              )}
            </TabsContent>
          </div>
        </Tabs>
      </div>

      <Dialog open={showOTPDialog} onOpenChange={setShowOTPDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Complete Delivery</DialogTitle>
            <DialogDescription>
              Please enter the 6-digit OTP provided by the customer to confirm delivery.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center justify-center space-y-4 py-4">
            <InputOTP
              maxLength={6}
              value={otpValue}
              onChange={(value) => setOtpValue(value)}
            >
              <InputOTPGroup>
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
                <InputOTPSlot index={2} />
                <InputOTPSlot index={3} />
                <InputOTPSlot index={4} />
                <InputOTPSlot index={5} />
              </InputOTPGroup>
            </InputOTP>
            <Button
              onClick={handleCompleteDelivery}
              className="w-full bg-green-500 hover:bg-green-600"
              disabled={otpValue.length !== 6 || isProcessing}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Verifying...
                </>
              ) : (
                "Verify & Complete Delivery"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function OrderCard({ 
  order, 
  actionLabel, 
  onAction,
  onSendOTP,
  isLoading,
  type 
}: { 
  order: Order; 
  actionLabel?: string; 
  onAction?: () => void;
  onSendOTP?: () => void;
  isLoading?: boolean;
  type: "available" | "active" | "completed";
}) {
  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case "pending": return <Badge variant="outline" className="text-yellow-400 bg-yellow-400/10 border-yellow-400/20">Pending</Badge>;
      case "confirmed": return <Badge variant="outline" className="text-purple-400 bg-purple-400/10 border-purple-400/20">Confirmed</Badge>;
      case "out_for_delivery": return <Badge variant="outline" className="text-blue-400 bg-blue-400/10 border-blue-400/20">Out for Delivery</Badge>;
      case "delivered": return <Badge variant="outline" className="text-green-400 bg-green-400/10 border-green-400/20">Delivered</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  const destination = order.shippingLocation 
    ? `${order.shippingLocation.lat},${order.shippingLocation.lng}`
    : `${order.shippingAddress.addressLine1}, ${order.shippingAddress.addressLine2 || ""}, ${order.shippingAddress.city}, ${order.shippingAddress.postalCode}`;

  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}&travelmode=driving`;

  return (
    <Card className="bg-card/50 backdrop-blur-md border-border overflow-hidden hover:border-purple-500/50 transition-colors">
      <CardHeader className="p-4 pb-2">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-mono font-bold text-muted-foreground">{order.orderNumber}</p>
          {getStatusBadge(order.status)}
        </div>
        <CardTitle className="text-lg flex items-center gap-2">
          <User className="w-4 h-4 text-purple-400" />
          {order.shippingAddress.name}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-2 space-y-4">
        <div className="space-y-2">
          <div className="flex items-start gap-2 text-sm">
            <MapPin className="w-4 h-4 text-muted-foreground mt-1 flex-shrink-0" />
            <p className="text-muted-foreground line-clamp-2">
              {order.shippingAddress.addressLine1}, {order.shippingAddress.addressLine2 && `${order.shippingAddress.addressLine2}, `}
              {order.shippingAddress.city} - {order.shippingAddress.postalCode}
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Phone className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <a href={`tel:${order.shippingAddress.phone}`} className="text-blue-400 font-medium hover:underline">
              {order.shippingAddress.phone}
            </a>
          </div>
        </div>

        <div className="flex items-center justify-between text-sm py-2 border-y border-border/50">
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-muted-foreground" />
            <span>{order.items.length} items</span>
          </div>
          <p className="font-bold">{formatPrice(order.total)}</p>
        </div>

        <div className="flex gap-2">
            {type === "active" && (
              <Button variant="outline" size="sm" className="flex-1 gap-2 border-blue-500/30 text-blue-400" onClick={() => window.open(googleMapsUrl, "_blank")}>
                <Navigation className="w-4 h-4" />
                Navigate
              </Button>
            )}
            {type === "active" && onSendOTP && (
              <Button variant="outline" size="sm" className="flex-1 gap-2 border-orange-500/30 text-orange-400" onClick={onSendOTP}>
                <Clock className="w-4 h-4" />
                Send OTP
              </Button>
            )}
            {onAction && (
            <Button 
              className={`flex-1 ${type === 'active' ? 'bg-green-500 hover:bg-green-600' : ''}`} 
              onClick={onAction}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Processing...
                </>
              ) : (
                actionLabel
              )}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyState({ icon: Icon, title, description }: { icon: any; title: string; description: string }) {
  return (
    <div className="text-center py-12 px-6 rounded-2xl border border-dashed border-border bg-card/20">
      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
        <Icon className="w-8 h-8 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground max-w-xs mx-auto">{description}</p>
    </div>
  );
}
