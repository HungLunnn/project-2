
import React from 'react';
import { View, TouchableOpacity, Text, Image, Switch, StyleSheet, Platform, StatusBar, ScrollView } from 'react-native';
import Slider from '@react-native-community/slider';
import { Ionicons, MaterialCommunityIcons, FontAwesome } from '@expo/vector-icons';
import { AnimatedCircularProgress } from 'react-native-circular-progress';
import HistoryScreen from './src/screens/HistoryScreen';
import StatisticsScreen from './src/screens/StatisticsScreen';
import SettingsScreen from './src/screens/SettingsScreen';

import useFirebaseSensors from './src/hooks/useFirebaseSensors';

type TabKey = 'Home' | 'History' | 'Statistics' | 'Settings';

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.warn('App error boundary caught an error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return null;
    }

    return this.props.children;
  }
}

function AppContent() {
  const [selectedTab, setSelectedTab] = React.useState<TabKey>('Home');

  const {
    moisture,
    pumpOn,
    threshold,
    isAuto,
    deviceIsOnline,
    setThreshold,
    updatePumpStatus,
    updateThreshold,
    updateAutoMode,
  } = useFirebaseSensors();

  const renderHomeContent = () => (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity>
          <Ionicons name="menu" size={28} color="#388E3C" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Smart Watering</Text>
        <TouchableOpacity>
          <Ionicons name="notifications-outline" size={26} color="#388E3C" />
        </TouchableOpacity>
      </View>
      <Text style={styles.subtitle}>Điều khiển tưới cây thông minh</Text>
      {/* Plant Status Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Cây của bạn</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Image source={require('./assets/plant.png')} style={styles.plantImg} />
          <View style={{ marginLeft: 12 }}>
            <Text style={styles.cardSubtitle}>Trạng thái hiện tại</Text>
            <View style={[styles.statusActive, deviceIsOnline ? styles.statusActiveOnline : styles.statusActiveOffline]}>
              <Text style={[styles.statusActiveText, deviceIsOnline ? styles.statusActiveTextOnline : styles.statusActiveTextOffline]}>{deviceIsOnline ? 'Đang hoạt động' : 'Không hoạt động'}</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
              <Ionicons name="wifi" size={16} color={deviceIsOnline ? '#388E3C' : '#D32F2F'} />
              <Text style={[styles.onlineText, { color: deviceIsOnline ? '#388E3C' : '#D32F2F' }]}>Kết nối: {deviceIsOnline ? 'Online' : 'Offline'}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Soil Moisture */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Tỷ lệ độ ẩm</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <AnimatedCircularProgress
            size={80}
            width={8}
            fill={moisture}
            tintColor="#388E3C"
            backgroundColor="#E0E0E0"
            rotation={0}
            lineCap="round"
          >
            {() => (
              <Text style={styles.moistureValue}>{moisture}%</Text>
            )}
          </AnimatedCircularProgress>
          <View style={{ marginLeft: 18 }}>
            <View style={styles.legendRow}><View style={[styles.legendDot, { backgroundColor: '#E57373' }]} /><Text style={styles.legendText}>0 - 30%  Khô</Text></View>
            <View style={styles.legendRow}><View style={[styles.legendDot, { backgroundColor: '#81C784' }]} /><Text style={styles.legendText}>30 - 60%  Độ ẩm tốt</Text></View>
            <View style={styles.legendRow}><View style={[styles.legendDot, { backgroundColor: '#4FC3F7' }]} /><Text style={styles.legendText}>60 - 100%  Quá ướt</Text></View>
          </View>
        </View>
      </View>

      {/* Watering Mode */}
      <View style={styles.card}>
        <View style={styles.modeRow}>
          <TouchableOpacity style={[styles.modeBtn, isAuto && styles.modeBtnActive]} onPress={() => updateAutoMode(true)}>
            <MaterialCommunityIcons name="robot" size={20} color={isAuto ? '#fff' : '#388E3C'} />
            <Text style={[styles.modeBtnText, isAuto && { color: '#fff' }]}>Tự động</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.modeBtn, !isAuto && styles.modeBtnActive]} onPress={() => updateAutoMode(false)}>
            <FontAwesome name="hand-o-right" size={20} color={!isAuto ? '#fff' : '#388E3C'} />
            <Text style={[styles.modeBtnText, !isAuto && { color: '#fff' }]}>Thủ công</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Pump Status */}
      <View style={styles.card}>
        <View style={styles.pumpRow}>
          <MaterialCommunityIcons name="pump" size={32} color="#388E3C" />
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.pumpStatus}>{pumpOn ? 'Bơm đang chạy' : 'Bơm dừng'}</Text>
            <Text style={styles.pumpTime}>Cập nhật: 10:30:45</Text>
          </View>
          <Switch
            value={pumpOn}
            onValueChange={handlePumpToggle}
            trackColor={{ false: '#E0E0E0', true: '#A5D6A7' }}
            thumbColor={pumpOn ? '#388E3C' : '#BDBDBD'}
          />
        </View>
      </View>

      {/* Moisture Threshold Slider */}
      <View style={styles.card}>
        <Text style={styles.sliderLabel}>Ngưỡng độ ẩm để tưới (Auto)   <Text style={{ color: '#388E3C', fontWeight: 'bold' }}>{threshold}%</Text></Text>
        <Slider
          style={{ width: '100%', height: 40 }}
          minimumValue={0}
          maximumValue={100}
          step={1}
          value={threshold}
          minimumTrackTintColor="#388E3C"
          maximumTrackTintColor="#E0E0E0"
          thumbTintColor="#388E3C"
          onValueChange={handleThresholdChange}
          onSlidingComplete={updateThreshold}
        />
        <View style={styles.sliderRangeRow}>
          <Text style={styles.sliderRangeText}>0%</Text>
          <Text style={styles.sliderRangeText}>50%</Text>
          <Text style={styles.sliderRangeText}>100%</Text>
        </View>
      </View>
    </ScrollView>
  );

  const handlePumpToggle = (value: boolean) => {
    if (isAuto) {
      updateAutoMode(false);
    }
    updatePumpStatus(value);
  };

  const handleThresholdChange = (value: number) => {
    setThreshold(Math.round(value));
  };

  return (
    <View style={styles.safeArea}>
      {selectedTab === 'Home' ? renderHomeContent() : selectedTab === 'History' ? <HistoryScreen /> : selectedTab === 'Statistics' ? <StatisticsScreen moisture={moisture} pumpOn={pumpOn} threshold={threshold} isAuto={isAuto} /> : <SettingsScreen />}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => setSelectedTab('Home')}>
          <Ionicons name="home" size={24} color={selectedTab === 'Home' ? '#388E3C' : '#757575'} />
          <Text style={selectedTab === 'Home' ? styles.navTextActive : styles.navText}>Trang chủ</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => setSelectedTab('History')}>
          <Ionicons name="time-outline" size={24} color={selectedTab === 'History' ? '#388E3C' : '#757575'} />
          <Text style={selectedTab === 'History' ? styles.navTextActive : styles.navText}>Lịch sử</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => setSelectedTab('Statistics')}>
          <Ionicons name="bar-chart-outline" size={24} color={selectedTab === 'Statistics' ? '#388E3C' : '#757575'} />
          <Text style={selectedTab === 'Statistics' ? styles.navTextActive : styles.navText}>Thống kê</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => setSelectedTab('Settings')}>
          <Ionicons name="settings-outline" size={24} color={selectedTab === 'Settings' ? '#388E3C' : '#757575'} />
          <Text style={selectedTab === 'Settings' ? styles.navTextActive : styles.navText}>Cài đặt</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F8F8F8', paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 0) : 0 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 18, paddingBottom: 0 },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#388E3C' },
  subtitle: { textAlign: 'center', color: '#757575', marginBottom: 10 },
  scrollContent: { paddingBottom: 120 },
  card: { backgroundColor: '#fff', borderRadius: 16, marginHorizontal: 18, marginVertical: 7, padding: 18, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  plantImg: { width: 56, height: 56, resizeMode: 'contain' },
  cardTitle: { fontWeight: 'bold', fontSize: 16, color: '#222', textAlign: 'center' },
  cardSubtitle: { color: '#757575', fontSize: 13 },
  statusActive: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 2, marginTop: 4, alignSelf: 'flex-start' },
  statusActiveOnline: { backgroundColor: '#E8F5E9' },
  statusActiveOffline: { backgroundColor: '#FFEBEE' },
  statusActiveText: { fontWeight: 'bold', fontSize: 13 },
  statusActiveTextOnline: { color: '#388E3C' },
  statusActiveTextOffline: { color: '#D32F2F' },
  onlineText: { color: '#388E3C', fontSize: 13, marginLeft: 4 },
  moistureValue: { fontWeight: 'bold', fontSize: 22, color: '#222' },
  legendRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  legendDot: { width: 14, height: 14, borderRadius: 7, marginRight: 8 },
  legendText: { color: '#757575', fontSize: 13 },
  modeRow: { flexDirection: 'row', justifyContent: 'space-between' },
  modeBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#388E3C', marginHorizontal: 4, backgroundColor: '#fff' },
  modeBtnActive: { backgroundColor: '#388E3C' },
  modeBtnText: { marginLeft: 8, color: '#388E3C', fontWeight: 'bold', fontSize: 15 },
  pumpRow: { flexDirection: 'row', alignItems: 'center' },
  pumpStatus: { color: '#388E3C', fontWeight: 'bold', fontSize: 16 },
  pumpTime: { color: '#757575', fontSize: 12 },
  sliderLabel: { color: '#757575', fontWeight: 'bold', marginBottom: 2 },
  sliderRangeRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -8 },
  sliderRangeText: { color: '#757575', fontSize: 12 },
  bottomNav: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', backgroundColor: '#fff', paddingVertical: 8, borderTopLeftRadius: 18, borderTopRightRadius: 18, elevation: 10, position: 'absolute', left: 0, right: 0, bottom: 0 },
  navItem: { alignItems: 'center', flex: 1 },
  navText: { color: '#757575', fontSize: 12, marginTop: 2 },
  navTextActive: { color: '#388E3C', fontWeight: 'bold', fontSize: 12, marginTop: 2 },
});
