import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { ref, onValue, update } from "firebase/database";
import { db } from '../firebase/firebaseConfig';


export default function SettingsScreen() {
  const [wifiName, setWifiName] = useState('');
  const [wifiPassword, setWifiPassword] = useState('');
  const [espIp, setEspIp] = useState('192.168.4.1');
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    const wifiRef = ref(db, "settings/wifi");
    const espRef = ref(db, "settings/espIp");

    const unsubscribeWifi = onValue(wifiRef, (snapshot) => {
      const data = snapshot.val();

      if (data) {
        setWifiName(data.ssid || '');
        setWifiPassword(data.password || '');
      }
    });

    const unsubscribeEsp = onValue(espRef, (snapshot) => {
      const value = snapshot.val();
      if (value) {
        setEspIp(String(value));
      }
    });

    return () => {
      unsubscribeWifi();
      unsubscribeEsp();
    };
  }, []);

  const sendWifiToEsp = async (ssid: string, password: string) => {
    const url = `http://192.168.4.1/config`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body:
          `ssid=${encodeURIComponent(ssid)}` +
          `&password=${encodeURIComponent(password)}`,
      });

      if (!response.ok) {
        throw new Error('ESP không phản hồi');
      }

      const result = await response.text();
      console.log('ESP response:', result);
      return true;
    } catch (error) {
      console.error('Failed to send Wi-Fi config to ESP:', error);
      return false;
    }
  };

  const saveWifi = () => {
    if (!wifiName.trim() || !wifiPassword.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên Wi‑Fi và mật khẩu trước khi lưu.');
      return;
    }

    setIsSending(true);

    Alert.alert(
      'Chọn trường hợp lưu Wi‑Fi',
      'Bạn muốn cấu hình Wi‑Fi cho ESP theo trường hợp nào?',
      [
        {
          text: 'ESP chưa cấu hình Wi‑Fi',
          onPress: () => {
            Alert.alert(
              'Hướng dẫn kết nối ESP',
              'Vui lòng kết nối điện thoại với mạng Wi‑Fi do ESP phát ra trước, sau đó nhấn Tiếp tục để gửi thông tin Wi‑Fi cho ESP.',
              [
                {
                  text: 'Tiếp tục',
                  onPress: async () => {
                    const success = await sendWifiToEsp(wifiName, wifiPassword);
                    setIsSending(false);

                    if (success) {
                      update(ref(db, 'settings/wifi'), {
                        ssid: wifiName,
                        password: wifiPassword,
                        update: true,
                      });
                      Alert.alert(
                        'Thông báo',
                        'Đã gửi thông tin Wi‑Fi tới ESP thành công.'
                      );
                    } else {
                      Alert.alert('Lỗi', 'ESP không phản hồi. Vui lòng kiểm tra kết nối và thử lại.');
                    }
                  },
                },
                {
                  text: 'Huỷ',
                  style: 'cancel',
                  onPress: () => setIsSending(false),
                },
              ]
            );
          },
        },
        {
          text: 'ESP đã kết nối Wi-Fi khác',
          onPress: async () => {
            try {
              await update(ref(db, "settings/wifi"), {
                ssid: wifiName,
                password: wifiPassword,
                update: true,
                mode: "station",
              });

              setIsSending(false);

              Alert.alert(
                "Thành công",
                "Đã gửi cấu hình WiFi lên Firebase. ESP sẽ tự cập nhật khi nhận được."
              );
            } catch (error) {
              setIsSending(false);

              Alert.alert(
                "Lỗi",
                "Không thể cập nhật Firebase."
              );

              console.error(error);
            }
          },
        },
        {
          text: 'Huỷ',
          style: 'cancel',
          onPress: () => setIsSending(false),
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.screenTitle}>Cài đặt</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Thông tin thiết bị</Text>
        <Text style={styles.cardSubtitle}>Tên thiết bị: Smart Water Bot</Text>
        <Text style={styles.cardSubtitle}>Mã thiết bị: SW-2025</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Phiên bản ứng dụng</Text>
        <Text style={styles.cardSubtitle}>1.0.0</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Cài đặt WiFi</Text>
        <TextInput
          style={styles.input}
          placeholder="Tên mạng"
          value={wifiName}
          onChangeText={setWifiName}
        />
        <TextInput
          style={styles.input}
          placeholder="Mật khẩu"
          value={wifiPassword}
          onChangeText={setWifiPassword}
          secureTextEntry
        />
        {isSending ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="small" color="#388E3C" />
            <Text style={styles.loadingText}>Đang chờ phản hồi từ ESP...</Text>
          </View>
        ) : (
          <TouchableOpacity onPress={saveWifi} style={{ marginTop: 12, backgroundColor: '#388E3C', paddingVertical: 8, borderRadius: 8 }}>
            <Text style={{ color: '#fff', fontWeight: 'bold', textAlign: 'center' }}>Lưu</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );

}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F8F8' },
  contentContainer: { paddingTop: 18, paddingBottom: 140, paddingHorizontal: 18 },
  screenTitle: { fontSize: 22, fontWeight: 'bold', color: '#388E3C', marginBottom: 12 },
  card: { backgroundColor: '#fff', borderRadius: 16, marginBottom: 12, padding: 18, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#222', marginBottom: 8 },
  cardSubtitle: { color: '#757575', fontSize: 13, lineHeight: 20 },
  input: { borderWidth: 1, borderColor: '#D0D0D0', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 10, color: '#222' },
  helperText: { color: '#757575', fontSize: 12, lineHeight: 18, marginBottom: 4 },
  loadingBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 12, paddingVertical: 10 },
  loadingText: { marginLeft: 8, color: '#388E3C', fontWeight: '600' },
});
