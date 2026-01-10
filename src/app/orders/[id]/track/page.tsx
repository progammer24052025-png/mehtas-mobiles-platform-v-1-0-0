"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { 
  Truck, 
  MapPin, 
  User, 
  ShieldCheck, 
  Package, 
  Navigation,
  Loader2,
  Clock,
  Phone,
  ExternalLink,
  Map as MapIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { getOrderById } from "@/lib/firestore";
import { Order } from "@/lib/types";
import { db } from "@/lib/firebase";
import { ref, onValue, off } from "firebase/database";

declare global {
  interface Window {
    google: any;
    initMap: () => void;
  }
}

export default function TrackingPage() {
  const { id } = useParams();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [driverLocation, setDriverLocation] = useState<{ lat: number, lng: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const mapRef = useRef<HTMLDivElement>(null);
  const googleMapRef = useRef<any>(null);
  const driverMarkerRef = useRef<any>(null);
  const customerMarkerRef = useRef<any>(null);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const orderData = await getOrderById(id as string);
        if (orderData) {
          setOrder(orderData);
        } else {
          toast.error("Order not found");
          router.push("/orders");
        }
      } catch (error) {
        console.error("Fetch order error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id, router]);

  useEffect(() => {
    if (!id || !db) return;

    const locationRef = ref(db, `orders/${id}/driverLocation`);
    const unsubscribe = onValue(locationRef, (snapshot) => {
      if (snapshot.exists()) {
        const loc = snapshot.val();
        setDriverLocation(loc);
        updateMapMarkers(loc);
      }
    });

    return () => off(locationRef, "value", unsubscribe);
  }, [id]);

  const updateMapMarkers = (loc: { lat: number, lng: number }) => {
    if (driverMarkerRef.current && window.google) {
      driverMarkerRef.current.setPosition(new window.google.maps.LatLng(loc.lat, loc.lng));
      
      // Auto-pan if markers are visible
      if (googleMapRef.current) {
        const bounds = new window.google.maps.LatLngBounds();
        bounds.extend(driverMarkerRef.current.getPosition());
        if (customerMarkerRef.current) {
          bounds.extend(customerMarkerRef.current.getPosition());
        }
        googleMapRef.current.fitBounds(bounds, { padding: 50 });
      }
    }
  };

  useEffect(() => {
    if (!loading && order && mapRef.current && !googleMapRef.current) {
      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
      if (!apiKey) {
        console.warn("Google Maps API Key missing. Showing fallback view.");
        return;
      }

      const script = document.createElement("script");
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&callback=initMap`;
      script.async = true;
      script.defer = true;
      window.initMap = () => {
        const mapOptions = {
          zoom: 15,
          center: { lat: 22.3072, lng: 73.1812 }, // Vadodara default
          styles: [
            {
              "elementType": "geometry",
              "stylers": [{ "color": "#242f3e" }]
            },
            {
              "elementType": "labels.text.stroke",
              "stylers": [{ "color": "#242f3e" }]
            },
            {
              "elementType": "labels.text.fill",
              "stylers": [{ "color": "#746855" }]
            },
            // ... more dark styles can be added
          ],
          disableDefaultUI: true,
          zoomControl: true,
        };
        
        const map = new window.google.maps.Map(mapRef.current, mapOptions);
        googleMapRef.current = map;

        // Customer Marker
        if (order.shippingLocation) {
          customerMarkerRef.current = new window.google.maps.Marker({
            position: { lat: order.shippingLocation.lat, lng: order.shippingLocation.lng },
            map: map,
            title: "Delivery Location",
            icon: {
              path: window.google.maps.SymbolPath.BACKWARD_CLOSED_ARROW,
              scale: 8,
              fillColor: "#ef4444",
              fillOpacity: 1,
              strokeWeight: 2,
              strokeColor: "#ffffff",
            }
          });
        }

        // Initial Driver Marker if location exists
        if (driverLocation) {
          driverMarkerRef.current = new window.google.maps.Marker({
            position: { lat: driverLocation.lat, lng: driverLocation.lng },
            map: map,
            title: "Driver Location",
            icon: {
              path: window.google.maps.SymbolPath.CIRCLE,
              scale: 10,
              fillColor: "#3b82f6",
              fillOpacity: 1,
              strokeWeight: 2,
              strokeColor: "#ffffff",
            }
          });

          const bounds = new window.google.maps.LatLngBounds();
          bounds.extend(driverMarkerRef.current.getPosition());
          if (customerMarkerRef.current) {
            bounds.extend(customerMarkerRef.current.getPosition());
          }
          map.fitBounds(bounds, { padding: 50 });
        }
      };
      document.head.appendChild(script);
    }
  }, [loading, order]);

  if (loading) {
    return (
      <div className="min-h-screen bg-mesh flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
      </div>
    );
  }

  if (!order) return null;

  const destination = order.shippingLocation 
    ? `${order.shippingLocation.lat},${order.shippingLocation.lng}`
    : `${order.shippingAddress.addressLine1}, ${order.shippingAddress.city}`;

  const origin = driverLocation 
    ? `${driverLocation.lat},${driverLocation.lng}`
    : "";

  const googleMapsUrl = origin 
    ? `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${encodeURIComponent(destination)}&travelmode=driving`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination)}`;

  return (
    <div className="min-h-screen bg-mesh pb-20">
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold mb-1">Track Delivery</h1>
            <p className="text-muted-foreground">Order #{order.orderNumber}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="gap-2" asChild>
              <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer">
                <MapIcon className="w-4 h-4" />
                View on Google Maps
                <ExternalLink className="w-3 h-3 ml-1" />
              </a>
            </Button>
            <Badge variant="outline" className="w-fit text-blue-400 bg-blue-400/10 border-blue-400/20 text-sm px-4 py-1">
              {order.status === "out_for_delivery" ? "Out for Delivery" : order.status}
            </Badge>
          </div>
        </div>

        {/* Live Map */}
        <Card className="bg-card/50 backdrop-blur-md border-border overflow-hidden h-[450px] relative">
          <div ref={mapRef} className="w-full h-full bg-slate-900/50 flex items-center justify-center">
            {!process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY && (
              <div className="relative w-full h-full">
                {/* Background "Map" Pattern */}
                <div className="absolute inset-0 opacity-20" style={{ 
                  backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)", 
                  backgroundSize: "20px 20px" 
                }} />
                
                <div className="relative w-full h-full">
                  {/* Destination Pin */}
                  {order.shippingLocation && (
                    <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2">
                      <div className="relative">
                        <div className="absolute inset-0 bg-red-500/20 rounded-full animate-ping scale-150" />
                        <MapPin className="w-8 h-8 text-red-500 relative z-10" />
                        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 bg-background border border-border rounded-lg px-2 py-1 text-xs whitespace-nowrap">
                          Delivery Address
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Driver Pin */}
                  {driverLocation ? (
                    <motion.div 
                      initial={false}
                      animate={{ 
                        top: `${40 + (Math.sin(Date.now() / 5000) * 10)}%`, 
                        left: `${60 + (Math.cos(Date.now() / 5000) * 10)}%` 
                      }}
                      className="absolute -translate-x-1/2 -translate-y-1/2"
                    >
                      <div className="relative">
                        <div className="absolute inset-0 bg-blue-500/20 rounded-full animate-pulse scale-150" />
                        <Truck className="w-8 h-8 text-blue-400 relative z-10" />
                        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 bg-blue-500 text-white rounded-lg px-2 py-1 text-xs whitespace-nowrap font-bold">
                          Driver (Live)
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm">
                      Waiting for driver to share location...
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
          
          <div className="absolute bottom-4 left-4 right-4 flex gap-4">
            <div className="flex-1 bg-background/80 backdrop-blur-md border border-border p-3 rounded-xl flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                <Navigation className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Estimated Delivery</p>
                <p className="font-bold">15 - 20 mins</p>
              </div>
            </div>
            {driverLocation && (
              <div className="hidden sm:flex flex-1 bg-background/80 backdrop-blur-md border border-border p-3 rounded-xl items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Driver Status</p>
                  <p className="font-bold">In Transit</p>
                </div>
              </div>
            )}
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-card/50 backdrop-blur-md border-border">
            <CardHeader className="p-4">
              <CardTitle className="text-sm flex items-center gap-2">
                <User className="w-4 h-4 text-purple-400" />
                Delivery Agent
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold">{order.driverName || "Assigning Agent..."}</p>
                  <p className="text-sm text-muted-foreground">Mehta Mobiles Delivery Team</p>
                </div>
                <Button size="icon" variant="outline" className="rounded-full" asChild>
                  <a href="tel:+919876543210">
                    <Phone className="w-4 h-4" />
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur-md border-border">
            <CardHeader className="p-4">
              <CardTitle className="text-sm flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-green-400" />
                Secure Delivery
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <p className="text-sm text-muted-foreground mb-2">
                Share this OTP with the driver only when you receive your package:
              </p>
              <div className="bg-secondary/50 rounded-lg p-3 text-center border border-border border-dashed">
                <span className="text-2xl font-mono font-bold tracking-widest text-foreground">
                  {order.deliveryOTP || "******"}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-card/50 backdrop-blur-md border-border">
          <CardHeader className="p-4">
            <CardTitle className="text-sm flex items-center gap-2">
              <Package className="w-4 h-4 text-purple-400" />
              Order Items
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0 space-y-3">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{item.quantity}x {item.productName}</span>
                <span className="font-medium">{item.variantName}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
