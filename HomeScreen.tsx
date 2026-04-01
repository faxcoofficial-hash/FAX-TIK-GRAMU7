import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from "react-native";
import { colors } from "../../theme/colors";
import StoryStrip from "../../components/StoryStrip";
import ReelFeed from "../../components/ReelFeed";
import { collection, getDocs, limit, orderBy, query } from "firebase/firestore";
import { db } from "../../services/firebase";
import PostCard from "../../components/PostCard";

export default function HomeScreen() {
  const [tab, setTab] = useState<"feed" | "reels">("reels");
  const [reelMode, setReelMode] = useState<"forYou" | "following">("forYou");
  const [feedItems, setFeedItems] = useState<any[]>([]);

  useEffect(() => {
    const loadFeed = async () => {
      const postsQ = query(collection(db, "posts"), orderBy("createdAt", "desc"), limit(20));
      const reelsQ = query(collection(db, "videos"), orderBy("createdAt", "desc"), limit(20));
      const [postsSnap, reelsSnap] = await Promise.all([getDocs(postsQ), getDocs(reelsQ)]);
      const posts = postsSnap.docs.map((d) => ({ id: d.id, type: "post", ...d.data() }));
      const reels = reelsSnap.docs.map((d) => ({ id: d.id, type: "reel", ...d.data() }));
      const merged = [...posts, ...reels].sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setFeedItems(merged);
    };
    loadFeed();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.logo}>Fax-tik Gram</Text>
        <View style={styles.tabs}>
          <TouchableOpacity style={[styles.tab, tab === "feed" && styles.tabActive]} onPress={() => setTab("feed")}>
            <Text style={styles.tabText}>Feed</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.tab, tab === "reels" && styles.tabActive]} onPress={() => setTab("reels")}>
            <Text style={styles.tabText}>Reels</Text>
          </TouchableOpacity>
        </View>
      </View>
      {tab === "feed" ? (
        <View style={{ flex: 1 }}>
          <StoryStrip />
          <FlatList
            data={feedItems}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) =>
              item.type === "post" ? (
                <PostCard post={item} />
              ) : (
                <View style={styles.reelPreview}>
                  <Text style={styles.reelLabel}>Reel</Text>
                  <Text style={styles.reelCaption}>{item.caption}</Text>
                </View>
              )
            }
            ListEmptyComponent={<Text style={styles.emptyText}>Your Instagram-style feed will appear as you follow creators.</Text>}
          />
        </View>
      ) : (
        <View style={{ flex: 1 }}>
          <View style={styles.reelTabs}>
            <TouchableOpacity style={[styles.reelTab, reelMode === "forYou" && styles.tabActive]} onPress={() => setReelMode("forYou")}>
              <Text style={styles.tabText}>For You</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.reelTab, reelMode === "following" && styles.tabActive]} onPress={() => setReelMode("following")}>
              <Text style={styles.tabText}>Following</Text>
            </TouchableOpacity>
          </View>
          <ReelFeed mode={reelMode} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  topBar: { paddingTop: 48, paddingHorizontal: 16, paddingBottom: 12, backgroundColor: colors.bg },
  logo: { color: colors.text, fontSize: 20, fontWeight: "700", marginBottom: 8 },
  tabs: { flexDirection: "row", gap: 12 },
  tab: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, borderColor: colors.glassBorder },
  tabActive: { backgroundColor: colors.neonPurple, borderColor: colors.neonPurple },
  tabText: { color: colors.text, fontWeight: "600" },
  reelTabs: { flexDirection: "row", gap: 10, paddingHorizontal: 16, paddingBottom: 6 },
  reelTab: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: 18, borderWidth: 1, borderColor: colors.glassBorder },
  emptyFeed: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyText: { color: colors.textMuted, textAlign: "center", paddingHorizontal: 24 },
  reelPreview: { backgroundColor: colors.bgElevated, padding: 14, borderRadius: 12, marginBottom: 12 },
  reelLabel: { color: colors.neonCyan, fontWeight: "600", marginBottom: 6 },
  reelCaption: { color: colors.text }
});
