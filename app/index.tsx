import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Platform,
  StyleSheet,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
 
const { width, height } = Dimensions.get('window');
 
const isTablet = Math.min(width, height) >= 600;
const isTV = Platform.isTV;
 
export default function SplashScreen() {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
 
  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
 
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 5,
          useNativeDriver: true,
        }),
      ]),
 
      Animated.delay(1200),
 
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: true,
      }),
    ]).start();
 
    const timer = setTimeout(() => {
      router.replace('/login');
    }, 4000);
 
    return () => clearTimeout(timer);
  }, [fadeAnim, scaleAnim]);
 
  const logoSize = isTV
    ? 280
    : isTablet
    ? 220
    : width * 0.28;
 
  return (
<LinearGradient
      colors={[
        '#0A2342',
        '#0F4C81',
        '#1E88E5',
        '#42A5F5',
      ]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
>
      {/* Top Glow */}
<View style={styles.glowTop} />
 
      {/* Bottom Glow */}
<View style={styles.glowBottom} />
 
      <Animated.Image
        source={require('../assets/images/logo.png')}
        resizeMode="contain"
        style={[
          styles.logo,
          {
            width: logoSize,
            height: logoSize,
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      />
</LinearGradient>
  );
}
 
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
 
  glowTop: {
    position: 'absolute',
    width: 400,
    height: 400,
    borderRadius: 200,
    backgroundColor: 'rgba(255,255,255,0.08)',
    top: -120,
    right: -120,
  },
 
  glowBottom: {
    position: 'absolute',
    width: 350,
    height: 350,
    borderRadius: 175,
    backgroundColor: 'rgba(255,255,255,0.06)',
    bottom: -120,
    left: -120,
  },
 
  logo: {
    zIndex: 10,
  },
});