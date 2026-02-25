import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../src/contexts/AuthContext';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

interface Profile {
  journey_level: string;
  total_referrals: number;
  total_sales: number;
  total_incentives: number;
  monthly_stipend: number;
  mobile_allowance: number;
  da: number;
  travel_expenses: number;
  has_silver_nft: boolean;
  has_gold_nft: boolean;
}

export default function Profile() {
  const { user, token, logout } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/user/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProfile(response.data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/(auth)/welcome');
          },
        },
      ],
      { cancelable: true }
    );
  };

  const handleIssueNFT = async (type: 'silver' | 'gold') => {
    try {
      await axios.post(
        `${API_URL}/api/nfts/issue?nft_type=${type}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      Alert.alert('Success', `${type.toUpperCase()} NFT issued successfully!`);
      await fetchProfile();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to issue NFT');
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#22c55e" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{user?.name.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={styles.journeyBadge}>
              <Ionicons name="star" size={16} color="#fff" />
            </View>
          </View>
          <Text style={styles.userName}>{user?.name}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>{profile?.journey_level || 'Brand Ambassador'}</Text>
          </View>
        </View>

        {/* Profile Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {user?.language === 'hi' ? 'प्रोफाइल जानकारी' : 'Profile Information'}
          </Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Ionicons name="call" size={20} color="#6b7280" />
              <Text style={styles.infoLabel}>
                {user?.language === 'hi' ? 'फोन' : 'Phone'}
              </Text>
              <Text style={styles.infoValue}>{user?.phone}</Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="language" size={20} color="#6b7280" />
              <Text style={styles.infoLabel}>
                {user?.language === 'hi' ? 'भाषा' : 'Language'}
              </Text>
              <Text style={styles.infoValue}>
                {user?.language === 'hi' ? 'हिंदी' : 'English'}
              </Text>
            </View>
          </View>
        </View>

        {/* Benefits */}
        {profile && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {user?.language === 'hi' ? 'फ़ायदे' : 'Benefits'}
            </Text>
            <View style={styles.benefitsGrid}>
              <View style={styles.benefitCard}>
                <Text style={styles.benefitLabel}>Monthly Stipend</Text>
                <Text style={styles.benefitValue}>₹{profile.monthly_stipend}</Text>
              </View>
              <View style={styles.benefitCard}>
                <Text style={styles.benefitLabel}>Mobile Allowance</Text>
                <Text style={styles.benefitValue}>₹{profile.mobile_allowance}</Text>
              </View>
              <View style={styles.benefitCard}>
                <Text style={styles.benefitLabel}>DA</Text>
                <Text style={styles.benefitValue}>₹{profile.da}</Text>
              </View>
              <View style={styles.benefitCard}>
                <Text style={styles.benefitLabel}>Travel Expenses</Text>
                <Text style={styles.benefitValue}>₹{profile.travel_expenses}</Text>
              </View>
            </View>
          </View>
        )}

        {/* NFT Section */}
        {profile && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {user?.language === 'hi' ? 'एनएफटी पुरस्कार' : 'NFT Rewards'}
            </Text>
            <View style={styles.nftCards}>
              <View
                style={[
                  styles.nftCard,
                  profile.has_silver_nft && styles.nftCardActive,
                ]}
              >
                <Ionicons
                  name="medal"
                  size={48}
                  color={profile.has_silver_nft ? '#9ca3af' : '#d1d5db'}
                />
                <Text style={styles.nftTitle}>Silver NFT</Text>
                <Text style={styles.nftSubtitle}>Sheriff Level</Text>
                {!profile.has_silver_nft && profile.journey_level === 'Sheriff' && (
                  <TouchableOpacity
                    style={styles.issueButton}
                    onPress={() => handleIssueNFT('silver')}
                  >
                    <Text style={styles.issueButtonText}>Claim</Text>
                  </TouchableOpacity>
                )}
                {profile.has_silver_nft && (
                  <View style={styles.ownedBadge}>
                    <Text style={styles.ownedText}>Owned</Text>
                  </View>
                )}
              </View>
              <View
                style={[
                  styles.nftCard,
                  profile.has_gold_nft && styles.nftCardActive,
                ]}
              >
                <Ionicons
                  name="medal"
                  size={48}
                  color={profile.has_gold_nft ? '#fbbf24' : '#d1d5db'}
                />
                <Text style={styles.nftTitle}>Gold NFT</Text>
                <Text style={styles.nftSubtitle}>Boss Level</Text>
                {!profile.has_gold_nft && profile.journey_level === 'Boss' && (
                  <TouchableOpacity
                    style={styles.issueButton}
                    onPress={() => handleIssueNFT('gold')}
                  >
                    <Text style={styles.issueButtonText}>Claim</Text>
                  </TouchableOpacity>
                )}
                {profile.has_gold_nft && (
                  <View style={styles.ownedBadge}>
                    <Text style={styles.ownedText}>Owned</Text>
                  </View>
                )}
              </View>
            </View>
          </View>
        )}

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out" size={20} color="#ef4444" />
          <Text style={styles.logoutText}>
            {user?.language === 'hi' ? 'लॉग आउट' : 'Logout'}
          </Text>
        </TouchableOpacity>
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
    paddingBottom: 40,
  },
  header: {
    backgroundColor: '#fff',
    paddingTop: 32,
    paddingBottom: 24,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#22c55e',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#fff',
  },
  journeyBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f59e0b',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 12,
  },
  roleBadge: {
    backgroundColor: '#d1fae5',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
  },
  roleText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#16a34a',
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  infoLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginLeft: 12,
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  benefitsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  benefitCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
  },
  benefitLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 8,
  },
  benefitValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#22c55e',
  },
  nftCards: {
    flexDirection: 'row',
    gap: 12,
  },
  nftCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#f3f4f6',
  },
  nftCardActive: {
    borderColor: '#22c55e',
  },
  nftTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 12,
    marginBottom: 4,
  },
  nftSubtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 12,
  },
  issueButton: {
    backgroundColor: '#22c55e',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  issueButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  ownedBadge: {
    backgroundColor: '#d1fae5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  ownedText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#16a34a',
  },
  logoutButton: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 24,
    paddingVertical: 16,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ef4444',
    marginLeft: 8,
  },
});
