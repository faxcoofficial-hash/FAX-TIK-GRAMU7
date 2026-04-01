import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { loginWithEmail, loginWithGoogle } from "../../services/auth";
import { colors } from "../../theme/colors";

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      await loginWithEmail(email.trim(), password);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    try {
      await loginWithGoogle();
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Fax-tik Gram</Text>
      <Text style={styles.subtitle}>Reels x TikTok, built for real creators.</Text>
      <TextInput style={styles.input} placeholder="Email" placeholderTextColor={colors.textMuted} value={email} onChangeText={setEmail} autoCapitalize="none" />
      <TextInput style={styles.input} placeholder="Password" placeholderTextColor={colors.textMuted} secureTextEntry value={password} onChangeText={setPassword} />
      <TouchableOpacity style={styles.primary} onPress={handleLogin} disabled={loading}>
        <Text style={styles.primaryText}>{loading ? "Signing in..." : "Login"}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.secondary} onPress={handleGoogle} disabled={loading}>
        <Text style={styles.secondaryText}>Continue with Google</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate("PhoneOTP")}>
        <Text style={styles.link}>Use Phone OTP</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate("Signup")}>
        <Text style={styles.link}>Create account</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: 24, justifyContent: "center" },
  title: { color: colors.text, fontSize: 32, fontWeight: "700", marginBottom: 8 },
  subtitle: { color: colors.textMuted, marginBottom: 24 },
  input: {
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.bgElevated,
    color: colors.text,
    padding: 14,
    borderRadius: 12,
    marginBottom: 12
  },
  primary: { backgroundColor: colors.neonPink, padding: 14, borderRadius: 12, alignItems: "center", marginTop: 4 },
  primaryText: { color: "#0B0B10", fontWeight: "700" },
  secondary: { borderWidth: 1, borderColor: colors.neonCyan, padding: 14, borderRadius: 12, alignItems: "center", marginTop: 10 },
  secondaryText: { color: colors.neonCyan, fontWeight: "600" },
  link: { color: colors.textMuted, marginTop: 12, textAlign: "center" }
});

