import { addDoc, collection, getDocs, doc, getDoc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "./firebase";
import { Product } from "./types";
import { storage } from "./firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";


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
    category: "phone" | "accessory" | "electronics" | "laptop" | "furniture" | "home" | "beauty" | "other";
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

export async function updateProduct(
  shopId: string,
  productId: string,
  updates: Partial<{
    name: string;
    brand: string;
    category: "phone" | "accessory" | "electronics" | "laptop" | "furniture" | "home" | "beauty" | "other";
    description: string;
    basePrice: number;
    inStock: boolean;
    images: string[];
  }>
): Promise<void> {
  const docRef = doc(db, "shops", shopId, "products", productId);
  await updateDoc(docRef, updates);
}

export async function deleteProduct(
  shopId: string,
  productId: string
): Promise<void> {
  const docRef = doc(db, "shops", shopId, "products", productId);
  await deleteDoc(docRef);
}

export async function uploadProductImage(
  shopId: string,
  productId: string,
  file: File
): Promise<string> {
  const fileRef = ref(storage, `shops/${shopId}/products/${productId}/${file.name}`);
  await uploadBytes(fileRef, file);
  const url = await getDownloadURL(fileRef);
  return url;
}