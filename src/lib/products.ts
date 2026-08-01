import { addDoc, collection, getDocs, doc, getDoc } from "firebase/firestore";
import { db } from "./firebase";
import { Product } from "./types";


export async function getAllProducts(shopId: string): Promise<Product[]> {
  const snapshot = await getDocs(
    collection(db, "shops", shopId, "products")
  );

  return snapshot.docs.map((docSnap) => {
    const data = docSnap.data();
    return {
      id: docSnap.id,
      shopId,
      name: data.name,
      brand: data.brand,
      category: data.category,
      description: data.description,
      basePrice: data.basePrice,
      images: data.images ?? [],
      specs: data.specs ?? {},
      inStock: data.inStock,
      createdAt: data.createdAt,
    };
  });
}

export async function getProductById(
  shopId: string,
  productId: string
): Promise<Product | null> {
  const docRef = doc(db, "shops", shopId, "products", productId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    return null;
  }

  const data = docSnap.data();
  return {
    id: docSnap.id,
    shopId,
    name: data.name,
    brand: data.brand,
    category: data.category,
    description: data.description,
    basePrice: data.basePrice,
    images: data.images ?? [],
    specs: data.specs ?? {},
    inStock: data.inStock,
    createdAt: data.createdAt,
  };
}

export async function addProduct(
  shopId: string,
  product: {
    name: string;
    brand: string;
    category: "phone" | "accessory";
    description: string;
    basePrice: number;
    inStock: boolean;
  }
): Promise<string> {
  const docRef = await addDoc(collection(db, "shops", shopId, "products"), {
    ...product,
    images: [],
    specs: {},
    createdAt: Date.now(),
  });
  return docRef.id;
}