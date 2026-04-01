import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Share } from "react-native";
import { doc, onSnapshot } from "firebase/firestore";
import { useAuth } from "../../context/AuthContext";
import { db } from "../../services/firebase";
import { colors } from "../../theme/colors";
import { logout } from "../../services/auth";

export default function ProfileScreen({ navigation }: any) {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(doc(db, "users", user.uid), (snap) => {
      setProfile(snap.data());
    });
    return unsub;
  }, [user]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.name}>{profile?.displayName ?? "Creator"}</Text>
        <Text style={styles.handle}>@{user?.uid?.slice(0, 8)}</Text>
      </View>
      <View style={styles.stats}>
        <View style={styles.stat}><Text style={styles.statValue}>{profile?.followersCount ?? 0}</Text><Text style={styles.statLabel}>Followers</Text></View>
        <View style={styles.stat}><Text style={styles.statValue}>{profile?.followingCount ?? 0}</Text><Text style={styles.statLabel}>Following</Text></View>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity style={styles.action} onPress={() => navigation.navigate("EditProfile")}>
          <Text style={styles.actionText}>Edit Profile</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.action}
          onPress={() => Share.share({ message: `Check out my profile on Fax-tik Gram: ${user?.uid}` })}
        >
          <Text style={styles.actionText}>Share Profile</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.section}>Posts</Text>
      <FlatList
        data={[]}
        numColumns={3}
        keyExtractor={(item) => item.id}
        renderItem={() => <View style={styles.gridItem} />}
        ListEmptyComponent={<Text style={styles.empty}>Your posts and reels will appear here.</Text>}
      />
      <TouchableOpacity style={styles.logout} onPress={logout}>
        <Text style={styles.logoutText}>Log out</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, paddingTop: 48, paddingHorizontal: 16 },
  header: { alignItems: "center", marginBottom: 12 },
  name: { color: colors.text, fontSize: 22, fontWeight: "700" },
  handle: { color: colors.textMuted, marginTop: 4 },
  stats: { flexDirection: "row", justifyContent: "space-around", marginVertical: 12 },
  stat: { alignItems: "center" },
  statValue: { color: colors.text, fontWeight: "700" },
  statLabel: { color: colors.textMuted, fontSize: 12 },
  actions: { flexDirection: "row", gap: 12, justifyContent: "center", marginBottom: 12 },
  action: { borderWidth: 1, borderColor: colors.glassBorder, paddingVertical: 8, paddingHorizontal: 16, borderRadius: 10 },
  actionText: { color: colors.text },
  section: { color: colors.text, fontWeight: "600", marginBottom: 8 },
  gridItem: { flex: 1, height: 100, margin: 2, backgroundColor: colors.glass },
  empty: { color: colors.textMuted, marginTop: 20, textAlign: "center" },
  logout: { alignSelf: "center", marginTop: 16 },
  logoutText: { color: colors.danger }
});
