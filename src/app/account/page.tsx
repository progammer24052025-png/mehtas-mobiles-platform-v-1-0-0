"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Edit2,
  Save,
  X,
  Plus,
  Trash2,
  Package,
  Heart,
  LogOut,
  Shield,
  ChevronRight,
  Camera,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import Link from "next/link";

const profileSchema = z.object({
  displayName: z.string().min(2, "Name must be at least 2 characters"),
  phoneNumber: z.string().optional(),
});

const addressSchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().min(10, "Valid phone number required"),
  addressLine1: z.string().min(5, "Address is required"),
  addressLine2: z.string().optional(),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  postalCode: z.string().min(5, "Valid postal code required"),
  country: z.string().min(2, "Country is required"),
});

type ProfileForm = z.infer<typeof profileSchema>;
type AddressForm = z.infer<typeof addressSchema>;

const indianStates = [
  "Andhra Pradesh", "Gujarat", "Karnataka", "Kerala", "Maharashtra",
  "Tamil Nadu", "Telangana", "Delhi", "West Bengal", "Uttar Pradesh",
  "Rajasthan", "Madhya Pradesh", "Bihar", "Punjab", "Haryana",
];

export default function AccountPage() {
  const router = useRouter();
  const { user, userProfile, loading, signOut, updateUserProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isAddressDialogOpen, setIsAddressDialogOpen] = useState(false);
  const [editingAddressIndex, setEditingAddressIndex] = useState<number | null>(null);

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
    reset: resetProfile,
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      displayName: userProfile?.displayName || "",
      phoneNumber: userProfile?.phoneNumber || "",
    },
  });

  const {
    register: registerAddress,
    handleSubmit: handleAddressSubmit,
    formState: { errors: addressErrors },
    reset: resetAddress,
    setValue: setAddressValue,
  } = useForm<AddressForm>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      country: "India",
      state: "Gujarat",
    },
  });

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth/signin");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (userProfile) {
      resetProfile({
        displayName: userProfile.displayName || "",
        phoneNumber: userProfile.phoneNumber || "",
      });
    }
  }, [userProfile, resetProfile]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const onProfileSubmit = async (data: ProfileForm) => {
    try {
      await updateUserProfile(data);
      setIsEditing(false);
    } catch (error) {
      toast.error("Failed to update profile");
    }
  };

  const onAddressSubmit = async (data: AddressForm) => {
    try {
      const addresses = userProfile?.addresses || [];
      const newAddress = {
        id: editingAddressIndex !== null 
          ? addresses[editingAddressIndex].id 
          : `addr-${Date.now()}`,
        ...data,
        isDefault: addresses.length === 0,
      };

      let updatedAddresses;
      if (editingAddressIndex !== null) {
        updatedAddresses = [...addresses];
        updatedAddresses[editingAddressIndex] = newAddress;
      } else {
        updatedAddresses = [...addresses, newAddress];
      }

      await updateUserProfile({ addresses: updatedAddresses });
      setIsAddressDialogOpen(false);
      setEditingAddressIndex(null);
      resetAddress({
        country: "India",
        state: "Gujarat",
        name: "",
        phone: "",
        addressLine1: "",
        addressLine2: "",
        city: "",
        postalCode: "",
      });
      toast.success(editingAddressIndex !== null ? "Address updated" : "Address added");
    } catch (error) {
      toast.error("Failed to save address");
    }
  };

  const deleteAddress = async (index: number) => {
    try {
      const addresses = userProfile?.addresses || [];
      const updatedAddresses = addresses.filter((_, i) => i !== index);
      await updateUserProfile({ addresses: updatedAddresses });
      toast.success("Address deleted");
    } catch (error) {
      toast.error("Failed to delete address");
    }
  };

  const setDefaultAddress = async (index: number) => {
    try {
      const addresses = (userProfile?.addresses || []).map((addr, i) => ({
        ...addr,
        isDefault: i === index,
      }));
      await updateUserProfile({ addresses });
      toast.success("Default address updated");
    } catch (error) {
      toast.error("Failed to update default address");
    }
  };

  const editAddress = (index: number) => {
    const address = userProfile?.addresses?.[index];
    if (address) {
      setAddressValue("name", address.name);
      setAddressValue("phone", address.phone);
      setAddressValue("addressLine1", address.addressLine1);
      setAddressValue("addressLine2", address.addressLine2 || "");
      setAddressValue("city", address.city);
      setAddressValue("state", address.state);
      setAddressValue("postalCode", address.postalCode);
      setAddressValue("country", address.country);
      setEditingAddressIndex(index);
      setIsAddressDialogOpen(true);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  const getInitials = (name: string | null) => {
    if (!name) return "U";
    return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  };

  return (
    <div className="min-h-screen bg-mesh">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-foreground">My Account</span>
        </nav>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <Avatar className="h-20 w-20">
              <AvatarImage src={user.photoURL || undefined} />
              <AvatarFallback className="bg-purple-500/20 text-purple-400 text-2xl">
                {getInitials(userProfile?.displayName || user.displayName)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl font-bold">
                {userProfile?.displayName || user.displayName || "User"}
              </h1>
              <p className="text-muted-foreground">{user.email}</p>
            </div>
          </div>
          <Button variant="outline" onClick={handleSignOut} className="gap-2">
            <LogOut className="w-4 h-4" />
            Sign Out
          </Button>
        </div>

        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="grid grid-cols-3 w-full max-w-md">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="addresses">Addresses</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card rounded-2xl border border-border p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                    <User className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <h2 className="font-semibold">Personal Information</h2>
                    <p className="text-sm text-muted-foreground">
                      Update your personal details
                    </p>
                  </div>
                </div>
                {!isEditing && (
                  <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)}>
                    <Edit2 className="w-4 h-4 mr-2" />
                    Edit
                  </Button>
                )}
              </div>

              <form onSubmit={handleProfileSubmit(onProfileSubmit)}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="displayName">Full Name</Label>
                    <Input
                      id="displayName"
                      {...registerProfile("displayName")}
                      disabled={!isEditing}
                      className={profileErrors.displayName ? "border-destructive" : ""}
                    />
                    {profileErrors.displayName && (
                      <p className="text-xs text-destructive">
                        {profileErrors.displayName.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input id="email" value={user.email || ""} disabled />
                    <p className="text-xs text-muted-foreground">
                      Email cannot be changed
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phoneNumber">Phone Number</Label>
                    <Input
                      id="phoneNumber"
                      {...registerProfile("phoneNumber")}
                      disabled={!isEditing}
                      placeholder="+91 98765 43210"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Member Since</Label>
                    <Input
                      value={
                        userProfile?.createdAt
                          ? new Date(userProfile.createdAt).toLocaleDateString("en-IN", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })
                          : "N/A"
                      }
                      disabled
                    />
                  </div>
                </div>

                {isEditing && (
                  <div className="flex gap-3 mt-6">
                    <Button type="submit" className="gap-2">
                      <Save className="w-4 h-4" />
                      Save Changes
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setIsEditing(false);
                        resetProfile();
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                )}
              </form>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
              <Link
                href="/orders"
                className="flex items-center gap-4 p-4 bg-card rounded-xl border border-border hover:border-purple-500/50 transition-colors"
              >
                <div className="w-12 h-12 rounded-lg bg-purple-500/20 flex items-center justify-center">
                  <Package className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <h3 className="font-semibold">My Orders</h3>
                  <p className="text-sm text-muted-foreground">
                    Track and manage your orders
                  </p>
                </div>
                <ChevronRight className="w-5 h-5 ml-auto text-muted-foreground" />
              </Link>

              <Link
                href="/wishlist"
                className="flex items-center gap-4 p-4 bg-card rounded-xl border border-border hover:border-purple-500/50 transition-colors"
              >
                <div className="w-12 h-12 rounded-lg bg-pink-500/20 flex items-center justify-center">
                  <Heart className="w-6 h-6 text-pink-400" />
                </div>
                <div>
                  <h3 className="font-semibold">Wishlist</h3>
                  <p className="text-sm text-muted-foreground">
                    View your saved items
                  </p>
                </div>
                <ChevronRight className="w-5 h-5 ml-auto text-muted-foreground" />
              </Link>
            </div>
          </TabsContent>

          <TabsContent value="addresses">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card rounded-2xl border border-border p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <h2 className="font-semibold">Saved Addresses</h2>
                    <p className="text-sm text-muted-foreground">
                      Manage your delivery addresses
                    </p>
                  </div>
                </div>
                <Dialog open={isAddressDialogOpen} onOpenChange={(open) => {
                  setIsAddressDialogOpen(open);
                  if (!open) {
                    setEditingAddressIndex(null);
                    resetAddress({
                      country: "India",
                      state: "Gujarat",
                      name: "",
                      phone: "",
                      addressLine1: "",
                      addressLine2: "",
                      city: "",
                      postalCode: "",
                    });
                  }
                }}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="gap-2">
                      <Plus className="w-4 h-4" />
                      Add Address
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg">
                    <DialogHeader>
                      <DialogTitle>
                        {editingAddressIndex !== null ? "Edit Address" : "Add New Address"}
                      </DialogTitle>
                      <DialogDescription>
                        Enter your delivery address details
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleAddressSubmit(onAddressSubmit)} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="name">Full Name</Label>
                          <Input
                            id="name"
                            {...registerAddress("name")}
                            className={addressErrors.name ? "border-destructive" : ""}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="phone">Phone</Label>
                          <Input
                            id="phone"
                            {...registerAddress("phone")}
                            className={addressErrors.phone ? "border-destructive" : ""}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="addressLine1">Address Line 1</Label>
                        <Input
                          id="addressLine1"
                          {...registerAddress("addressLine1")}
                          className={addressErrors.addressLine1 ? "border-destructive" : ""}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="addressLine2">Address Line 2 (Optional)</Label>
                        <Input id="addressLine2" {...registerAddress("addressLine2")} />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="city">City</Label>
                          <Input
                            id="city"
                            {...registerAddress("city")}
                            className={addressErrors.city ? "border-destructive" : ""}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="state">State</Label>
                          <Select
                            defaultValue="Gujarat"
                            onValueChange={(value) => setAddressValue("state", value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select state" />
                            </SelectTrigger>
                            <SelectContent>
                              {indianStates.map((state) => (
                                <SelectItem key={state} value={state}>
                                  {state}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="postalCode">Postal Code</Label>
                          <Input
                            id="postalCode"
                            {...registerAddress("postalCode")}
                            className={addressErrors.postalCode ? "border-destructive" : ""}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="country">Country</Label>
                          <Input id="country" value="India" disabled {...registerAddress("country")} />
                        </div>
                      </div>
                      <div className="flex gap-3 pt-4">
                        <Button type="submit" className="flex-1">
                          {editingAddressIndex !== null ? "Update Address" : "Add Address"}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setIsAddressDialogOpen(false)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              {(!userProfile?.addresses || userProfile.addresses.length === 0) ? (
                <div className="text-center py-12">
                  <MapPin className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="font-semibold mb-2">No addresses saved</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Add an address for faster checkout
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {userProfile.addresses.map((address, index) => (
                    <div
                      key={address.id}
                      className="p-4 rounded-xl border border-border hover:border-purple-500/30 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold">{address.name}</span>
                            {address.isDefault && (
                              <Badge variant="secondary" className="text-xs">
                                Default
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{address.phone}</p>
                          <p className="text-sm mt-2">
                            {address.addressLine1}
                            {address.addressLine2 && `, ${address.addressLine2}`}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {address.city}, {address.state} - {address.postalCode}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => editAddress(index)}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteAddress(index)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      {!address.isDefault && (
                        <Button
                          variant="link"
                          size="sm"
                          onClick={() => setDefaultAddress(index)}
                          className="mt-2 p-0 h-auto text-purple-400"
                        >
                          Set as default
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </TabsContent>

          <TabsContent value="security">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card rounded-2xl border border-border p-6"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                  <Shield className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <h2 className="font-semibold">Security Settings</h2>
                  <p className="text-sm text-muted-foreground">
                    Manage your account security
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-xl border border-border">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">Password</h3>
                      <p className="text-sm text-muted-foreground">
                        Last changed: Never
                      </p>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <Link href="/auth/reset-password">Change Password</Link>
                    </Button>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-border">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">Two-Factor Authentication</h3>
                      <p className="text-sm text-muted-foreground">
                        Add an extra layer of security
                      </p>
                    </div>
                    <Badge variant="outline">Coming Soon</Badge>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-destructive/50 bg-destructive/5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-destructive">Delete Account</h3>
                      <p className="text-sm text-muted-foreground">
                        Permanently delete your account and data
                      </p>
                    </div>
                    <Button variant="destructive" size="sm" disabled>
                      Delete Account
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
