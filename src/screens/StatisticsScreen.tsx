import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';

const stats = [
  { id: '1', label: 'Độ ẩm hiện tại', value: '45%' },
  { id: '2', label: 'Số lần tưới hôm nay', value: '4 lần' },
  { id: '3', label: 'Tổng số lần tưới', value: '76 lần' },
  { id: '4', label: 'Chế độ hiện tại', value: 'Tự động' },
];

export default function StatisticsScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.screenTitle}>Thống kê</Text>
      <View style={styles.grid}>
        {stats.map((item) => (
          <View key={item.id} style={styles.statCard}>
            <Text style={styles.statValue}>{item.value}</Text>
            <Text style={styles.statLabel}>{item.label}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F8F8' },
  contentContainer: { paddingTop: 18, paddingBottom: 140, paddingHorizontal: 18 },
  screenTitle: { fontSize: 22, fontWeight: 'bold', color: '#388E3C', marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  statCard: { width: '48%', backgroundColor: '#fff', borderRadius: 16, padding: 18, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  statValue: { fontSize: 20, fontWeight: 'bold', color: '#222', marginBottom: 8 },
  statLabel: { color: '#757575', fontSize: 13 },
});
