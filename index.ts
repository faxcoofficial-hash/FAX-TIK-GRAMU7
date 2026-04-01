import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import * as path from "path";
import * as os from "os";
import * as fs from "fs";
import ffmpeg from "fluent-ffmpeg";
import ffmpegPath from "ffmpeg-static";

admin.initializeApp();
const db = admin.firestore();
const storage = admin.storage().bucket();

if (ffmpegPath) {
  ffmpeg.setFfmpegPath(ffmpegPath);
}

export const onLikeCreate = functions.firestore
  .document("videos/{videoId}/likes/{uid}")
  .onCreate(async (snap, context) => {
    const { videoId, uid } = context.params;
    const video = await db.doc(`videos/${videoId}`).get();
    const data = video.data();
    if (!data || data.authorId === uid) return;
    await db.collection(`notifications/${data.authorId}/items`).add({
      type: "like",
      payload: { videoId, uid },
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      read: false
    });
  });

export const onCommentCreate = functions.firestore
  .document("comments/{videoId}/items/{commentId}")
  .onCreate(async (snap, context) => {
    const { videoId } = context.params;
    const comment = snap.data();
    const video = await db.doc(`videos/${videoId}`).get();
    const data = video.data();
    if (!data || data.authorId === comment.uid) return;
    await db.collection(`notifications/${data.authorId}/items`).add({
      type: "comment",
      payload: { videoId, uid: comment.uid, text: comment.text },
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      read: false
    });
  });

export const onFollowCreate = functions.firestore
  .document("follows/{uid}/following/{targetUid}")
  .onCreate(async (snap, context) => {
    const { uid, targetUid } = context.params;
    await db.collection(`notifications/${targetUid}/items`).add({
      type: "follow",
      payload: { uid },
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      read: false
    });
  });

export const onVideoUpdate = functions.firestore
  .document("videos/{videoId}")
  .onUpdate(async (change) => {
    const after = change.after.data();
    const score =
      (after.likesCount || 0) * 3 +
      (after.commentsCount || 0) * 4 +
      (after.sharesCount || 0) * 5 +
      Math.round((after.completionRate || 0) * 10);
    if (after.score === score) return;
    await change.after.ref.update({ score });
  });

export const onVideoUpload = functions.storage
  .object()
  .onFinalize(async (object) => {
    const filePath = object.name || "";
    if (!filePath.startsWith("videos/") || !filePath.endsWith("/source.mp4")) return;

    const videoId = filePath.split("/")[1];
    const tempLocalFile = path.join(os.tmpdir(), `${videoId}-source.mp4`);
    const tempProcessed = path.join(os.tmpdir(), `${videoId}-processed.mp4`);
    await storage.file(filePath).download({ destination: tempLocalFile });

    const doc = await db.doc(`videos/${videoId}`).get();
    const data = doc.data();
    const edit = data?.edit || {};

    await new Promise<void>((resolve, reject) => {
      ffmpeg(tempLocalFile)
        .setStartTime(edit.trimStart || 0)
        .duration((edit.trimEnd || 60) - (edit.trimStart || 0))
        .videoFilters([
          `eq=brightness=${(edit.brightness || 1) - 1}:contrast=${edit.contrast || 1}`
        ])
        .outputOptions([`-filter:v`, `setpts=PTS/${edit.speed || 1}`])
        .output(tempProcessed)
        .on("end", () => resolve())
        .on("error", (err) => reject(err))
        .run();
    });

    const processedPath = `videos/${videoId}/processed.mp4`;
    await storage.upload(tempProcessed, { destination: processedPath, contentType: "video/mp4" });

    const [url] = await storage.file(processedPath).getSignedUrl({
      action: "read",
      expires: "03-01-2034"
    });
    await db.doc(`videos/${videoId}`).update({ videoUrl: url, status: "ready" });

    fs.unlinkSync(tempLocalFile);
    fs.unlinkSync(tempProcessed);
  });
