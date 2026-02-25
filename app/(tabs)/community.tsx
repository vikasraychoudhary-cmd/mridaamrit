import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../src/contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function Community() {
  const { user } = useAuth();

  const programs = [
    {
      id: 1,
      title: 'ORG-HER',
      titleHi: 'ओआरजी-हर',
      description: 'Women groups for Panchagavya products',
      descriptionHi: 'पंचगव्य उत्पादों के लिए महिला समूह',
      icon: 'woman',
      color: '#ec4899',
      features: [
        'Cow-based product training',
        'Entrepreneurship support',
        'Market linkages',
        'Financial assistance',
      ],
    },
    {
      id: 2,
      title: 'RLME',
      titleHi: 'आरएलएमई',
      description: 'Kitchen garden + Livestock entrepreneurship',
      descriptionHi: 'रसोई बाग + पशुपालन उद्यमिता',
      icon: 'leaf',
      color: '#22c55e',
      features: [
        'Kitchen garden setup',
        'Livestock management',
        'Organic farming techniques',
        'Income generation',
      ],
    },
    {
      id: 3,
      title: 'GPS/DACS Stations',
      titleHi: 'जीपीएस/डीएसीएस स्टेशन',
      description: 'Soil testing and product sales centers',
      descriptionHi: 'मिट्टी परीक्षण और उत्पाद बिक्री केंद्र',
      icon: 'flask',
      color: '#3b82f6',
      features: [
        'Soil health analysis',
        'Product distribution',
        'Farmer consultation',
        'Technical support',
      ],
    },
  ];

  const nftTasks = [
    { title: 'Soil Testing', titleHi: 'मिट्टी परीक्षण', icon: 'analytics' },
    { title: 'Workshops', titleHi: 'कार्यशालाएं', icon: 'school' },
    { title: 'FPO Registration', titleHi: 'एफपीओ पंजीकरण', icon: 'document-text' },
    { title: 'Cow Shelter', titleHi: 'गौशाला गठन', icon: 'home' },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {user?.language === 'hi' ? 'समुदाय' : 'Community'}
        </Text>
        <Text style={styles.headerSubtitle}>
          {user?.language === 'hi'
            ? 'प्रोग्राम और प्रशिक्षण'
            : 'Programs & Training'}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Programs */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {user?.language === 'hi' ? 'समुदाय कार्यक्रम' : 'Community Programs'}
          </Text>
          {programs.map((program) => (
            <View key={program.id} style={styles.programCard}>
              <LinearGradient
                colors={[program.color, program.color + 'dd']}
                style={styles.programHeader}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <View style={styles.programTitleRow}>
                  <Ionicons name={program.icon as any} size={32} color="#fff" />
                  <View style={styles.programTitles}>
                    <Text style={styles.programTitle}>
                      {user?.language === 'hi' ? program.titleHi : program.title}
                    </Text>
                    <Text style={styles.programDescription}>
                      {user?.language === 'hi'
                        ? program.descriptionHi
                        : program.description}
                    </Text>
                  </View>
                </View>
              </LinearGradient>
              <View style={styles.programContent}>
                {program.features.map((feature, index) => (
                  <View key={index} style={styles.featureRow}>
                    <Ionicons name="checkmark-circle" size={20} color={program.color} />
                    <Text style={styles.featureText}>{feature}</Text>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>

        {/* NFT Tasks */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {user?.language === 'hi' ? 'एनएफटी कार्य' : 'NFT Tasks'}
          </Text>
          <View style={styles.nftInfo}>
            <Text style={styles.nftInfoText}>
              {user?.language === 'hi'
                ? 'इन कार्यों को पूरा करके NFT पुरस्कार प्राप्त करें'
                : 'Complete these tasks to earn NFT rewards'}
            </Text>
          </View>
          <View style={styles.taskGrid}>
            {nftTasks.map((task, index) => (
              <TouchableOpacity key={index} style={styles.taskCard}>
                <View style={styles.taskIcon}>
                  <Ionicons name={task.icon as any} size={28} color="#22c55e" />
                </View>
                <Text style={styles.taskTitle}>
                  {user?.language === 'hi' ? task.titleHi : task.title}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Contact Support */}
        <TouchableOpacity style={styles.supportCard}>
          <View style={styles.supportIcon}>
            <Ionicons name="help-circle" size={32} color="#22c55e" />
          </View>
          <View style={styles.supportContent}>
            <Text style={styles.supportTitle}>
              {user?.language === 'hi' ? 'सहायता चाहिए?' : 'Need Help?'}
            </Text>
            <Text style={styles.supportText}>
              {user?.language === 'hi'
                ? 'यक्ष फाउंडेशन से संपर्क करें'
                : 'Contact Yaksh Foundation'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#9ca3af" />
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
  header: {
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
  scrollContent: {
    paddingBottom: 24,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 16,
  },
  programCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
  },
  programHeader: {
    padding: 20,
  },
  programTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  programTitles: {
    flex: 1,
    marginLeft: 16,
  },
  programTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  programDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  programContent: {
    padding: 16,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureText: {
    fontSize: 14,
    color: '#374151',
    marginLeft: 12,
  },
  nftInfo: {
    backgroundColor: '#dbeafe',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  nftInfoText: {
    fontSize: 14,
    color: '#1e40af',
    textAlign: 'center',
  },
  taskGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  taskCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  taskIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#d1fae5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  taskTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    textAlign: 'center',
  },
  supportCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 24,
    alignItems: 'center',
  },
  supportIcon: {
    marginRight: 12,
  },
  supportContent: {
    flex: 1,
  },
  supportTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  supportText: {
    fontSize: 14,
    color: '#6b7280',
  },
});
