import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Share } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { VideoDoc } from "../services/videos";
import { colors } from "../theme/colors";
import { likeVideo, unlikeVideo } from "../services/interactions";
import { useAuth } from "../context/AuthContext";
import CommentsSheet from "./CommentsSheet";

export default function ReelOverlay({ video }: { video: VideoDoc }) {
  const { user } = useAuth();
  const [liked, setLiked] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);

  const toggleLike = async () => {
    if (!user || !video.id) return;
    setLiked((prev) => !prev);
    if (!liked) await likeVideo(video.id, user.uid);
    else await unlikeVideo(video.id, user.uid);
  };

  return (
    <View style={styles.container}>
      <View style={styles.right}>
        <TouchableOpacity style={styles.iconButton} onPress={toggleLike}>
          <Ionicons name={liked ? "heart" : "heart-outline"} size={28} color={colors.neonPink} />
          <Text style={styles.count}>{video.likesCount ?? 0}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton} onPress={() => setCommentsOpen(true)}>
          <Ionicons name="chatbubble" size={28} color={colors.neonCyan} />
          <Text style={styles.count}>{video.commentsCount ?? 0}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => video.videoUrl && Share.share({ message: video.videoUrl })}
        >
          <Ionicons name="arrow-redo" size={28} color={colors.text} />
          <Text style={styles.count}>{video.sharesCount ?? 0}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton}>
          <Ionicons name="bookmark" size={26} color={colors.text} />
        </TouchableOpacity>
      </View>
      <View style={styles.left}>
        <Text style={styles.username}>@{video.authorId}</Text>
        <Text style={styles.caption}>{video.caption}</Text>
        <Text style={styles.meta}>{video.hashtags?.map((h) => `#${h}`).join(" ")}</Text>
        <Text style={styles.meta}>{video.music ?? "Original audio"}</Text>
      </View>
      {video.id ? (
        <CommentsSheet visible={commentsOpen} onClose={() => setCommentsOpen(false)} videoId={video.id} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between"
  },
  right: {
    alignItems: "center",
    gap: 16,
    paddingBottom: 60
  },
  left: {
    flex: 1,
    justifyContent: "flex-end",
    paddingBottom: 24,
    paddingRight: 80
  },
  iconButton: { alignItems: "center" },
  count: { color: colors.text, marginTop: 4, fontSize: 12 },
  username: { color: colors.text, fontWeight: "700", marginBottom: 6 },
  caption: { color: colors.text, marginBottom: 6 },
  meta: { color: colors.textMuted, fontSize: 12 }
});
