"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { useToast } from "@/components/Toast";
import { CartItemSkeleton } from "@/components/Skeleton";
import { EmptyWishlist } from "@/components/EmptyState";
import { AuthRequiredGuard } from "@/app/utils/RoleGuard";

interface WishlistItemData {
  id: string;
  product: {
    id: string;
    title: string;
    price: number;
    images: string[];
    stock_quantity: number;
    seller: {
      id: string;
      business_name: string;
    };
  };
}

interface WishlistData {
  id: string;
  items: WishlistItemData[];
  total_items: number;
}

export default function WishlistPage() {
  return (
    <AuthRequiredGuard>
      <WishlistContent />
    </AuthRequiredGuard>
  );
}

function WishlistContent() {
  const [wishlist, setWishlist] = useState<WishlistData | null>(null);
  const [loading, setLoading] = useState(true);
  const [addingToCartId, setAddingToCartId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const { setWishlist: setStoreWishlist, removeProduct } = useWishlistStore();
  const toast = useToast();

  useEffect(() => {
    loadWishlist();
  }, []);

  const loadWishlist = async () => {
    try {
      setLoading(true);
      const data = await api.get<WishlistData>("/api/wishlist");
      setWishlist(data);
      setStoreWishlist(data.items.map((item) => item.product.id));
    } catch (error) {
      console.error("Failed to load wishlist:", error);
      toast.error("Failed to load wishlist");
    } finally {
      setLoading(false);
    }
  };

  const removeItem = async (item: WishlistItemData) => {
    try {
      setRemovingId(item.id);
      await api.delete(`/api/wishlist/items/${item.id}`);
      removeProduct(item.product.id);
      await loadWishlist();
      toast.success("Removed from wishlist");
    } catch (error) {
      console.error("Failed to remove wishlist item:", error);
      toast.error("Failed to remove item");
    } finally {
      setRemovingId(null);
    }
  };

  const addToCart = async (item: WishlistItemData) => {
    try {
      setAddingToCartId(item.id);
      await api.post("/api/cart/items", {
        product_id: item.product.id,
        quantity: 1,
      });

      const cartData = await api.get<{ items: any[] }>("/api/cart");
      const { setCart } = useCartStore.getState();
      setCart(
        cartData.items.map((cartItem: any) => ({
          id: cartItem.id,
          product: {
            id: cartItem.product.id,
            title: cartItem.product.title,
            price: cartItem.product.price,
            images: cartItem.product.images || [],
            stock_quantity: cartItem.product.stock_quantity,
          },
          quantity: cartItem.quantity,
          subtotal: cartItem.subtotal,
        }))
      );

      toast.success("Product added to cart!");
    } catch (error) {
      console.error("Failed to add to cart:", error);
      toast.error(error instanceof Error ? error.message : "Failed to add to cart");
    } finally {
      setAddingToCartId(null);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="h-8 w-48 bg-[#F3F4F6] rounded mb-6 animate-shimmer" />
        <div className="space-y-4">
          <CartItemSkeleton />
          <CartItemSkeleton />
          <CartItemSkeleton />
        </div>
      </div>
    );
  }

  if (!wishlist || wishlist.items.length === 0) {
    return <EmptyWishlist />;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-semibold text-[#111827] mb-6">
        Wishlist ({wishlist.total_items} {wishlist.total_items === 1 ? "item" : "items"})
      </h1>

      <div className="space-y-4">
        {wishlist.items.map((item) => (
          <div
            key={item.id}
            className="bg-white border border-[#E5E7EB] rounded-xl p-4 flex gap-4"
          >
            <Link
              href={`/product/${item.product.id}`}
              className="relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden border border-[#E5E7EB]"
            >
              {item.product.images && item.product.images.length > 0 ? (
                <Image
                  src={item.product.images[0]}
                  alt={item.product.title}
                  fill
                  className="object-cover"
                  sizes="80px"
                />
              ) : (
                <div className="w-full h-full bg-[#F3F4F6] flex items-center justify-center">
                  <span className="text-xs text-[#9CA3AF]">No image</span>
                </div>
              )}
            </Link>

            <div className="flex-1 min-w-0">
              <Link
                href={`/product/${item.product.id}`}
                className="font-medium text-[#111827] hover:underline line-clamp-2"
              >
                {item.product.title}
              </Link>
              <p className="text-sm text-[#6B7280] mt-1">
                By: {item.product.seller.business_name}
              </p>
              <p className="font-semibold text-[#111827] mt-2">
                {formatPrice(item.product.price)}
              </p>
              {item.product.stock_quantity === 0 ? (
                <p className="text-xs text-[#EF4444] mt-2">Out of stock</p>
              ) : item.product.stock_quantity <= 5 ? (
                <p className="text-xs text-[#F59E0B] mt-2">
                  Only {item.product.stock_quantity} left in stock
                </p>
              ) : null}

              <div className="flex items-center gap-3 mt-3">
                <Button
                  variant="secondary"
                  className="h-9 px-4 text-sm"
                  onClick={() => addToCart(item)}
                  disabled={item.product.stock_quantity === 0 || addingToCartId === item.id || removingId === item.id}
                  isLoading={addingToCartId === item.id}
                >
                  {addingToCartId !== item.id && <ShoppingCart className="w-4 h-4 mr-2" />}
                  Add to Cart
                </Button>
                <button
                  onClick={() => removeItem(item)}
                  disabled={addingToCartId === item.id || removingId === item.id}
                  className="text-[#EF4444] hover:text-[#DC2626] text-sm flex items-center gap-1 disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" />
                  Remove
                </button>
              </div>
            </div>

            <Heart className="w-5 h-5 text-[#F59E0B] fill-[#F59E0B] flex-shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}
