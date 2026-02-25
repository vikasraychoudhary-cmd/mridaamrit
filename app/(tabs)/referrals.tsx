import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../src/contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

interface Referral {
  _id: string;
  referrer_id: string;
  referred_name: string;
  referred_email: string;
  level: number;
  incentive_earned: number;
  date: string;
}

export default function Referrals() {
  const { user, token } = useAuth();
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [newReferral, setNewReferral] = useState({
    name: '',
    email: '',
    phone: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchReferrals = async () => {
    try {
      console.log('Fetching referrals with token:', token ? 'Token present' : 'No token');
      const response = await axios.get(`${API_URL}/api/referrals/list`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log('Referrals response:', JSON.stringify(response.data).substring(0, 200));
      console.log('Referrals count:', response.data.length);
      setReferrals(response.data);
    } catch (error: any) {
      console.error('Error fetching referrals:', error);
      console.error('Error details:', error.response?.data || error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleAddReferral = async () => {
    if (!newReferral.name || !newReferral.email || !newReferral.phone) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setSubmitting(true);
    try {
      await axios.post(
        `${API_URL}/api/referrals/create`,
        {
          referred_name: newReferral.name,
          referred_email: newReferral.email,
          referred_phone: newReferral.phone,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      Alert.alert('Success', 'Referral added successfully!');
      setModalVisible(false);
      setNewReferral({ name: '', email: '', phone: '' });
      await fetchReferrals();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to add referral');
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    fetchReferrals();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchReferrals();
  };

  const getLevelInfo = (level: number) => {
    const colors = ['#3b82f6', '#8b5cf6', '#22c55e', '#f59e0b', '#ec4899', '#ef4444'];
    const incentives = [499, 80, 60, 40, 20, 10];
    const color = level <= 5 ? colors[level - 1] : colors[5];
    const incentive = level <= 5 ? incentives[level - 1] : incentives[5];
    return { color, incentive };
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#22c55e" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>
            {user?.language === 'hi' ? 'रेफरल' : 'Referrals'}
          </Text>
          <Text style={styles.headerSubtitle}>{referrals.length} total referrals</Text>
        </View>
        <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
          <Ionicons name="add-circle" size={32} color="#22c55e" />
        </TouchableOpacity>
      </View>

      {/* Incentive Info */}
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>
          {user?.language === 'hi' ? 'प्रोत्साहन संरचना' : 'Incentive Structure'}
        </Text>
        <View style={styles.levelGrid}>
          {[1, 2, 3, 4, 5, 6].map((level) => {
            const { color, incentive } = getLevelInfo(level);
            return (
              <View key={level} style={[styles.levelCard, { borderLeftColor: color }]}>
                <Text style={styles.levelNumber}>L{level}</Text>
                <Text style={styles.levelIncentive}>₹{incentive}</Text>
              </View>
            );
          })}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#22c55e" />
        }
      >
        {referrals.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={64} color="#d1d5db" />
            <Text style={styles.emptyText}>
              {user?.language === 'hi'
                ? 'अभी तक कोई रेफरल नहीं'
                : 'No referrals yet'}
            </Text>
            <Text style={styles.emptySubtext}>Add your first referral to start earning!</Text>
          </View>
        ) : (
          referrals.map((referral) => {
            const { color } = getLevelInfo(referral.level);
            return (
              <View key={referral._id} style={styles.referralCard}>
                <View style={[styles.levelBadge, { backgroundColor: color }]}>
                  <Text style={styles.levelBadgeText}>L{referral.level}</Text>
                </View>
                <View style={styles.referralContent}>
                  <Text style={styles.referralName}>{referral.referred_name}</Text>
                  <Text style={styles.referralEmail}>{referral.referred_email}</Text>
                  <View style={styles.referralFooter}>
                    <Text style={styles.incentiveText}>
                      ₹{referral.incentive_earned} earned
                    </Text>
                    <Text style={styles.dateText}>
                      {new Date(referral.date).toLocaleDateString()}
                    </Text>
                  </View>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Add Referral Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New Referral</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#000" />
              </TouchableOpacity>
            </View>

            <View style={styles.modalForm}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Full Name</Text>
                <TextInput
                  style={styles.textInput}
                  value={newReferral.name}
                  onChangeText={(text) => setNewReferral({ ...newReferral, name: text })}
                  placeholder="Enter full name"
                  placeholderTextColor="#9ca3af"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Email</Text>
                <TextInput
                  style={styles.textInput}
                  value={newReferral.email}
                  onChangeText={(text) => setNewReferral({ ...newReferral, email: text })}
                  placeholder="Enter email"
                  placeholderTextColor="#9ca3af"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Phone</Text>
                <TextInput
                  style={styles.textInput}
                  value={newReferral.phone}
                  onChangeText={(text) => setNewReferral({ ...newReferral, phone: text })}
                  placeholder="Enter phone number"
                  placeholderTextColor="#9ca3af"
                  keyboardType="phone-pad"
                />
              </View>

              <TouchableOpacity
                style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
                onPress={handleAddReferral}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.submitButtonText}>Add Referral</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  addButton: {
    padding: 4,
  },
  infoCard: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12,
  },
  levelGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  levelCard: {
    flex: 1,
    minWidth: 100,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 3,
    alignItems: 'center',
  },
  levelNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 4,
  },
  levelIncentive: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6b7280',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 8,
  },
  referralCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  levelBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  levelBadgeText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  referralContent: {
    flex: 1,
  },
  referralName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  referralEmail: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  referralFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  incentiveText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#22c55e',
  },
  dateText: {
    fontSize: 12,
    color: '#9ca3af',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
  modalForm: {
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#000',
  },
  submitButton: {
    backgroundColor: '#22c55e',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  submitButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
});
