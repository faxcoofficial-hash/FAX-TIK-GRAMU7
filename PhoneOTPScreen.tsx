import React, { useRef, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { FirebaseRecaptchaVerifierModal } from "expo-firebase-recaptcha";
import { PhoneAuthProvider } from "firebase/auth";
import { auth } from "../../services/firebase";
import { loginWithPhone } from "../../services/auth";
import { firebaseConfig } from "../../services/firebaseConfig";
import { colors } from "../../theme/colors";

export default function PhoneOTPScreen({ navigation }: any) {
  const recaptchaRef = useRef<FirebaseRecaptchaVerifierModal>(null);
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [verificationId, setVerificationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const sendOtp = async () => {
    setLoading(true);
    try {
      const provider = new PhoneAuthProvider(auth);
      const id = await provider.verifyPhoneNumber(phone, recaptchaRef.current as any);
      setVerificationId(id);
    } finally {
      setLoading(false);
    }
  };

  const confirmOtp = async () => {
    if (!verificationId) return;
    setLoading(true);
    try {
      await loginWithPhone(verificationId, code);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <FirebaseRecaptchaVerifierModal ref={recaptchaRef} firebaseConfig={firebaseConfig as any} />
      <Text style={styles.title}>Phone verification</Text>
      <TextInput style={styles.input} placeholder="+91 98765 43210" placeholderTextColor={colors.textMuted} value={phone} onChangeText={setPhone} />
      <TouchableOpacity style={styles.primary} onPress={sendOtp} disabled={loading}>
        <Text style={styles.primaryText}>{loading ? "Sending..." : "Send OTP"}</Text>
      </TouchableOpacity>
      {verificationId ? (
        <>
          <TextInput style={styles.input} placeholder="Enter OTP" placeholderTextColor={colors.textMuted} value={code} onChangeText={setCode} />
          <TouchableOpacity style={styles.secondary} onPress={confirmOtp} disabled={loading}>
            <Text style={styles.secondaryText}>{loading ? "Verifying..." : "Verify"}</Text>
          </TouchableOpacity>
        </>
      ) : null}
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.link}>Back to login</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: 24, justifyContent: "center" },
  title: { color: colors.text, fontSize: 26, fontWeight: "700", marginBottom: 16 },
  input: {
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.bgElevated,
    color: colors.text,
    padding: 14,
    borderRadius: 12,
    marginBottom: 12
  },
  primary: { backgroundColor: colors.neonPink, padding: 14, borderRadius: 12, alignItems: "center" },
  primaryText: { color: "#0B0B10", fontWeight: "700" },
  secondary: { borderWidth: 1, borderColor: colors.neonCyan, padding: 14, borderRadius: 12, alignItems: "center" },
  secondaryText: { color: colors.neonCyan, fontWeight: "700" },
  link: { color: colors.textMuted, marginTop: 12, textAlign: "center" }
});

 