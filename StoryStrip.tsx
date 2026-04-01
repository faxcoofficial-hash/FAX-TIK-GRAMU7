import React from "react";
import { FlatList, View, Text, StyleSheet } from "react-native";
import { colors } from "../theme/colors";

const stories = [] as { id: string; name: string }[];

export default function StoryStrip() {
  return (
    <FlatList
      data={stories}
      horizontal
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.container}
      renderItem={({ item }) => (
        <View style={styles.story}>
          <View style={styles.avatar} />
          <Text style={styles.name}>{item.name}</Text>
        </View>
      )}
      ListEmptyComponent={<Text style={styles.empty}>Stories from people you follow will show here.</Text>}
    />
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, paddingVertical: 12, gap: 12 },
  story: { alignItems: "center", marginRight: 12 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.glass },
  name: { color: colors.textMuted, fontSize: 12, marginTop: 6 },
  empty: { color: colors.textMuted }
});

