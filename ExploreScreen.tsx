import React, { useEffect, useState } from "react";
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet } from "react-native";
import { fetchTrendingVideos } from "../../services/videos";
import { collection, getDocs, limit, orderBy, query as fbQuery, startAt, endAt } from "firebase/firestore";
import { db } from "../../services/firebase";
import { colors } from "../../theme/colors";

const categories = ["Funny", "Emotional", "Viral", "Gaming"];

export default function ExploreScreen() {
  const [query, setQuery] = useState("");
  const [trending, setTrending] = useState<any[]>([]);
  const [results, setResults] = useState<any[]>([]);

  useEffect(() => {
    fetchTrendingVideos().then(setTrending);
  }, []);

  useEffect(() => {
    const run = async () => {
      if (!query.trim()) {
        setResults([]);
        return;
      }
      const q = query.trim();
      const usersQ = fbQuery(
        collection(db, "users"),
        orderBy("displayName"),
        startAt(q),
        endAt(q + "\uf8ff"),
        limit(10)
      );
      const videosQ = fbQuery(
        collection(db, "videos"),
        orderBy("caption"),
        startAt(q),
        endAt(q + "\uf8ff"),
        limit(10)
      );
      const [usersSnap, videosSnap] = await Promise.all([getDocs(usersQ), getDocs(videosQ)]);
      const users = usersSnap.docs.map((d) => ({ id: d.id, type: "user", ...d.data() }));
      const videos = videosSnap.docs.map((d) => ({ id: d.id, type: "video", ...d.data() }));
      setResults([...users, ...videos]);
    };
    run();
  }, [query]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Explore</Text>
      <TextInput
        style={styles.input}
        placeholder="Search users, hashtags, videos"
        placeholderTextColor={colors.textMuted}
        value={query}
        onChangeText={setQuery}
      />
      {results.length > 0 ? (
        <>
          <Text style={styles.section}>Search Results</Text>
          <FlatList
            data={results}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <Text style={styles.cardText}>
                  {item.type === "user" ? `User: ${item.displayName}` : `Video: ${item.caption}`}
                </Text>
              </View>
            )}
          />
        </>
      ) : null}
      <Text style={styles.section}>Trending Now</Text>
      <FlatList
        data={trending}
        horizontal
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardText} numberOfLines={2}>{item.caption}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No trending videos yet.</Text>}
      />
      <Text style={styles.section}>Categories</Text>
      <View style={styles.categories}>
        {categories.map((c) => (
          <TouchableOpacity key={c} style={styles.category}>
            <Text style={styles.categoryText}>{c}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, paddingTop: 48, paddingHorizontal: 16 },
  title: { color: colors.text, fontSize: 22, fontWeight: "700" },
  input: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.bgElevated,
    color: colors.text,
    padding: 12,
    borderRadius: 12
  },
  section: { color: colors.text, marginTop: 20, marginBottom: 8, fontWeight: "600" },
  card: { width: 160, height: 120, backgroundColor: colors.glass, borderRadius: 14, padding: 10, marginRight: 12 },
  cardText: { color: colors.text, fontSize: 12 },
  empty: { color: colors.textMuted },
  categories: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  category: { borderWidth: 1, borderColor: colors.neonCyan, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20 },
  categoryText: { color: colors.neonCyan, fontWeight: "600" }
});
