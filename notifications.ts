import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";

export type NotificationType = "like" | "comment" | "follow";

export async function pushNotification(
  recipientId: string,
  type: NotificationType,
  payload: Record<string, any>
) {
  await addDoc(collection(db, "notifications", recipientId, "items"), {
    type,
    payload,
    createdAt: serverTimestamp(),
    read: false
  });
}

