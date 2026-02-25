import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../src/contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';
import { BarChart } from 'react-native-gifted-charts';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL;
const { width } = Dimensions.get('window');

interface DashboardStats {
  total_referrals: number;
  total_sales: number;
  total_incentives: number;
  weekly_incentives: number;
  journey_level: string;
  referrals_by_level: Record<string, number>;
  recent_referrals: any[];
  recent_sales: any[];
  has_silver_nft: boolean;
  has_gold_nft: boolean;
}

export default function Dashboard() {
  const { user, token } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboard = async () => {
    try {
      console.log('Fetching dashboard with token:', token ? 'Token present' : 'No token');
      console.log('API URL:', `${API_URL}/api/dashboard/stats`);
      const response = await axios.get(`${API_URL}/api/dashboard/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log('Dashboard response:', JSON.stringify(response.data));
      setStats(response.data);
    } catch (error: any) {
      console.error('Error fetching dashboard:', error);
      console.error('Error details:', error.response?.data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboard();
  };

  const getJourneyLevelInfo = (level: string) => {
    const levels: Record<string, { icon: string; color: string; hi: string }> = {
      'Brand Ambassador': { icon: 'star', color: '#3b82f6', hi: 'ब्रांड ऐंबेसडर' },
      'Senior Brand Ambassador': { icon: 'star-half', color: '#8b5cf6', hi: 'सीनियर ब्रांड ऐंबेसडर' },
      'Soil Saviour': { icon: 'flower', color: '#10b981', hi: 'मृदा रक्षक' },
      'Organic Knighter': { icon: 'shield', color: '#f59e0b', hi: 'जैविक नाइटर' },
      'Sheriff': { icon: 'ribbon', color: '#ec4899', hi: 'शेरिफ' },
      'Boss': { icon: 'trophy', color: '#ef4444', hi: 'बॉस' },
    };
    return levels[level] || levels['Brand Ambassador'];
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#22c55e" />
      </View>
    );
  }

  const levelInfo = stats ? getJourneyLevelInfo(stats.journey_level) : null;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#22c55e" />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              {user?.language === 'hi' ? 'नमस्ते' : 'Hello'},
            </Text>
            <Text style={styles.userName}>{user?.name}</Text>
          </View>
          <View style={styles.nftBadges}>
            {stats?.has_silver_nft && (
              <View style={[styles.nftBadge, styles.silverBadge]}>
                <Ionicons name="medal" size={24} color="#9ca3af" />
              </View>
            )}
            {stats?.has_gold_nft && (
              <View style={[styles.nftBadge, styles.goldBadge]}>
                <Ionicons name="medal" size={24} color="#fbbf24" />
              </View>
            )}
          </View>
        </View>

        {/* Journey Level Card */}
        {stats && levelInfo && (
          <LinearGradient
            colors={[levelInfo.color, levelInfo.color + 'dd']}
            style={styles.journeyCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.journeyHeader}>
              <Ionicons name={levelInfo.icon as any} size={32} color="#fff" />
              <Text style={styles.journeyLevel}>{stats.journey_level}</Text>
            </View>
            <Text style={styles.journeyLevelHi}>{levelInfo.hi}</Text>
          </LinearGradient>
        )}

        {/* Stats Grid */}
        {stats && (
          <View style={styles.statsGrid}>
            <View style={[styles.statCard, styles.statCard1]}>
              <Ionicons name="people" size={24} color="#3b82f6" />
              <Text style={styles.statValue}>{stats.total_referrals}</Text>
              <Text style={styles.statLabel}>
                {user?.language === 'hi' ? 'कुल रेफरल' : 'Total Referrals'}
              </Text>
            </View>
            <View style={[styles.statCard, styles.statCard2]}>
              <Ionicons name="cash" size={24} color="#22c55e" />
              <Text style={styles.statValue}>₹{stats.total_sales.toLocaleString()}</Text>
              <Text style={styles.statLabel}>
                {user?.language === 'hi' ? 'कुल बिक्री' : 'Total Sales'}
              </Text>
            </View>
            <View style={[styles.statCard, styles.statCard3]}>
              <Ionicons name="trending-up" size={24} color="#f59e0b" />
              <Text style={styles.statValue}>₹{stats.total_incentives.toLocaleString()}</Text>
              <Text style={styles.statLabel}>
                {user?.language === 'hi' ? 'कुल प्रोत्साहन' : 'Total Incentives'}
              </Text>
            </View>
            <View style={[styles.statCard, styles.statCard4]}>
              <Ionicons name="calendar" size={24} color="#8b5cf6" />
              <Text style={styles.statValue}>₹{stats.weekly_incentives.toLocaleString()}</Text>
              <Text style={styles.statLabel}>
                {user?.language === 'hi' ? 'साप्ताहिक प्रोत्साहन' : 'Weekly Incentives'}
              </Text>
            </View>
          </View>
        )}

        {/* Recent Activity */}
        {stats && stats.recent_referrals.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {user?.language === 'hi' ? 'हाल के रेफरल' : 'Recent Referrals'}
            </Text>
            {stats.recent_referrals.map((ref, index) => (
              <View key={index} style={styles.activityItem}>
                <View style={styles.activityIcon}>
                  <Ionicons name="person-add" size={20} color="#22c55e" />
                </View>
                <View style={styles.activityContent}>
                  <Text style={styles.activityTitle}>{ref.referred_name}</Text>
                  <Text style={styles.activitySubtitle}>
                    Level {ref.level} • ₹{ref.incentive_earned}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {stats && stats.recent_sales.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {user?.language === 'hi' ? 'हाल की बिक्री' : 'Recent Sales'}
            </Text>
            {stats.recent_sales.map((sale, index) => (
              <View key={index} style={styles.activityItem}>
                <View style={styles.activityIcon}>
                  <Ionicons name="cart" size={20} color="#3b82f6" />
                </View>
                <View style={styles.activityContent}>
                  <Text style={styles.activityTitle}>{sale.product_name}</Text>
                  <Text style={styles.activitySubtitle}>
                    ₹{sale.amount} • {sale.farmer_count} farmer(s)
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 24,
  },
  greeting: {
    fontSize: 16,
    color: '#6b7280',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 4,
  },
  nftBadges: {
    flexDirection: 'row',
    gap: 8,
  },
  nftBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  silverBadge: {
    backgroundColor: '#e5e7eb',
  },
  goldBadge: {
    backgroundColor: '#fef3c7',
  },
  journeyCard: {
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
  },
  journeyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  journeyLevel: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 12,
  },
  journeyLevelHi: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    width: (width - 44) / 2,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  statCard1: {
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
  },
  statCard2: {
    borderLeftWidth: 4,
    borderLeftColor: '#22c55e',
  },
  statCard3: {
    borderLeftWidth: 4,
    borderLeftColor: '#f59e0b',
  },
  statCard4: {
    borderLeftWidth: 4,
    borderLeftColor: '#8b5cf6',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 12,
  },
  activityItem: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
    justifyContent: 'center',
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 2,
  },
  activitySubtitle: {
    fontSize: 12,
    color: '#6b7280',
  },
});
