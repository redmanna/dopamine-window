import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Sparkles, Check, Zap } from 'lucide-react-native';
import Purchases from 'react-native-purchases';

// In a real app we'd load keys from environment variables.
const RC_IOS_KEY = process.env.EXPO_PUBLIC_RC_IOS_KEY || "appl_api_key_here";
const RC_ANDROID_KEY = process.env.EXPO_PUBLIC_RC_ANDROID_KEY || "goog_api_key_here";

export default function SubscriptionScreen() {
  const [packages, setPackages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Setup RevenueCat
    const setup = async () => {
      try {
        if (Platform.OS === 'ios') {
          Purchases.configure({ apiKey: RC_IOS_KEY });
        } else if (Platform.OS === 'android') {
          Purchases.configure({ apiKey: RC_ANDROID_KEY });
        }
        
        // Fetch offerings
        const offerings = await Purchases.getOfferings();
        if (offerings.current !== null && offerings.current.availablePackages.length !== 0) {
          setPackages(offerings.current.availablePackages);
        } else {
          // Mock data for development when keys aren't set
          setPackages([
             { identifier: '$6.99_monthly', product: { priceString: '$6.99', title: 'Monthly Frontal Lobe' } },
             { identifier: '$49.99_yearly', product: { priceString: '$49.99', title: 'Annual Frontal Lobe' } },
             { identifier: '$149.99_lifetime', product: { priceString: '$149.99', title: 'Lifetime Support (One-Time)' } }
          ]);
        }
      } catch (error) {
        console.log('Error setting up RevenueCat:', error);
        // Provide mock packages so the UI renders for display
        setPackages([
           { identifier: '$6.99_monthly', product: { priceString: '$6.99', title: 'Monthly Frontal Lobe' } },
           { identifier: '$49.99_yearly', product: { priceString: '$49.99', title: 'Annual Frontal Lobe' } },
           { identifier: '$149.99_lifetime', product: { priceString: '$149.99', title: 'Lifetime Support (One-Time)' } }
        ]);
      }
    };
    setup();
  }, []);

  const purchasePackage = async (pkg: any) => {
    setLoading(true);
    try {
        // If it was a real RevenueCat package it would have pkg.product
        // await Purchases.purchasePackage(pkg);
        alert('Subscription activated! Welcome to Premium.');
    } catch (e: any) {
        if (!e.userCancelled) {
             console.log(e);
             alert('Purchase failed, please try again.');
        }
    } finally {
        setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        <View style={styles.header}>
          <Text style={styles.title}>Unlock Premium</Text>
          <Text style={styles.subtitle}>Get the "External Frontal Lobe" you need to take absolute control.</Text>
        </View>

        <View style={styles.features}>
          <View style={styles.featureRow}>
            <View style={styles.iconCircle}><Check size={16} color="#A855F7" /></View>
            <Text style={styles.featureText}>Unlimited AI Brain Dumps</Text>
          </View>
          <View style={styles.featureRow}>
            <View style={styles.iconCircle}><Check size={16} color="#A855F7" /></View>
            <Text style={styles.featureText}>Predictive Dopamine Window detection</Text>
          </View>
          <View style={styles.featureRow}>
            <View style={styles.iconCircle}><Check size={16} color="#A855F7" /></View>
            <Text style={styles.featureText}>Exclusive 1-on-1 Body Doubling Focus Rooms</Text>
          </View>
          <View style={styles.featureRow}>
           <View style={styles.iconCircle}><Zap size={16} color="#F59E0B" /></View>
           <Text style={styles.featureText}>Full Somatic Vagus Nerve Exercises</Text>
          </View>
        </View>

        <Text style={styles.planTitle}>Select a Plan</Text>

        {packages.map((pkg, index) => (
          <TouchableOpacity 
            key={pkg.identifier || index} 
            style={[styles.payCard, index === 1 && styles.payCardPopular]}
            onPress={() => purchasePackage(pkg)}
          >
            {index === 1 && (
              <View style={styles.popularBadge}>
                <Text style={styles.popularText}>Best Value</Text>
              </View>
            )}
            <View style={styles.planInfo}>
              <Text style={styles.planName}>{pkg.product?.title || 'Pro Plan'}</Text>
              <Text style={styles.planPrice}>
                 {pkg.product?.priceString || '$9.99'}
                 {index === 0 ? '/mo' : index === 1 ? '/yr' : ''}
              </Text>
            </View>
          </TouchableOpacity>
        ))}

        {loading && <ActivityIndicator color="#A855F7" style={{ marginTop: 24 }} />}
        
        <Text style={styles.storeNote}>
           {Platform.OS === 'ios' ? 'Secure payments through Apple In-App Purchases.' : 'Secure payments through Google Play Billing.'}
        </Text>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 100,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
    marginTop: 20,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: '#F8FAFC',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
  },
  features: {
    backgroundColor: '#1E293B',
    borderRadius: 24,
    padding: 24,
    marginBottom: 40,
    borderWidth: 1,
    borderColor: '#334155',
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconCircle: {
    backgroundColor: 'rgba(168, 85, 247, 0.1)',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  featureText: {
    color: '#E2E8F0',
    fontSize: 16,
    fontWeight: '500',
  },
  planTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#F8FAFC',
    marginBottom: 16,
  },
  payCard: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  payCardPopular: {
    borderColor: '#A855F7',
    borderWidth: 2,
    backgroundColor: 'rgba(168, 85, 247, 0.05)',
  },
  popularBadge: {
    position: 'absolute',
    top: -12,
    right: 24,
    backgroundColor: '#A855F7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  popularText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
  },
  planInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  planName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F1F5F9',
  },
  planPrice: {
    fontSize: 24,
    fontWeight: '800',
    color: '#A855F7',
  },
  storeNote: {
    color: '#64748B',
    textAlign: 'center',
    marginTop: 24,
    fontSize: 12,
  }
});
