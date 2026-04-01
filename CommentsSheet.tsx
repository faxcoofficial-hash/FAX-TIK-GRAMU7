import React, { useEffect, useState } from "react";
import { Modal, View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet } from "react-native";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "../services/firebase";
import { addComment } from "../services/interactions";
import { useAuth } from "../context/AuthContext";
import { colors } from "../theme/colors";

export default function CommentsSheet({ visible, onClose, videoId }: { visible: boolean; onClose: () => void; videoId: string }) {
  const { user } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [text, setText] = useState("");

  useEffect(() => {
    if (!videoId) return;
    const q = query(collection(db, "comments", videoId, "items"), orderBy("createdAt", "asc"));
    const unsub = onSnapshot(q, (snap) => {
      setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, [videoId]);

  const send = async () => {
    if (!user || !text.trim()) return;
    await addComment(videoId, user.uid, text.trim());
    setText("");
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Comments</Text>
          <TouchableOpacity onPress={onClose}><Text style={styles.close}>Close</Text></TouchableOpacity>
        </View>
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.comment}>
              <Text style={styles.author}>{item.uid?.slice(0, 6)}</Text>
              <Text style={styles.body}>{item.text}</Text>
            </View>
          )}
          ListEmptyComponent={<Text style={styles.empty}>No comments yet.</Text>}
        />
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="Add a comment"
            placeholderTextColor={colors.textMuted}
            value={text}
            onChangeText={setText}
          />
          <TouchableOpacity style={styles.send} onPress={send}>
            <Text style={styles.sendText}>Send</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, paddingTop: 48, paddingHorizontal: 16 },
  header: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  title: { color: colors.text, fontSize: 18, fontWeight: "700" },
  close: { color: colors.textMuted },
  comment: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.glassBorder },
  author: { color: colors.neonCyan, fontSize: 12 },
  body: { color: colors.text, marginTop: 4 },
  empty: { color: colors.textMuted, marginTop: 24, textAlign: "center" },
  inputRow: { flexDirection: "row", gap: 8, marginBottom: 24 },
  input: { flex: 1, backgroundColor: colors.bgElevated, color: colors.text, padding: 12, borderRadius: 10 },
  send: { backgroundColor: colors.neonPink, paddingHorizontal: 14, borderRadius: 10, justifyContent: "center" },
  sendText: { color: "#0B0B10", fontWeight: "700" }
});

