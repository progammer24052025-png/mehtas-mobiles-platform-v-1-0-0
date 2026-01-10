"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Search,
  Edit2,
  User,
  Phone,
  Mail,
  MapPin,
  Star,
  Package,
  Bike,
  Car,
  Save,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAdminStore } from "@/lib/admin-store";
import { toast } from "sonner";
import { DeliveryAgent } from "@/lib/types";

const vehicleIcons = {
  bike: Bike,
  scooter: Bike,
  car: Car,
};

export default function DeliveryAgentsPage() {
  const { deliveryAgents, addDeliveryAgent, updateDeliveryAgent } = useAdminStore();
  const [search, setSearch] = useState("");
  const [editingAgent, setEditingAgent] = useState<DeliveryAgent | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [newAgent, setNewAgent] = useState({
    uid: "",
    name: "",
    phone: "",
    email: "",
    zone: "",
    vehicleType: "bike" as "bike" | "scooter" | "car",
    isActive: true,
  });

  const filteredAgents = deliveryAgents.filter((agent) =>
    agent.name.toLowerCase().includes(search.toLowerCase()) ||
    agent.zone.toLowerCase().includes(search.toLowerCase()) ||
    agent.phone.includes(search)
  );

  const activeAgents = deliveryAgents.filter((a) => a.isActive).length;
  const totalDeliveries = deliveryAgents.reduce((sum, a) => sum + a.completedOrders, 0);

  const handleSaveAgent = () => {
    if (!editingAgent) return;
    updateDeliveryAgent(editingAgent.id, editingAgent);
    setEditingAgent(null);
    toast.success("Agent updated");
  };

  const handleCreateAgent = () => {
    if (!newAgent.name || !newAgent.phone || !newAgent.email || !newAgent.zone) {
      toast.error("Please fill all required fields");
      return;
    }
    addDeliveryAgent({
      uid: `uid-${Date.now()}`,
      name: newAgent.name,
      phone: newAgent.phone,
      email: newAgent.email,
      zone: newAgent.zone,
      vehicleType: newAgent.vehicleType,
      isActive: newAgent.isActive,
    });
    setIsCreating(false);
    setNewAgent({
      uid: "",
      name: "",
      phone: "",
      email: "",
      zone: "",
      vehicleType: "bike",
      isActive: true,
    });
    toast.success("Agent added");
  };

  const handleToggleActive = (id: string, isActive: boolean) => {
    updateDeliveryAgent(id, { isActive });
    toast.success(isActive ? "Agent activated" : "Agent deactivated");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Delivery Agents</h1>
          <p className="text-zinc-500">Manage your in-house delivery team</p>
        </div>
        <Button
          className="gap-2 bg-purple-600 hover:bg-purple-700"
          onClick={() => setIsCreating(true)}
        >
          <Plus className="w-4 h-4" /> Add Agent
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-purple-500/20">
              <User className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{deliveryAgents.length}</p>
              <p className="text-sm text-zinc-500">Total Agents</p>
            </div>
          </div>
        </div>
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-green-500/20">
              <User className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{activeAgents}</p>
              <p className="text-sm text-zinc-500">Active Agents</p>
            </div>
          </div>
        </div>
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-blue-500/20">
              <Package className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalDeliveries}</p>
              <p className="text-sm text-zinc-500">Total Deliveries</p>
            </div>
          </div>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
        <Input
          placeholder="Search by name, zone, or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 bg-zinc-900 border-zinc-800"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAgents.map((agent, index) => {
          const VehicleIcon = vehicleIcons[agent.vehicleType];
          return (
            <motion.div
              key={agent.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`bg-zinc-900/50 border rounded-xl p-4 ${
                agent.isActive ? "border-zinc-800" : "border-zinc-800/50 opacity-60"
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center text-lg font-bold">
                    {agent.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-semibold">{agent.name}</h3>
                    <Badge className="text-xs bg-zinc-800">{agent.zone}</Badge>
                  </div>
                </div>
                <Switch
                  checked={agent.isActive}
                  onCheckedChange={(checked) => handleToggleActive(agent.id, checked)}
                />
              </div>
              <div className="space-y-2 text-sm">
                <p className="flex items-center gap-2 text-zinc-400">
                  <Phone className="w-3 h-3" /> {agent.phone}
                </p>
                <p className="flex items-center gap-2 text-zinc-400">
                  <Mail className="w-3 h-3" /> {agent.email}
                </p>
                <p className="flex items-center gap-2 text-zinc-400">
                  <VehicleIcon className="w-3 h-3" /> {agent.vehicleType.charAt(0).toUpperCase() + agent.vehicleType.slice(1)}
                </p>
              </div>
              <div className="flex items-center justify-between mt-4 pt-3 border-t border-zinc-800">
                <div className="flex items-center gap-4">
                  <div>
                    <p className="text-lg font-bold text-green-400">{agent.completedOrders}</p>
                    <p className="text-xs text-zinc-500">Deliveries</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-yellow-400 flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400" />
                      {agent.rating.toFixed(1)}
                    </p>
                    <p className="text-xs text-zinc-500">Rating</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-blue-400">{agent.currentOrders.length}</p>
                    <p className="text-xs text-zinc-500">Active</p>
                  </div>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8"
                  onClick={() => setEditingAgent({ ...agent })}
                >
                  <Edit2 className="w-4 h-4" />
                </Button>
              </div>
            </motion.div>
          );
        })}
      </div>

      <Dialog open={!!editingAgent} onOpenChange={() => setEditingAgent(null)}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle>Edit Agent</DialogTitle>
          </DialogHeader>
          {editingAgent && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input
                  value={editingAgent.name}
                  onChange={(e) => setEditingAgent({ ...editingAgent, name: e.target.value })}
                  className="bg-zinc-800 border-zinc-700"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input
                    value={editingAgent.phone}
                    onChange={(e) => setEditingAgent({ ...editingAgent, phone: e.target.value })}
                    className="bg-zinc-800 border-zinc-700"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input
                    value={editingAgent.email}
                    onChange={(e) => setEditingAgent({ ...editingAgent, email: e.target.value })}
                    className="bg-zinc-800 border-zinc-700"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Zone</Label>
                  <Input
                    value={editingAgent.zone}
                    onChange={(e) => setEditingAgent({ ...editingAgent, zone: e.target.value })}
                    className="bg-zinc-800 border-zinc-700"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Vehicle Type</Label>
                  <Select
                    value={editingAgent.vehicleType}
                    onValueChange={(value: "bike" | "scooter" | "car") =>
                      setEditingAgent({ ...editingAgent, vehicleType: value })
                    }
                  >
                    <SelectTrigger className="bg-zinc-800 border-zinc-700">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bike">Bike</SelectItem>
                      <SelectItem value="scooter">Scooter</SelectItem>
                      <SelectItem value="car">Car</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={editingAgent.isActive}
                  onCheckedChange={(checked) => setEditingAgent({ ...editingAgent, isActive: checked })}
                />
                <Label>Active</Label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setEditingAgent(null)} className="border-zinc-700">
                  Cancel
                </Button>
                <Button onClick={handleSaveAgent} className="bg-purple-600 hover:bg-purple-700 gap-2">
                  <Save className="w-4 h-4" /> Save Changes
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isCreating} onOpenChange={setIsCreating}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle>Add Delivery Agent</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input
                value={newAgent.name}
                onChange={(e) => setNewAgent({ ...newAgent, name: e.target.value })}
                className="bg-zinc-800 border-zinc-700"
                placeholder="e.g., Rajesh Kumar"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Phone *</Label>
                <Input
                  value={newAgent.phone}
                  onChange={(e) => setNewAgent({ ...newAgent, phone: e.target.value })}
                  className="bg-zinc-800 border-zinc-700"
                  placeholder="+91 98765 43210"
                />
              </div>
              <div className="space-y-2">
                <Label>Email *</Label>
                <Input
                  value={newAgent.email}
                  onChange={(e) => setNewAgent({ ...newAgent, email: e.target.value })}
                  className="bg-zinc-800 border-zinc-700"
                  placeholder="agent@mehtamobiles.com"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Zone *</Label>
                <Input
                  value={newAgent.zone}
                  onChange={(e) => setNewAgent({ ...newAgent, zone: e.target.value })}
                  className="bg-zinc-800 border-zinc-700"
                  placeholder="e.g., Alkapuri"
                />
              </div>
              <div className="space-y-2">
                <Label>Vehicle Type</Label>
                <Select
                  value={newAgent.vehicleType}
                  onValueChange={(value: "bike" | "scooter" | "car") =>
                    setNewAgent({ ...newAgent, vehicleType: value })
                  }
                >
                  <SelectTrigger className="bg-zinc-800 border-zinc-700">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bike">Bike</SelectItem>
                    <SelectItem value="scooter">Scooter</SelectItem>
                    <SelectItem value="car">Car</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                checked={newAgent.isActive}
                onCheckedChange={(checked) => setNewAgent({ ...newAgent, isActive: checked })}
              />
              <Label>Active</Label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setIsCreating(false)} className="border-zinc-700">
                Cancel
              </Button>
              <Button onClick={handleCreateAgent} className="bg-purple-600 hover:bg-purple-700 gap-2">
                <Plus className="w-4 h-4" /> Add Agent
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
