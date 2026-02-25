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
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../src/contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

interface Product {
  _id: string;
  name: string;
  name_hi: string;
  description: string;
  description_hi: string;
  price: number;
  category: string;
  image_url: string;
}

export default function Products() {
  const { user, token } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [initialized, setInitialized] = useState(false);

  const fetchProducts = async () => {
    try {
      console.log('Fetching products from:', `${API_URL}/api/products/list`);
      const response = await axios.get(`${API_URL}/api/products/list`);
      console.log('Products response:', JSON.stringify(response.data).substring(0, 200));
      console.log('Products count:', response.data.length);
      if (response.data.length === 0 && !initialized) {
        console.log('No products found, initializing...');
        await initializeProducts();
      } else {
        console.log('Setting products:', response.data.length);
        setProducts(response.data);
      }
    } catch (error: any) {
      console.error('Error fetching products:', error);
      console.error('Error details:', error.response?.data || error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const initializeProducts = async () => {
    try {
      await axios.post(`${API_URL}/api/admin/init-products`);
      setInitialized(true);
      await fetchProducts();
    } catch (error) {
      console.error('Error initializing products:', error);
    }
  };

  const handleRecordSale = (product: Product) => {
    Alert.prompt(
      'Record Sale',
      `Enter sale amount for ${product.name}`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Record',
          onPress: async (amount) => {
            if (amount && parseFloat(amount) > 0) {
              await recordSale(product._id, parseFloat(amount));
            }
          },
        },
      ],
      'plain-text',
      '',
      'numeric'
    );
  };

  const recordSale = async (productId: string, amount: number) => {
    try {
      await axios.post(
        `${API_URL}/api/sales/create`,
        {
          product_id: productId,
          amount,
          farmer_count: 1,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      Alert.alert('Success', 'Sale recorded successfully!');
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to record sale');
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchProducts();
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
        <Text style={styles.headerTitle}>
          {user?.language === 'hi' ? 'उत्पाद' : 'Products'}
        </Text>
        <Text style={styles.headerSubtitle}>
          {user?.language === 'hi' ? 'MridaAmrit उत्पाद कैटलॉग' : 'MridaAmrit Product Catalog'}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#22c55e" />
        }
      >
        {products.map((product) => (
          <View key={product._id} style={styles.productCard}>
            <Image source={{ uri: product.image_url }} style={styles.productImage} />
            <View style={styles.productContent}>
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryText}>{product.category}</Text>
              </View>
              <Text style={styles.productName}>
                {user?.language === 'hi' ? product.name_hi : product.name}
              </Text>
              <Text style={styles.productDescription}>
                {user?.language === 'hi' ? product.description_hi : product.description}
              </Text>
              <View style={styles.productFooter}>
                <View>
                  <Text style={styles.priceLabel}>Price</Text>
                  <Text style={styles.price}>₹{product.price.toLocaleString()}</Text>
                </View>
                <TouchableOpacity
                  style={styles.recordButton}
                  onPress={() => handleRecordSale(product)}
                >
                  <Ionicons name="add-circle" size={20} color="#fff" />
                  <Text style={styles.recordButtonText}>Record Sale</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}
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
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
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
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  productCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
  },
  productImage: {
    width: '100%',
    height: 200,
    backgroundColor: '#f3f4f6',
  },
  productContent: {
    padding: 16,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#d1fae5',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#16a34a',
    textTransform: 'uppercase',
  },
  productName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
  },
  productDescription: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
    marginBottom: 16,
  },
  productFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 2,
  },
  price: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#22c55e',
  },
  recordButton: {
    flexDirection: 'row',
    backgroundColor: '#22c55e',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    gap: 6,
  },
  recordButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
});
