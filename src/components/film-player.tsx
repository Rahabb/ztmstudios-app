import { useEventListener } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { Animated, Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';

import { Brand } from '@/components/brand';
import { PlayGlyph } from '@/components/icon';
import { Pic } from '@/components/pic';
import { Text } from '@/components/text';
import { SAMPLE_LEN } from '@/data/catalog';
import type { Pic as PicT } from '@/store/types';
import { colors } from '@/theme';
import { tc } from '@/utils/format';
import { gradient } from '@/utils/gradient';

export type PlayerHandle = { pause: () => void; time: () => number };

type Props = {
  /** A real video address. Without one, the photos play as a slideshow stand-in. */
  url?: string;
  slides: PicT[];
  eyebrow: string;
  title: string;
  autoplay?: boolean;
  onTime?: (t: number) => void;
  ref?: Ref<PlayerHandle>;
};

/** The tall 9:16 player used for samples, drafts and finals. */
export function FilmPlayer(props: Props) {
  return props.url ? <VideoFilm {...props} url={props.url} /> : <SlideFilm {...props} />;
}

type Core = { t: number; len: number; playing: boolean; toggle: () => void; seek: (t: number) => void };

function Frame({ core, children, eyebrow, title, testID }: { core: Core; children: React.ReactNode; eyebrow: string; title: string; testID: string }) {
  const [w, setW] = useState(0);
  const { t, len, playing } = core;
  return (
    <View style={styles.player} testID={testID} accessibilityState={{ busy: playing }}>
      {children}
      <View style={styles.scrim} pointerEvents="none" />
      {t < 3.2 ? (
        <View style={styles.ptitle} pointerEvents="none">
          <Text style={styles.ey}>{eyebrow}</Text>
          <Text style={styles.st}>{title}</Text>
        </View>
      ) : null}
      {t > len - 3 ? (
        <View style={styles.pend} pointerEvents="none">
          <Brand size={26} light />
          <Text style={styles.endS}>ztmstudios.com</Text>
        </View>
      ) : null}
      <Pressable style={styles.ptap} onPress={core.toggle} accessibilityRole="button" accessibilityLabel={playing ? 'Pause' : 'Play'} testID="player-toggle" />
      {!playing ? (
        <Pressable style={styles.pbig} onPress={core.toggle} accessibilityRole="button" accessibilityLabel="Play" testID="player-play">
          <View style={{ marginLeft: 3 }}><PlayGlyph size={26} /></View>
        </Pressable>
      ) : null}
      <View style={styles.pctl}>
        <Text style={styles.time}>{tc(t)}</Text>
        <Pressable style={styles.pbar} onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)} onPress={(e) => { if (w) core.seek(Math.max(0, Math.min(len, (e.nativeEvent.locationX / w) * len))); }} accessibilityRole="adjustable" accessibilityLabel="Position">
          <View style={styles.track}><View style={[styles.fill, { width: `${len ? (t / len) * 100 : 0}%` }]} /></View>
        </Pressable>
        <Text style={styles.time}>{tc(len)}</Text>
      </View>
    </View>
  );
}

function SlideFilm({ slides, eyebrow, title, autoplay, onTime, ref }: Props) {
  const list = (slides.length ? slides : []).slice(0, 6);
  const n = Math.max(1, list.length);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const tRef = useRef(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    setPlaying(false);
  }, []);
  const set = useCallback((v: number) => { tRef.current = v; setT(v); onTime?.(v); }, [onTime]);
  const play = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    if (tRef.current >= SAMPLE_LEN - 0.05) set(0);
    setPlaying(true);
    timer.current = setInterval(() => {
      const v = Math.min(SAMPLE_LEN, tRef.current + 0.1);
      set(v);
      if (v >= SAMPLE_LEN) stop();
    }, 100);
  }, [set, stop]);
  const toggle = useCallback(() => (timer.current ? stop() : play()), [play, stop]);

  useImperativeHandle(ref, () => ({ pause: stop, time: () => tRef.current }), [stop]);
  useEffect(() => {
    const start = autoplay ? setTimeout(play, 0) : null;
    return () => {
      if (start) clearTimeout(start);
      if (timer.current) clearInterval(timer.current);
    };
  }, [autoplay, play]);

  const idx = Math.min(n - 1, Math.floor(t / (SAMPLE_LEN / n)));
  return (
    <Frame core={{ t, len: SAMPLE_LEN, playing, toggle, seek: set }} eyebrow={eyebrow} title={title} testID="player">
      {list.map((p, i) => <Slide key={i} pic={p} on={i === idx} playing={playing} />)}
    </Frame>
  );
}

function Slide({ pic, on, playing }: { pic: PicT; on: boolean; playing: boolean }) {
  const o = useState(() => new Animated.Value(on ? 1 : 0))[0];
  const s = useState(() => new Animated.Value(1.02))[0];
  useEffect(() => {
    Animated.timing(o, { toValue: on ? 1 : 0, duration: 900, useNativeDriver: true }).start();
    if (on && playing) {
      s.setValue(1.02);
      Animated.timing(s, { toValue: 1.14, duration: 9000, useNativeDriver: true }).start();
    }
  }, [on, playing, o, s]);
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: o, transform: [{ scale: s }] }]}>
      <Pic pic={pic} style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}

function VideoFilm({ url, eyebrow, title, autoplay, onTime, ref }: Props & { url: string }) {
  const player = useVideoPlayer(url, (p) => {
    p.timeUpdateEventInterval = 0.25;
    if (autoplay) p.play();
  });
  const [t, setT] = useState(0);
  const [len, setLen] = useState(0);
  const [playing, setPlaying] = useState(!!autoplay);
  useEventListener(player, 'timeUpdate', (e) => { setT(e.currentTime); onTime?.(e.currentTime); if (player.duration) setLen(player.duration); });
  useEventListener(player, 'playingChange', (e) => setPlaying(e.isPlaying));
  useImperativeHandle(ref, () => ({ pause: () => player.pause(), time: () => player.currentTime }), [player]);
  const toggle = () => (player.playing ? player.pause() : player.play());
  return (
    <Frame core={{ t, len: len || player.duration || 0, playing, toggle, seek: (v) => seekTo(player, v) }} eyebrow={eyebrow} title={title} testID="player">
      <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls={false} />
    </Frame>
  );
}

function seekTo(p: { currentTime: number }, v: number) {
  p.currentTime = v;
}

const styles = StyleSheet.create({
  player: { height: '100%', maxHeight: 600, aspectRatio: 9 / 16, maxWidth: '100%', alignSelf: 'center', borderRadius: 20, overflow: 'hidden', backgroundColor: colors.darkPlayer },
  scrim: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, ...gradient('linear-gradient(to top, rgba(0,0,0,0.6), rgba(0,0,0,0) 45%)') },
  ptitle: { position: 'absolute', left: 18, right: 18, bottom: 64 },
  ey: { fontSize: 12, fontWeight: '600', color: colors.white, opacity: 0.9, marginBottom: 4 },
  st: { fontSize: 24, lineHeight: 26, fontWeight: '800', letterSpacing: -0.5, color: colors.white },
  pend: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: colors.dark, alignItems: 'center', justifyContent: 'center', gap: 6 },
  endS: { fontSize: 12, color: colors.darkSub },
  ptap: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 44 },
  pbig: { position: 'absolute', left: '50%', top: '50%', marginLeft: -34, marginTop: -34, width: 68, height: 68, borderRadius: 34, backgroundColor: 'rgba(255,255,255,0.95)', alignItems: 'center', justifyContent: 'center' },
  pctl: { position: 'absolute', left: 14, right: 14, bottom: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  time: { color: colors.white, fontSize: 12, fontWeight: '600', fontVariant: ['tabular-nums'] },
  pbar: { flex: 1, height: 24, justifyContent: 'center' },
  track: { height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.35)', overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: colors.white },
});
