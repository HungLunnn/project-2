import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';

export default function SettingsScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.screenTitle}>Cài đặt</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Thông tin thiết bị</Text>
        <Text style={styles.cardSubtitle}>Tên thiết bị: Smart Water Bot</Text>
        <Text style={styles.cardSubtitle}>Mã thiết bị: SW-2025</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Ngưỡng tưới mặc định</Text>
        <Text style={styles.cardSubtitle}>40% độ ẩm</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Phiên bản ứng dụng</Text>
        <Text style={styles.cardSubtitle}>1.0.0</Text>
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
});
