import { collection, doc, getDocs, setDoc, deleteDoc, serverTimestamp, query, limit } from "firebase/firestore";
import { db } from "./firebase";

export async function followUser(uid: string, targetUid: string) {
  await setDoc(doc(db, "follows", uid, "following", targetUid), { createdAt: serverTimestamp() });
  await setDoc(doc(db, "follows", targetUid, "followers", uid), { createdAt: serverTimestamp() });
}

export async function unfollowUser(uid: string, targetUid: string) {
  await deleteDoc(doc(db, "follows", uid, "following", targetUid));
  await deleteDoc(doc(db, "follows", targetUid, "followers", uid));
}

export async function getFollowingIds(uid: string) {
  const snap = await getDocs(query(collection(db, "follows", uid, "following"), limit(200)));
  return snap.docs.map((d) => d.id);
}

