import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Users, Headphones, Video, Clock } from 'lucide-react-native';

export default function BodyDoublingScreen() {
  const [activeSession, setActiveSession] = useState(false);
  const [userCount] = useState(Math.floor(Math.random() * 20) + 5);

  const [activeUsers] = useState([
    { id: '1', name: 'You', color: '#334155' },
    { id: '2', name: 'FocusPartner_99', color: '#475569' },
    { id: '3', name: 'BusyBee', color: '#0F766E' },
    { id: '4', name: 'Guest_102', color: '#6B21A8' }
  ]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        <View style={styles.header}>
          <Users size={32} color="#10B981" />
          <Text style={styles.title}>Co-WorK Spaces</Text>
        </View>
        <Text style={styles.subtitle}>
          Virtual presence makes tasks 20-30% more manageable. Jump into a body-doubling session to get things done together.
        </Text>

        {!activeSession ? (
          <>
            <TouchableOpacity 
              style={styles.joinCard} 
              onPress={() => setActiveSession(true)}
            >
              <View style={styles.joinContent}>
                <Text style={styles.joinTitle}>Join General Focus Room</Text>
                <Text style={styles.joinDesc}>{userCount} Flowing right now • Audio Disabled</Text>
              </View>
              <View style={styles.joinIcon}>
                <Video size={24} color="#10B981" />
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.joinCard, styles.mutedCard]}>
              <View style={styles.joinContent}>
                <Text style={styles.joinTitle}>Vip Desk (Premium)</Text>
                <Text style={styles.joinDesc}>1-on-1 ADHD coach body doubling.</Text>
              </View>
              <View style={[styles.joinIcon, { backgroundColor: '#334155' }]}>
                <Headphones size={24} color="#64748B" />
              </View>
            </TouchableOpacity>
          </>
        ) : (
          <View style={styles.activeSessionContainer}>
            <View style={styles.videoGrid}>
              {activeUsers.map((user) => (
                <View key={user.id} style={[styles.videoBox, { backgroundColor: user.color }]}>
                  <Text style={styles.videoUser}>{user.name}</Text>
                </View>
              ))}
            </View>
            
            <View style={styles.sessionControls}>
              <View style={styles.timerBadge}>
                 <Clock size={16} color="#FBBF24" />
                 <Text style={styles.timerText}>24:10</Text>
              </View>
              <TouchableOpacity 
                 style={styles.leaveButton}
                 onPress={() => setActiveSession(false)}
              >
                  <Text style={styles.leaveText}>Leave Focus Room</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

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
    padding: 20,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#F8FAFC',
    marginLeft: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#94A3B8',
    lineHeight: 24,
    marginBottom: 32,
  },
  joinCard: {
    backgroundColor: '#1E293B',
    borderRadius: 24,
    padding: 24,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#334155',
  },
  mutedCard: {
    opacity: 0.6,
  },
  joinContent: {
    flex: 1,
  },
  joinTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#F1F5F9',
    marginBottom: 6,
  },
  joinDesc: {
    color: '#94A3B8',
    fontSize: 14,
  },
  joinIcon: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    padding: 16,
    borderRadius: 16,
  },
  activeSessionContainer: {
    flex: 1,
  },
  videoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 32,
  },
  videoBox: {
    width: '48%',
    aspectRatio: 1,
    backgroundColor: '#334155',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoUser: {
    color: '#F1F5F9',
    fontWeight: '600',
    fontSize: 16,
  },
  sessionControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  timerText: {
    color: '#FBBF24',
    fontWeight: '700',
    fontSize: 16,
    marginLeft: 8,
  },
  leaveButton: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 16,
  },
  leaveText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 16,
  }
});
