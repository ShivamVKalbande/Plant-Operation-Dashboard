// import React, { useEffect, useRef } from 'react';
// import {
//   Animated,
//   Dimensions,
//   Platform,
//   StyleSheet,
// } from 'react-native';
// import LinearGradient from 'react-native-linear-gradient';
// import { NativeStackScreenProps } from '@react-navigation/native-stack';
 
// type RootStackParamList = {
//   Splash: undefined;
//   Home: undefined;
// };
 
// type Props = NativeStackScreenProps<
//   RootStackParamList,
//   'Splash'
// >;
 
// const { width, height } = Dimensions.get('window');
 
// const isTablet = Math.min(width, height) >= 600;
// const isTV = Platform.isTV;
 
// const SplashScreen: React.FC<Props> = ({ navigation }) => {
//   const fadeAnim = useRef(new Animated.Value(0)).current;
//   const scaleAnim = useRef(new Animated.Value(0.85)).current;
 
//   useEffect(() => {
//     Animated.sequence([
//       Animated.parallel([
//         Animated.timing(fadeAnim, {
//           toValue: 1,
//           duration: 1200,
//           useNativeDriver: true,
//         }),
//         Animated.spring(scaleAnim, {
//           toValue: 1,
//           friction: 6,
//           useNativeDriver: true,
//         }),
//       ]),
 
//       Animated.delay(1200),
 
//       Animated.timing(fadeAnim, {
//         toValue: 0,
//         duration: 1000,
//         useNativeDriver: true,
//       }),
//     ]).start();
 
//     const timer = setTimeout(() => {
//       navigation.replace('Home');
//     }, 4000);
 
//     return () => clearTimeout(timer);
//   }, [fadeAnim, scaleAnim, navigation]);
 
//   return (
// <LinearGradient
//       colors={[
//         '#0F172A',
//         '#1E40AF',
//         '#2563EB',
//         '#60A5FA',
//       ]}
//       start={{ x: 0.1, y: 0 }}
//       end={{ x: 0.9, y: 1 }}
//       style={styles.container}
// >
// <Animated.Image
//         source={require('../assets/logo.png')}
//         resizeMode="contain"
//         style={[
//           styles.logo,
//           {
//             opacity: fadeAnim,
//             transform: [{ scale: scaleAnim }],
//           },
//         ]}
//       />
// </LinearGradient>
//   );
// };
 
// export default SplashScreen;
 
// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
 
//   logo: {
//     width: isTV
//       ? 280
//       : isTablet
//       ? 220
//       : width * 0.24,
 
//     height: isTV
//       ? 280
//       : isTablet
//       ? 220
//       : width * 0.24,
//   },
// });