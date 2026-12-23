"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Star } from "lucide-react";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { useToast } from "@/components/Toast";

interface ProductCardProps {
  id: string;
  title: string;
  price: number;
  images: string[];
  average_rating?: number;
  total_reviews?: number;
}

export function ProductCard({
  id,
  title,
  price,
  images,
  average_rating,
  total_reviews,
}: ProductCardProps) {
  const router = useRouter();
  const toast = useToast();
  const { isAuthenticated } = useAuthStore();
  const { addProduct, removeProduct } = useWishlistStore();
  const inWishlist = useWishlistStore((state) => state.productIds.includes(id));
  const [updatingWishlist, setUpdatingWishlist] = useState(false);
  const imageUrl = images && images.length > 0 ? images[0] : "/placeholder-product.jpg";
  const displayPrice = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);

  const handleWishlistClick = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (!isAuthenticated) {
      router.push(`/login?redirect=${encodeURIComponent(`/product/${id}`)}`);
      return;
    }

    try {
      setUpdatingWishlist(true);
      if (inWishlist) {
        await api.delete(`/api/wishlist/products/${id}`);
        removeProduct(id);
        toast.success("Removed from wishlist");
      } else {
        await api.post("/api/wishlist/items", { product_id: id });
        addProduct(id);
        toast.success("Added to wishlist");
      }
    } catch (error) {
      console.error("Failed to update wishlist:", error);
      toast.error(error instanceof Error ? error.message : "Failed to update wishlist");
    } finally {
      setUpdatingWishlist(false);
    }
  };

  return (
    <div className="group w-full max-w-[280px] border border-[#E5E7EB] rounded-xl overflow-hidden hover:shadow-md hover:border-black transition-all">
      <Link href={`/product/${id}`} className="block cursor-pointer">
        <div className="relative w-full aspect-square">
          <Image
            src={imageUrl}
            alt={title}
            fill
            className="object-cover"
            sizes="280px"
          />
        </div>
        <div className="px-4 pt-4">
          <h3 className="text-base font-semibold text-[#111827] line-clamp-2 mb-2 min-h-[3rem]">
            {title}
          </h3>
        </div>
      </Link>
      <div className="px-4 pb-4">
        <div className="flex items-center justify-between gap-3 mb-2">
          <Link href={`/product/${id}`} className="text-lg font-bold text-[#111827]">
            {displayPrice}
          </Link>
          <button
            type="button"
            onClick={handleWishlistClick}
            disabled={updatingWishlist}
            aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
            className="p-1.5 rounded-lg hover:bg-[#F3F4F6] transition-colors disabled:opacity-50"
          >
            <Heart
              className={`w-5 h-5 ${
                inWishlist
                  ? "fill-[#F59E0B] text-[#F59E0B]"
                  : "text-[#6B7280] group-hover:text-[#111827]"
              }`}
            />
          </button>
        </div>
        {average_rating && total_reviews !== undefined && (
          <div className="flex items-center gap-1 text-sm text-[#6B7280]">
            <Star className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
            <span>{average_rating.toFixed(1)}</span>
            <span>({total_reviews})</span>
          </div>
        )}
      </div>
    </div>
  );
}
