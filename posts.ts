import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";

export type PostDoc = {
  authorId: string;
  imageUrl: string;
  caption: string;
  createdAt: any;
};

export async function createPost(data: Omit<PostDoc, "createdAt">) {
  const ref = await addDoc(collection(db, "posts"), { ...data, createdAt: serverTimestamp() });
  return ref.id;
}

