"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import {
  Search,
  MessageSquare,
  Star,
  Check,
  X,
  Eye,
  Clock,
  CheckCircle2,
  XCircle,
  Filter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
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
import { ReviewModeration } from "@/lib/types";

const statusConfig = {
  pending: { label: "Pending", color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30", icon: Clock },
  approved: { label: "Approved", color: "bg-green-500/20 text-green-400 border-green-500/30", icon: CheckCircle2 },
  rejected: { label: "Rejected", color: "bg-red-500/20 text-red-400 border-red-500/30", icon: XCircle },
};

export default function ReviewsPage() {
  const { reviews, moderateReview } = useAdminStore();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedReview, setSelectedReview] = useState<ReviewModeration | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const filteredReviews = reviews.filter((r) => {
    const matchesSearch =
      r.productName.toLowerCase().includes(search.toLowerCase()) ||
      r.userName.toLowerCase().includes(search.toLowerCase()) ||
      r.content.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const pendingCount = reviews.filter((r) => r.status === "pending").length;
  const approvedCount = reviews.filter((r) => r.status === "approved").length;
  const rejectedCount = reviews.filter((r) => r.status === "rejected").length;

  const handleApprove = (reviewId: string) => {
    moderateReview(reviewId, "approved");
    setSelectedReview(null);
    toast.success("Review approved");
  };

  const handleReject = (reviewId: string) => {
    if (!rejectionReason.trim()) {
      toast.error("Please provide a rejection reason");
      return;
    }
    moderateReview(reviewId, "rejected", rejectionReason);
    setSelectedReview(null);
    setRejectionReason("");
    toast.success("Review rejected");
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${
              star <= rating ? "fill-yellow-400 text-yellow-400" : "text-zinc-600"
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Review Moderation</h1>
          <p className="text-zinc-500">Approve or reject customer reviews</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-yellow-500/20">
              <Clock className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{pendingCount}</p>
              <p className="text-sm text-zinc-500">Pending Review</p>
            </div>
          </div>
        </div>
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-green-500/20">
              <CheckCircle2 className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{approvedCount}</p>
              <p className="text-sm text-zinc-500">Approved</p>
            </div>
          </div>
        </div>
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-red-500/20">
              <XCircle className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{rejectedCount}</p>
              <p className="text-sm text-zinc-500">Rejected</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <Input
            placeholder="Search reviews..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 bg-zinc-900 border-zinc-800"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48 bg-zinc-900 border-zinc-800">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3">
        {filteredReviews.map((review, index) => {
          const config = statusConfig[review.status];
          const StatusIcon = config.icon;

          return (
            <motion.div
              key={review.reviewId}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
              className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4"
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <Badge className={config.color}>
                      <StatusIcon className="w-3 h-3 mr-1" />
                      {config.label}
                    </Badge>
                    {renderStars(review.rating)}
                    <span className="text-xs text-zinc-500">
                      {new Date(review.createdAt).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                  <h3 className="font-semibold">{review.title}</h3>
                  <p className="text-sm text-zinc-500 mb-2">
                    by {review.userName} on <span className="text-purple-400">{review.productName}</span>
                  </p>
                  <p className="text-sm text-zinc-400 line-clamp-2">{review.content}</p>
                  {review.images && review.images.length > 0 && (
                    <div className="flex gap-2 mt-2">
                      {review.images.map((img, i) => (
                        <div key={i} className="relative w-16 h-16 rounded-lg overflow-hidden bg-zinc-800">
                          <Image src={img} alt="" fill className="object-cover" />
                        </div>
                      ))}
                    </div>
                  )}
                  {review.status === "rejected" && review.rejectionReason && (
                    <p className="text-xs text-red-400 mt-2 bg-red-500/10 px-2 py-1 rounded">
                      Rejection reason: {review.rejectionReason}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {review.status === "pending" && (
                    <>
                      <Button
                        size="sm"
                        className="gap-1 bg-green-600 hover:bg-green-700"
                        onClick={() => handleApprove(review.reviewId)}
                      >
                        <Check className="w-4 h-4" /> Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1 border-red-500/30 text-red-400 hover:bg-red-500/10"
                        onClick={() => setSelectedReview(review)}
                      >
                        <X className="w-4 h-4" /> Reject
                      </Button>
                    </>
                  )}
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8"
                    onClick={() => setSelectedReview(review)}
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <Dialog open={!!selectedReview} onOpenChange={() => {
        setSelectedReview(null);
        setRejectionReason("");
      }}>
        <DialogContent className="bg-zinc-900 border-zinc-800 max-w-lg">
          <DialogHeader>
            <DialogTitle>Review Details</DialogTitle>
          </DialogHeader>
          {selectedReview && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge className={statusConfig[selectedReview.status].color}>
                  {statusConfig[selectedReview.status].label}
                </Badge>
                {renderStars(selectedReview.rating)}
              </div>
              <div>
                <p className="text-sm text-zinc-500">Product</p>
                <p className="font-medium text-purple-400">{selectedReview.productName}</p>
              </div>
              <div>
                <p className="text-sm text-zinc-500">Reviewer</p>
                <p className="font-medium">{selectedReview.userName}</p>
              </div>
              <div>
                <p className="text-sm text-zinc-500">Review Title</p>
                <p className="font-medium">{selectedReview.title}</p>
              </div>
              <div>
                <p className="text-sm text-zinc-500">Review Content</p>
                <p className="text-sm bg-zinc-800/50 p-3 rounded-lg">{selectedReview.content}</p>
              </div>
              {selectedReview.images && selectedReview.images.length > 0 && (
                <div>
                  <p className="text-sm text-zinc-500 mb-2">Images</p>
                  <div className="flex gap-2">
                    {selectedReview.images.map((img, i) => (
                      <div key={i} className="relative w-24 h-24 rounded-lg overflow-hidden bg-zinc-800">
                        <Image src={img} alt="" fill className="object-cover" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {selectedReview.status === "pending" && (
                <>
                  <div className="space-y-2">
                    <Label>Rejection Reason (required to reject)</Label>
                    <Textarea
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      className="bg-zinc-800 border-zinc-700"
                      placeholder="e.g., Contains spam, inappropriate content, etc."
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <Button
                      variant="outline"
                      className="gap-1 border-red-500/30 text-red-400 hover:bg-red-500/10"
                      onClick={() => handleReject(selectedReview.reviewId)}
                    >
                      <X className="w-4 h-4" /> Reject
                    </Button>
                    <Button
                      className="gap-1 bg-green-600 hover:bg-green-700"
                      onClick={() => handleApprove(selectedReview.reviewId)}
                    >
                      <Check className="w-4 h-4" /> Approve
                    </Button>
                  </div>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
