import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';

const historyData = [
  { id: '1', time: '08:15', action: 'Tưới cây tự động' },
  { id: '2', time: '12:30', action: 'Tưới cây thủ công' },
  { id: '3', time: '15:45', action: 'Tưới cây tự động' },
  { id: '4', time: '19:00', action: 'Tưới cây thủ công' },
];

export default function HistoryScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.screenTitle}>Lịch sử tưới</Text>
      {historyData.map((item) => (
        <View key={item.id} style={styles.card}>
          <Text style={styles.cardTitle}>{item.action}</Text>
          <Text style={styles.cardSubtitle}>{item.time}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F8F8' },
  contentContainer: { paddingTop: 18, paddingBottom: 140 },
  screenTitle: { fontSize: 22, fontWeight: 'bold', color: '#388E3C', paddingHorizontal: 18, marginBottom: 8 },
  card: { backgroundColor: '#fff', borderRadius: 16, marginHorizontal: 18, marginVertical: 7, padding: 18, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#222', marginBottom: 6 },
  cardSubtitle: { color: '#757575', fontSize: 13 },
});
