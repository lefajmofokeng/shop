"use client";

import { useState } from "react";
import { Product } from "@/lib/types";
import { useCart } from "@/lib/CartContext";

export default function AddToCartButton({
  product,
  shopSlug,
}: {
  product: Product;
  shopSlug: string;
}) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  function handleClick() {
    addToCart(product, shopSlug);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <button
      onClick={handleClick}
      disabled={!product.inStock}
      className="bg-black text-white rounded px-6 py-3 mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {!product.inStock ? "Out of stock" : added ? "Added ✓" : "Add to Cart"}
    </button>
  );
}