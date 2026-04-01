import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "./firebase";

export async function uploadVideoAsync(uri: string, path: string) {
  const response = await fetch(uri);
  const bytes = await response.blob();
  const videoRef = ref(storage, path);
  await uploadBytes(videoRef, bytes, { contentType: "video/mp4" });
  return getDownloadURL(videoRef);
}

export async function uploadImageAsync(uri: string, uid: string) {
  const response = await fetch(uri);
  const bytes = await response.blob();
  const imgRef = ref(storage, `images/${uid}/${Date.now()}.jpg`);
  await uploadBytes(imgRef, bytes, { contentType: "image/jpeg" });
  return getDownloadURL(imgRef);
}
