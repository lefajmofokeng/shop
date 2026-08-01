"use client";

import { use } from "react";
import Link from "next/link";
import { useCart } from "@/lib/CartContext";

export default function CartPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { items, updateQuantity, removeFromCart, totalPrice } = useCart();

  return (
    <main className="p-8 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Your Cart</h1>

      {items.length === 0 ? (
        <p className="text-gray-500">Your cart is empty.</p>
      ) : (
        <>
          <div className="flex flex-col gap-4 mb-6">
            {items.map((item) => (
              <div key={item.product.id} className="flex items-center justify-between border-b pb-4">
                <div>
                  <p className="font-semibold">{item.product.name}</p>
                  <p className="text-sm text-gray-500">
                    R{(item.product.basePrice / 100).toFixed(2)} each
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(e) =>
                      updateQuantity(item.product.id, parseInt(e.target.value) || 1)
                    }
                    className="border rounded w-16 px-2 py-1"
                  />
                  <button
                    onClick={() => removeFromCart(item.product.id)}
                    className="text-red-600 text-sm hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between text-xl font-bold mb-6">
            <span>Total</span>
            <span>R{(totalPrice / 100).toFixed(2)}</span>
          </div>

          <Link
            href={`/store/${slug}/checkout`}
            className="bg-black text-white rounded px-6 py-3 block text-center"
          >
            Proceed to Checkout
          </Link>
        </>
      )}
    </main>
  );
}