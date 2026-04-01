import { doc, increment, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { db } from "./firebase";

export async function trackWatch(videoId: string, uid: string, watchTimeMs: number, completed: boolean) {
  const ref = doc(db, "interactions", uid, "videos", videoId);
  await setDoc(
    ref,
    { lastWatchedAt: serverTimestamp(), watchTimeMs, completed },
    { merge: true }
  );
  await updateDoc(doc(db, "videos", videoId), {
    watchTime: increment(Math.round(watchTimeMs / 1000)),
    completionRate: completed ? increment(1) : increment(0)
  });
}

