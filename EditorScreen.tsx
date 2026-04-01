import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import Slider from "@react-native-community/slider";
import { Video, ResizeMode } from "expo-av";
import { useAuth } from "../../context/AuthContext";
import { uploadVideoAsync } from "../../services/uploads";
import { createVideoDraft, publishVideoUrl } from "../../services/videos";
import { collection, doc } from "firebase/firestore";
import { db } from "../../services/firebase";
import { colors } from "../../theme/colors";

const filters = ["none", "vivid", "mono", "cinema", "neon", "warm", "cool", "sunset", "noir", "mint", "rose", "honey", "matrix", "retro", "film", "ice"];

export default function EditorScreen({ route, navigation }: any) {
  const { user } = useAuth();
  const { uri, caption } = route.params || {};
  const [brightness, setBrightness] = useState(1);
  const [contrast, setContrast] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(60);
  const [filter, setFilter] = useState("none");
  const [text, setText] = useState("");
  const [music, setMusic] = useState("");
  const [loading, setLoading] = useState(false);

  const publish = async () => {
    if (!user || !uri) return;
    setLoading(true);
    const ref = doc(collection(db, "videos"));
    await createVideoDraft(ref.id, {
      authorId: user.uid,
      caption: caption || "",
      hashtags: (caption || "")
        .split(" ")
        .filter((w: string) => w.startsWith("#"))
        .map((w: string) => w.replace("#", "")),
      likesCount: 0,
      commentsCount: 0,
      sharesCount: 0,
      watchTime: 0,
      completionRate: 0,
      score: 0,
      music: music || null,
      edit: {
        brightness,
        contrast,
        speed,
        filter,
        trimStart,
        trimEnd,
        text,
        stickers: [],
        music
      }
    });
    const url = await uploadVideoAsync(uri, `videos/${ref.id}/source.mp4`);
    await publishVideoUrl(ref.id, url);
    setLoading(false);
    navigation.popToTop();
  };

  return (
    <View style={styles.container}>
      <Video source={{ uri }} style={styles.preview} resizeMode={ResizeMode.COVER} shouldPlay isLooping rate={speed} />
      <ScrollView style={styles.controls} contentContainerStyle={{ paddingBottom: 30 }}>
        <Text style={styles.label}>Filters</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {filters.map((f) => (
            <TouchableOpacity key={f} style={[styles.filter, filter === f && styles.filterActive]} onPress={() => setFilter(f)}>
              <Text style={styles.filterText}>{f}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <Text style={styles.label}>Brightness</Text>
        <Slider minimumValue={0.5} maximumValue={1.5} value={brightness} onValueChange={setBrightness} minimumTrackTintColor={colors.neonPink} />
        <Text style={styles.label}>Contrast</Text>
        <Slider minimumValue={0.5} maximumValue={1.5} value={contrast} onValueChange={setContrast} minimumTrackTintColor={colors.neonCyan} />
        <Text style={styles.label}>Speed</Text>
        <Slider minimumValue={0.5} maximumValue={2} step={0.5} value={speed} onValueChange={setSpeed} minimumTrackTintColor={colors.neonPurple} />
        <Text style={styles.label}>Trim Start (sec)</Text>
        <Slider minimumValue={0} maximumValue={60} step={1} value={trimStart} onValueChange={setTrimStart} minimumTrackTintColor={colors.neonPink} />
        <Text style={styles.label}>Trim End (sec)</Text>
        <Slider minimumValue={10} maximumValue={60} step={1} value={trimEnd} onValueChange={setTrimEnd} minimumTrackTintColor={colors.neonCyan} />
        <Text style={styles.label}>Text</Text>
        <TextInput style={styles.input} placeholder="Add text overlay" placeholderTextColor={colors.textMuted} value={text} onChangeText={setText} />
        <Text style={styles.label}>Music</Text>
        <TextInput style={styles.input} placeholder="Music title" placeholderTextColor={colors.textMuted} value={music} onChangeText={setMusic} />
        <TouchableOpacity style={styles.publish} onPress={publish} disabled={loading}>
          <Text style={styles.publishText}>{loading ? "Publishing..." : "Publish Reel"}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  preview: { width: "100%", height: 320 },
  controls: { flex: 1, padding: 16 },
  label: { color: colors.text, marginTop: 14, marginBottom: 6, fontWeight: "600" },
  filter: { borderWidth: 1, borderColor: colors.glassBorder, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, marginRight: 8 },
  filterActive: { backgroundColor: colors.neonPurple, borderColor: colors.neonPurple },
  filterText: { color: colors.text, fontSize: 12 },
  input: { backgroundColor: colors.bgElevated, color: colors.text, padding: 10, borderRadius: 10 },
  publish: { backgroundColor: colors.neonPink, padding: 14, borderRadius: 12, alignItems: "center", marginTop: 18 },
  publishText: { color: "#0B0B10", fontWeight: "700" }
});

