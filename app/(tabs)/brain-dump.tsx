import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Sparkles, Brain, Wand2, ArrowRight } from 'lucide-react-native';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Move the API Key to a .env file to prevent checking it into source control and 
// exposing it directly in the frontend bundles.
const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY || '';
const genAI = new GoogleGenerativeAI(API_KEY);

export default function BrainDumpScreen() {
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const handleOrganize = async () => {
    if (!inputText.trim()) return;
    
    setLoading(true);
    setResult(null);
    try {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const prompt = `You are an AI acting as an "External Frontal Lobe" for someone with ADHD. I am going to do a brain dump of things on my mind. Please organize this into a structured, prioritized plan.
      Use micro-breaking for larger tasks to lower the activation barrier.
      Do not be overly formal. Use a warm, encouraging tone. Return the result in a clean markdown list format or simple bullet points.
      
      Brain Dump:
      ${inputText}`;

      const chat = await model.generateContent(prompt);
      const text = chat.response.text();
      setResult(text);
    } catch (error) {
      console.error('Error generating AI plan:', error);
      setResult('Oops, I got distracted! The AI had trouble processing that. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        <View style={styles.header}>
          <Brain size={32} color="#A855F7" />
          <Text style={styles.title}>AI Brain-Dump</Text>
        </View>
        <Text style={styles.subtitle}>
          Get those thoughts out of your head. Write down everything that is bothering you, and I will organize it for you into an actionable plan.
        </Text>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            multiline
            placeholder="I need to call my mom, do the dishes, reply to an email about the project, and I'm stressed about the bills..."
            placeholderTextColor="#64748B"
            value={inputText}
            onChangeText={setInputText}
          />
        </View>

        <TouchableOpacity 
          style={styles.actionButton}
          onPress={handleOrganize}
          disabled={loading || !inputText.trim()}
        >
          {loading ? (
             <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Wand2 size={24} color="#FFFFFF" />
              <Text style={styles.actionText}>Organize My Brain</Text>
            </>
          )}
        </TouchableOpacity>

        {result && (
          <View style={styles.resultContainer}>
            <View style={styles.resultHeader}>
              <Sparkles size={20} color="#FBBF24" />
              <Text style={styles.resultTitle}>Your Action Plan</Text>
            </View>
            <Text style={styles.resultText}>{result}</Text>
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
    marginBottom: 24,
  },
  inputContainer: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#334155',
    minHeight: 200,
    marginBottom: 24,
  },
  textInput: {
    flex: 1,
    padding: 20,
    color: '#F1F5F9',
    fontSize: 16,
    textAlignVertical: 'top',
  },
  actionButton: {
    backgroundColor: '#9333EA',
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#9333EA',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    marginBottom: 32,
  },
  actionText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 12,
  },
  resultContainer: {
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.2)',
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  resultTitle: {
    color: '#38BDF8',
    fontSize: 20,
    fontWeight: '700',
    marginLeft: 10,
  },
  resultText: {
    color: '#E0F2FE',
    fontSize: 16,
    lineHeight: 26,
  }
});
