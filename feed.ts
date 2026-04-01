import {
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  where,
  startAfter,
  DocumentData,
  QueryDocumentSnapshot
} from "firebase/firestore";
import { db } from "./firebase";
import { VideoDoc } from "./videos";

export async function getForYouFeed(pageSize = 10, cursor?: QueryDocumentSnapshot<DocumentData>) {
  const base = query(collection(db, "videos"), orderBy("score", "desc"), orderBy("createdAt", "desc"), limit(pageSize));
  const q = cursor ? query(base, startAfter(cursor)) : base;
  const snap = await getDocs(q);
  return {
    items: snap.docs.map((d) => ({ id: d.id, ...(d.data() as VideoDoc) })),
    cursor: snap.docs[snap.docs.length - 1]
  };
}

export async function getFollowingFeed(
  followingIds: string[],
  pageSize = 10
) {
  if (followingIds.length === 0) return { items: [] as VideoDoc[] };
  const chunk = followingIds.slice(0, 10);
  const q = query(
    collection(db, "videos"),
    where("authorId", "in", chunk),
    orderBy("createdAt", "desc"),
    limit(pageSize)
  );
  const snap = await getDocs(q);
  return { items: snap.docs.map((d) => ({ id: d.id, ...(d.data() as VideoDoc) })) };
}

