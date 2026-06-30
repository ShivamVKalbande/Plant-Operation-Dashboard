import React, { useRef, useState } from 'react';
import {
  View,
  Image,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  useWindowDimensions,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { login } from './api/login';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function LoginScreen() {
  const { width, height } = useWindowDimensions();

  const isTablet = Math.min(width, height) >= 600;
  const isTV = Platform.isTV;

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showMpinScreen, setShowMpinScreen] = useState(false);

  const [loading, setLoading] = useState(false);
  const inputRefs = useRef([]);

  // OTP received from API
  const [actualOtp, setActualOtp] = useState('');

  // MPIN = OTP
  const [mpin, setMpin] = useState([
    '',
    '',
    '',
    '',
  ]);


  const [userId, setUserId] = useState(null);

  const logoSize = isTV
    ? 160
    : isTablet
      ? 120
      : 90;

 const mpinBoxSize =
  isTV
    ? 90
    : isTablet
    ? 70
    : Math.min(width * 0.16, 60);

  const updateMpin = (value, index) => {
    const temp = [...mpin];
    temp[index] = value.replace(/[^0-9]/g, '');
    setMpin(temp);

    if (value && index < mpin.length - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    if (!value && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleContinue = async () => {
    if (!username.trim()) {
      Alert.alert('Validation', 'Please enter username');
      return;
    }

    if (!password.trim()) {
      Alert.alert('Validation', 'Please enter password');
      return;
    }

    try {
      setLoading(true);

      const response = await login(
        username.trim(),
        password.trim()
      );

      console.log('LOGIN RESPONSE =>', response);

      if (!response?.success) {
        Alert.alert(
          'Login Failed',
          'Invalid Username or Password'
        );
        return;
      }

      setActualOtp(String(response.otp));
      setUserId(response.id);

      setShowMpinScreen(true);

      // Remove this in production
      Alert.alert(
        'OTP Received',
        `OTP: ${response.otp}`
      );
    } catch (error) {
      console.log(error);

      Alert.alert(
        'Error',
        'Unable to login'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    const enteredOtp = mpin.join('');

    if (enteredOtp.length !== 4) {
      Alert.alert(
        'Validation',
        'Please enter 4 digit OTP'
      );
      return;
    }

    if (enteredOtp !== actualOtp) {
      Alert.alert(
        'Invalid OTP',
        'Please enter correct OTP'
      );
      return;
    }

    try {
      await AsyncStorage.setItem(
        'userId',
        String(userId)
      );

      await AsyncStorage.setItem(
        'isLoggedIn',
        'true'
      );

      router.replace('/homepage');
    } catch (error) {
      console.log(error);

      Alert.alert(
        'Error',
        'Unable to save login session'
      );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <LinearGradient
          colors={['#0095da', '#42A5F5']}
          style={styles.header}
        >
          <TouchableOpacity
            style={styles.backBtn}
          >
            <Ionicons
              name="arrow-back"
              size={26}
              color="#FFF"
            />
          </TouchableOpacity>

          <View style={styles.logoContainer}>
            <View
              style={[
                styles.logoPlaceholder,
                {
                  width: logoSize,
                  height: logoSize,
                  borderRadius:
                    logoSize / 2,
                },
              ]}
            >
              <Image
                source={require('../assets/images/logoM.png')}
                style={{
                  width: logoSize - 15,
                  height: logoSize - 15,
                  resizeMode: 'contain',
                }}
              />
            </View>
          </View>
        </LinearGradient>

        {/* Card */}
        <View style={styles.card}>
          {!showMpinScreen ? (
            <>
              <Text style={styles.heading}>
                Login
              </Text>

              {/* Username */}
              <Text style={styles.label}>
                Username
              </Text>

              <View
                style={
                  styles.inputContainer
                }
              >
                <Feather
                  name="user"
                  size={20}
                  color="#6B7280"
                />

                <TextInput
                  style={styles.input}
                  placeholder="Enter Username"
                  placeholderTextColor="#9CA3AF"
                  value={username}
                  onChangeText={
                    setUsername
                  }
                  autoCapitalize="none"
                />
              </View>

              {/* Password */}
              <Text style={styles.label}>
                Password
              </Text>

              <View
                style={
                  styles.inputContainer
                }
              >
                <Feather
                  name="lock"
                  size={20}
                  color="#6B7280"
                />

                <TextInput
                  style={styles.input}
                  placeholder="Enter Password"
                  placeholderTextColor="#9CA3AF"
                  secureTextEntry={
                    !showPassword
                  }
                  value={password}
                  onChangeText={
                    setPassword
                  }
                />

                <TouchableOpacity
                  onPress={() =>
                    setShowPassword(
                      !showPassword
                    )
                  }
                >
                  <Feather
                    name={
                      showPassword
                        ? 'eye'
                        : 'eye-off'
                    }
                    size={20}
                    color="#6B7280"
                  />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.continueBtn}
                onPress={
                  handleContinue
                }
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text
                    style={
                      styles.continueText
                    }
                  >
                    Continue
                  </Text>
                )}
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.heading}>
                Enter OTP
              </Text>

              <Text style={styles.label}>
                OTP
              </Text>

              <View style={styles.mpinContainer}>
                {mpin.map((digit, index) => (
                  <TextInput
                    key={index}
                    ref={(ref) => {
                      inputRefs.current[index] = ref;
                    }}
                    maxLength={1}
                    keyboardType="number-pad"
                    value={digit}
                    onChangeText={(value) =>
                      updateMpin(value, index)
                    }
                    textAlign="center"
                    style={[
                      styles.mpinBox,
                      {
                        width: mpinBoxSize,
                        height: mpinBoxSize,
                      },
                    ]}
                  />
                ))}
              </View>

              <TouchableOpacity
                style={styles.continueBtn}
                onPress={
                  handleSubmit
                }
              >
                <Text
                  style={
                    styles.continueText
                  }
                >
                  Verify OTP
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  setShowMpinScreen(
                    false,
                  );
                  setMpin([
                    '',
                    '',
                    '',
                    '',
                  ]);
                }}
              >
                <Text
                  style={
                    styles.backToLogin
                  }
                >
                  Back to Login
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  scroll: {
    flexGrow: 1,
  },

  header: {
    height: 280,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    paddingHorizontal: 24,
    paddingTop: 20,
  },

  backBtn: {
    marginBottom: 20,
  },

  logoContainer: {
    alignItems: 'center',
  },

  logoPlaceholder: {
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: -30,
    borderRadius: 24,
    padding: 24,

    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 15,
    shadowOffset: {
      width: 0,
      height: 4,
    },

    elevation: 4,
  },

  heading: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 25,
  },

  label: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 58,
    marginBottom: 20,
  },

  input: {
    flex: 1,
    marginLeft: 10,
    color: '#111827',
  },

  continueBtn: {
    backgroundColor: '#0095da',
    height: 58,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },

  continueText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },

  mpinContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  mpinBox: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    textAlign: 'center',
    fontSize: 22,
    color: '#111827',
  },

  backToLogin: {
    textAlign: 'center',
    marginTop: 20,
    color: '#1565C0',
    fontWeight: '600',
  },
});