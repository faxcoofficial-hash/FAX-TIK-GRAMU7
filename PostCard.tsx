import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import { colors } from "../theme/colors";

export default function PostCard({ post }: { post: any }) {
  return (
    <View style={styles.card}>
      <Image source={{ uri: post.imageUrl }} style={styles.image} />
      <Text style={styles.caption}>{post.caption}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.bgElevated, borderRadius: 14, marginBottom: 16, overflow: "hidden" },
  image: { width: "100%", height: 280 },
  caption: { color: colors.text, padding: 12 }
});

