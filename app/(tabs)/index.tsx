import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Play, CheckCircle2, Circle, Flame, Sparkles, Wind, Battery, BatteryLow } from 'lucide-react-native';
import { Pedometer } from 'expo-sensors';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true
  }),
});

export default function PlannerScreen() {
  const [dopamineWindow, setDopamineWindow] = useState(false);
  const [stepCount, setStepCount] = useState(0);

  useEffect(() => {
    let subscription: Pedometer.Subscription | null = null;
    
    // Load persisted step count on mount
    const loadSteps = async () => {
      try {
        const storedSteps = await AsyncStorage.getItem('@step_count');
        if (storedSteps !== null) setStepCount(parseInt(storedSteps, 10));
      } catch (e) {
        console.error('Failed to load step count.', e);
      }
    };
    loadSteps();

    const subscribePedometer = async () => {
      const isAvailable = await Pedometer.isAvailableAsync();
      if (isAvailable) {
        subscription = Pedometer.watchStepCount(async result => {
          const newStepCount = stepCount + result.steps; // Assuming result.steps is delta
          setStepCount(newStepCount);
          
          try {
             await AsyncStorage.setItem('@step_count', newStepCount.toString());
          } catch (e) {
             console.error('Failed to save step count.', e);
          }

          // If the user has taken more than 10 steps (for demo purposes) rapidly, 
          // we assume a 'dopamine spike' due to movement/activity
          if (newStepCount > 10 && !dopamineWindow) {
            setDopamineWindow(true);
            await Notifications.scheduleNotificationAsync({
              content: {
                title: "Peak Focus Energy ⚡",
                body: "Sensors indicate recent movement. Great time for heavy tasks!",
              },
              trigger: null,
            });
          }
        });
      }
    };
    subscribePedometer();

    return () => {
      if (subscription) subscription.remove();
    };
  }, [dopamineWindow, stepCount]);

  useEffect(() => {
    const requestPermissions = async () => {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        console.log('Notification permissions not granted');
      }
    };
    requestPermissions();
  }, []);

  const [tasks, setTasks] = useState<any[]>([]);

  const [missedTask, setMissedTask] = useState<any>(null);

  const [streak, setStreak] = useState(0);

  const [feedbackTask, setFeedbackTask] = useState<string | null>(null);

  const toggleTask = (taskId: number) => {
    setTasks(tasks.map(t => {
      if (t.id === taskId) {
        if (!t.completed) {
           setTimeout(() => setFeedbackTask(t.title), 500);
        }
        return { ...t, completed: !t.completed };
      }
      return t;
    }));
  };

  const toggleSubtask = (taskId: number, subtaskId: number) => {
    setTasks(tasks.map(t => {
      if (t.id === taskId && t.subtasks) {
        const updatedSubtasks = t.subtasks.map((st: any) => 
          st.id === subtaskId ? { ...st, completed: !st.completed } : st
        );
        const allCompleted = updatedSubtasks.every((st: any) => st.completed);
        if (allCompleted && !t.completed) {
           setTimeout(() => setFeedbackTask(t.title), 500);
        }
        return { ...t, subtasks: updatedSubtasks, completed: allCompleted };
      }
      return t;
    }));
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Header - Dopamine Window Status */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              {new Date().getHours() < 12 ? 'Good Morning' : new Date().getHours() < 18 ? 'Good Afternoon' : 'Good Evening'}!
            </Text>
            <Text style={styles.date}>Today is a great day to start.</Text>
          </View>
          <View style={styles.streakBadge}>
            <Flame size={20} color={streak > 0 ? "#F59E0B" : "#64748B"} />
            <Text style={[styles.streakText, streak === 0 && { color: '#64748B' }]}>{streak} Days</Text>
          </View>
        </View>

        {/* Focus Energy Card */}
        {dopamineWindow ? (
          <View style={styles.dopamineCard}>
            <View style={styles.dopamineHeader}>
              <Sparkles size={24} color="#A855F7" />
              <Text style={styles.dopamineTitle}>Peak Focus Energy</Text>
            </View>
            <Text style={styles.dopamineDesc}>Sensors indicate recent movement ({stepCount} steps). Great time for heavy tasks!</Text>
          </View>
        ) : (
          <View style={[styles.dopamineCard, { backgroundColor: '#1E293B', borderColor: '#334155' }]}>
             <View style={styles.dopamineHeader}>
              <BatteryLow size={24} color="#64748B" />
              <Text style={[styles.dopamineTitle, { color: '#94A3B8' }]}>Low Energy Detected</Text>
            </View>
            <Text style={[styles.dopamineDesc, { color: '#64748B' }]}>Take a small walk or try a 3-minute vagus nerve breathing reset to prime your mind.</Text>
          </View>
        )}

        {/* Missed Task / Guilt Free Rescheduling */}
        {missedTask && !missedTask.resetting && (
          <View style={styles.missedTaskCard}>
            <View style={styles.missedTaskInfo}>
              <Text style={styles.missedTaskTitle}>Missed: {missedTask.title}</Text>
              <Text style={styles.missedTaskDesc}>It completely okay! Let's do a quick reset before we move it to later.</Text>
            </View>
            <TouchableOpacity 
              style={styles.resetButton}
              onPress={() => setMissedTask({ ...missedTask, resetting: true })}
            >
              <Wind size={20} color="#FFFFFF" />
              <Text style={styles.resetButtonText}>3-Min Reset</Text>
            </TouchableOpacity>
          </View>
        )}
        {missedTask && missedTask.resetting && (
          <View style={[styles.missedTaskCard, { backgroundColor: '#064E3B', borderColor: '#059669' }]}>
            <Text style={[styles.missedTaskTitle, { color: '#34D399', textAlign: 'center' }]}>Breathing... Inhale...</Text>
            <Text style={[styles.missedTaskDesc, { color: '#A7F3D0', textAlign: 'center' }]}>Task rescheduled quietly.</Text>
          </View>
        )}

        {/* Action Items List */}
        <Text style={styles.sectionTitle}>Up Next</Text>

        {tasks.length === 0 && (
          <View style={[styles.taskCard, { alignItems: 'center', padding: 32 }]}>
             <Sparkles color="#64748B" size={32} style={{ marginBottom: 16 }} />
             <Text style={{ color: '#94A3B8', fontSize: 16, textAlign: 'center', lineHeight: 22 }}>
               No tasks up next! Try doing an AI Brain Dump to clear your head.
             </Text>
          </View>
        )}
        
        {tasks.map(task => (
          <View key={task.id} style={styles.taskCard}>
            <TouchableOpacity style={styles.taskHeader} onPress={() => toggleTask(task.id)}>
              <Text style={[styles.taskTitle, task.completed && styles.taskTitleCompleted]}>
                {task.title}
              </Text>
              {task.completed ? (
                 <CheckCircle2 color="#10B981" size={24} />
              ) : (
                 <Circle color="#94A3B8" size={24} />
              )}
            </TouchableOpacity>
            
            {/* Micro-breaking logic */}
            {task.isMicroBroken && !task.completed && (
              <View style={styles.microTasksContainer}>
                <View style={styles.microTaskLine} />
                {task.subtasks?.map((sub: any) => (
                  <TouchableOpacity 
                    key={sub.id} 
                    style={styles.microTaskRow}
                    onPress={() => toggleSubtask(task.id, sub.id)}
                  >
                    {sub.completed ? (
                      <CheckCircle2 color="#A855F7" size={20} />
                    ) : (
                      <Circle color="#64748B" size={20} />
                    )}
                    <Text style={[styles.microTaskTitle, sub.completed && styles.microTaskTitleCompleted]}>
                      {sub.title}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        ))}

      </ScrollView>

      {/* Phase 4 Feedback Loop Modal */}
      {feedbackTask && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Sparkles size={32} color="#FBBF24" style={{ alignSelf: 'center', marginBottom: 12 }} />
            <Text style={styles.modalTitle}>Great Job!</Text>
            <Text style={styles.modalBody}>You just completed "{feedbackTask}". Let's train your personalized AI. Did this feel like a good time to focus?</Text>
            <View style={styles.modalButtons}>
               <TouchableOpacity style={styles.feedbackBtn} onPress={() => setFeedbackTask(null)}>
                  <Text style={styles.feedbackBtnText}>Yes! (+10 pts)</Text>
               </TouchableOpacity>
               <TouchableOpacity style={[styles.feedbackBtn, {backgroundColor: '#334155'}]} onPress={() => setFeedbackTask(null)}>
                  <Text style={styles.feedbackBtnText}>Not really</Text>
               </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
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
    paddingBottom: 100, // accommodate bottom tab
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '800',
    color: '#F8FAFC',
    marginBottom: 4,
  },
  date: {
    fontSize: 16,
    color: '#94A3B8',
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#334155',
  },
  streakText: {
    color: '#F59E0B',
    fontWeight: '700',
    marginLeft: 6,
  },
  dopamineCard: {
    backgroundColor: 'rgba(168, 85, 247, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.3)',
    borderRadius: 24,
    padding: 20,
    marginBottom: 24,
  },
  dopamineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  dopamineTitle: {
    color: '#D8B4FE',
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 10,
  },
  dopamineDesc: {
    color: '#E9D5FF',
    lineHeight: 22,
  },
  missedTaskCard: {
    backgroundColor: '#1E1B4B',
    borderWidth: 1,
    borderColor: '#3730A3',
    borderRadius: 24,
    padding: 20,
    marginBottom: 32,
  },
  missedTaskInfo: {
    marginBottom: 16,
  },
  missedTaskTitle: {
    color: '#A5B4FC',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
  },
  missedTaskDesc: {
    color: '#818CF8',
    fontSize: 14,
    lineHeight: 20,
  },
  resetButton: {
    backgroundColor: '#4F46E5',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 16,
  },
  resetButtonText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 16,
    marginLeft: 8,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#F8FAFC',
    marginBottom: 16,
  },
  taskCard: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taskTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F1F5F9',
  },
  taskTitleCompleted: {
    textDecorationLine: 'line-through',
    color: '#64748B',
  },
  microTasksContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#334155',
    position: 'relative',
  },
  microTaskLine: {
    position: 'absolute',
    left: 10,
    top: 30,
    bottom: 20,
    width: 2,
    backgroundColor: '#334155',
  },
  microTaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingLeft: 2,
  },
  microTaskTitle: {
    color: '#CBD5E1',
    fontSize: 15,
    marginLeft: 12,
  },
  microTaskTitleCompleted: {
    textDecorationLine: 'line-through',
    color: '#64748B',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    zIndex: 1000
  },
  modalContent: {
    backgroundColor: '#1E293B',
    borderRadius: 24,
    padding: 24,
    width: '100%',
    borderWidth: 1,
    borderColor: '#334155'
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F8FAFC',
    textAlign: 'center',
    marginBottom: 8
  },
  modalBody: {
    fontSize: 16,
    color: '#94A3B8',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12
  },
  feedbackBtn: {
    flex: 1,
    backgroundColor: '#A855F7',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center'
  },
  feedbackBtnText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 16
  }
});
