import {
  addDoc,
  collection,
  doc,
  getDoc,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  limit,
  getDocs,
  setDoc
} from "firebase/firestore";
import { db } from "./firebase";

export type VideoDoc = {
  id?: string;
  authorId: string;
  videoUrl: string;
  thumbnailUrl?: string | null;
  caption: string;
  hashtags: string[];
  music?: string | null;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  watchTime: number;
  completionRate: number;
  score: number;
  status?: "uploading" | "processing" | "ready";
  edit?: {
    brightness: number;
    contrast: number;
    speed: number;
    filter: string;
    trimStart: number;
    trimEnd: number;
    text?: string | null;
    stickers?: string[];
    music?: string | null;
  };
  createdAt: any;
};

export async function createVideo(data: Omit<VideoDoc, "id" | "createdAt">) {
  const ref = await addDoc(collection(db, "videos"), {
    ...data,
    createdAt: serverTimestamp()
  });
  return ref.id;
}

export async function createVideoDraft(videoId: string, data: Omit<VideoDoc, "id" | "createdAt" | "videoUrl">) {
  await setDoc(doc(db, "videos", videoId), {
    ...data,
    videoUrl: "",
    status: "uploading",
    createdAt: serverTimestamp()
  });
}

export async function publishVideoUrl(videoId: string, url: string) {
  await updateDoc(doc(db, "videos", videoId), { videoUrl: url, status: "processing" });
}

export async function getVideo(videoId: string) {
  const snap = await getDoc(doc(db, "videos", videoId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as VideoDoc) };
}

export async function fetchTrendingVideos() {
  const q = query(collection(db, "videos"), orderBy("score", "desc"), limit(30));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as VideoDoc) }));
}

export async function fetchCategoryVideos(category: string) {
  const q = query(
    collection(db, "videos"),
    where("hashtags", "array-contains", category.toLowerCase()),
    orderBy("createdAt", "desc"),
    limit(30)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as VideoDoc) }));
}

export async function incrementVideoField(videoId: string, field: string, by: number) {
  const ref = doc(db, "videos", videoId);
  await updateDoc(ref, { [field]: by });
}
