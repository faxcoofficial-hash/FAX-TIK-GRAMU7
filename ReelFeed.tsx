import React, { useEffect, useRef, useState } from "react";
import { FlatList, View, Dimensions, ActivityIndicator } from "react-native";
import { Video, ResizeMode } from "expo-av";
import { getForYouFeed, getFollowingFeed } from "../services/feed";
import { VideoDoc } from "../services/videos";
import ReelOverlay from "./ReelOverlay";
import { colors } from "../theme/colors";
import { useAuth } from "../context/AuthContext";
import { getFollowingIds } from "../services/follows";
import { trackWatch } from "../services/analytics";

const { height } = Dimensions.get("window");

export default function ReelFeed({ mode }: { mode: "forYou" | "following" }) {
  const [items, setItems] = useState<VideoDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const listRef = useRef<FlatList>(null);
  const { user } = useAuth();

  useEffect(() => {
    const load = async () => {
      if (mode === "forYou") {
        const res = await getForYouFeed(10);
        setItems(res.items);
      } else if (user) {
        const following = await getFollowingIds(user.uid);
        const res = await getFollowingFeed(following, 10);
        setItems(res.items);
      }
      setLoading(false);
    };
    load();
  }, [mode, user]);

  if (loading) return <ActivityIndicator style={{ marginTop: 24 }} color={colors.neonCyan} />;

  return (
    <FlatList
      ref={listRef}
      data={items}
      keyExtractor={(item) => item.id ?? Math.random().toString()}
      pagingEnabled
      snapToInterval={height}
      decelerationRate="fast"
      initialNumToRender={3}
      windowSize={5}
      maxToRenderPerBatch={3}
      removeClippedSubviews
      renderItem={({ item }) => (
        <View style={{ height }}>
          <Video
            source={{ uri: item.videoUrl }}
            style={{ height: "100%", width: "100%" }}
            resizeMode={ResizeMode.COVER}
            shouldPlay
            isLooping
            onPlaybackStatusUpdate={(status: any) => {
              if (status?.didJustFinish && user && item.id) {
                trackWatch(item.id, user.uid, status.durationMillis || 0, true);
              }
            }}
          />
          <ReelOverlay video={item} />
        </View>
      )}
    />
  );
}
