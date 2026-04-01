import React, { useEffect, useRef, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, TextInput } from "react-native";
import { Camera, CameraType } from "expo-camera";
import { useAuth } from "../../context/AuthContext";
import { uploadImageAsync } from "../../services/uploads";
import { colors } from "../../theme/colors";
import * as ImagePicker from "expo-image-picker";
import { createPost } from "../../services/posts";

export default function UploadScreen({ navigation }: any) {
  const { user } = useAuth();
  const cameraRef = useRef<Camera>(null);
  const [permission, requestPermission] = Camera.useCameraPermissions();
  const [recording, setRecording] = useState(false);
  const [caption, setCaption] = useState("");
  const [mode, setMode] = useState<"reel" | "post">("reel");

  useEffect(() => {
    if (!permission) requestPermission();
  }, [permission, requestPermission]);

  const startRecording = async () => {
    if (!cameraRef.current || !user) return;
    setRecording(true);
    const video = await cameraRef.current.recordAsync({ maxDuration: 60, quality: "720p" });
    setRecording(false);
    if (video?.uri) {
      navigation.navigate("Editor", { uri: video.uri, caption });
      setCaption("");
    }
  };

  const createImagePost = async () => {
    if (!user) return;
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.9 });
    if (!result.canceled && result.assets?.[0]?.uri) {
      const url = await uploadImageAsync(result.assets[0].uri, user.uid);
      await createPost({ authorId: user.uid, imageUrl: url, caption });
      setCaption("");
    }
  };

  const stopRecording = async () => {
    if (!cameraRef.current) return;
    await cameraRef.current.stopRecording();
  };

  if (!permission?.granted) {
    return (
      <View style={styles.permission}>
        <Text style={styles.permissionText}>Camera permission is required to record.</Text>
        <TouchableOpacity style={styles.primary} onPress={requestPermission}>
          <Text style={styles.primaryText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {mode === "reel" ? <Camera ref={cameraRef} style={styles.camera} type={CameraType.back} ratio="16:9" /> : <View style={styles.postPlaceholder}><Text style={styles.postText}>Select a photo to post</Text></View>}
      <View style={styles.overlay}>
        <View style={styles.modeRow}>
          <TouchableOpacity style={[styles.mode, mode === "reel" && styles.modeActive]} onPress={() => setMode("reel")}><Text style={styles.modeText}>Reel</Text></TouchableOpacity>
          <TouchableOpacity style={[styles.mode, mode === "post" && styles.modeActive]} onPress={() => setMode("post")}><Text style={styles.modeText}>Post</Text></TouchableOpacity>
        </View>
        <TextInput
          style={styles.caption}
          placeholder="Add caption + #hashtags"
          placeholderTextColor={colors.textMuted}
          value={caption}
          onChangeText={setCaption}
        />
        {mode === "reel" ? (
          <TouchableOpacity
            style={[styles.record, recording && styles.recording]}
            onPress={recording ? stopRecording : startRecording}
          >
            <Text style={styles.recordText}>{recording ? "Stop" : "Record"}</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.record} onPress={createImagePost}>
            <Text style={styles.recordText}>Upload Photo</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  camera: { flex: 1 },
  overlay: { position: "absolute", bottom: 40, left: 16, right: 16, gap: 12 },
  modeRow: { flexDirection: "row", gap: 12 },
  mode: { borderWidth: 1, borderColor: colors.glassBorder, paddingVertical: 6, paddingHorizontal: 14, borderRadius: 16 },
  modeActive: { backgroundColor: colors.neonPurple, borderColor: colors.neonPurple },
  modeText: { color: colors.text, fontWeight: "600" },
  caption: {
    backgroundColor: colors.glass,
    borderColor: colors.glassBorder,
    borderWidth: 1,
    color: colors.text,
    padding: 12,
    borderRadius: 12
  },
  record: { backgroundColor: colors.neonPink, padding: 14, borderRadius: 12, alignItems: "center" },
  recording: { backgroundColor: colors.danger },
  recordText: { color: "#0B0B10", fontWeight: "700" },
  postPlaceholder: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bgElevated },
  postText: { color: colors.textMuted },
  permission: { flex: 1, backgroundColor: colors.bg, alignItems: "center", justifyContent: "center", padding: 24 },
  permissionText: { color: colors.textMuted, marginBottom: 12, textAlign: "center" },
  primary: { backgroundColor: colors.neonCyan, padding: 12, borderRadius: 10 },
  primaryText: { color: "#0B0B10", fontWeight: "700" }
});
