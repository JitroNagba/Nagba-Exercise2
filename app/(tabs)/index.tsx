import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { questions as defaultQuestions } from './questions';

export default function QuizScreen() {
  const [screen, setScreen] = useState<'home' | 'quiz' | 'results'>('home');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [questions, setQuestions] = useState(defaultQuestions);
  const [timeLeft, setTimeLeft] = useState(60);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    loadInitialData();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (screen === 'quiz' && timeLeft === 0) {
      Alert.alert("Time's Up!", "Your quiz has been automatically submitted.");
      calculateScore();
    }
  }, [timeLeft, screen]);

  const loadInitialData = async () => {
    try {
      const savedScore = await AsyncStorage.getItem('quiz_high_score');
      const customQs = await AsyncStorage.getItem('custom_questions');
      if (savedScore) setHighScore(parseInt(savedScore));
      if (customQs) {
        const parsed = JSON.parse(customQs);
        if (parsed.length > 0) setQuestions(parsed);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const startQuiz = async () => {
    const savedTimer = await AsyncStorage.getItem('quiz_timer');
    const initialTime = savedTimer ? parseInt(savedTimer) : 60;
    
    setTimeLeft(initialTime);
    setScreen('quiz');
    setCurrentIdx(0);
    setUserAnswers({});
    
    if (timerRef.current) clearInterval(timerRef.current);

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
  };

  const handleSelect = (choiceKey: string) => {
    const currentQuestionId = questions[currentIdx].id;
    setUserAnswers({ ...userAnswers, [currentQuestionId]: choiceKey });
  };

  const calculateScore = async () => {
    if (timerRef.current) clearInterval(timerRef.current);

    let finalScore = 0;
    questions.forEach((q) => {
      if (userAnswers[q.id] === q.answer) {
        finalScore++;
      }
    });

    setScore(finalScore);
    if (finalScore > highScore) {
      setHighScore(finalScore);
      await AsyncStorage.setItem('quiz_high_score', finalScore.toString());
    }
    setScreen('results');
  };

  if (screen === 'home') {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Welcome to Quiz App</Text>
        <Text style={styles.highScore}>Highest Score: {highScore}</Text>
        <TouchableOpacity style={styles.button} onPress={startQuiz}>
          <Text style={styles.buttonText}>Start Quiz</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (screen === 'results') {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Quiz Completed!</Text>
        <Text style={styles.scoreText}>Your Score: {score} / {questions.length}</Text>
        <Text style={styles.highScore}>Highest Score: {highScore}</Text>
        <TouchableOpacity style={styles.button} onPress={() => setScreen('home')}>
          <Text style={styles.buttonText}>Back to Home</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const currentQ = questions[currentIdx];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.timerText}>Time Left: {timeLeft}s</Text>
        <Text style={styles.progressText}>Question {currentIdx + 1} of {questions.length}</Text>
      </View>

      <ScrollView style={styles.quizContent}>
        <Text style={styles.questionText}>{currentQ.question}</Text>
        {currentQ.choices ? (
          Object.entries(currentQ.choices).map(([key, value]) => (
            <TouchableOpacity
              key={key}
              style={[
                styles.choiceButton,
                userAnswers[currentQ.id] === key && styles.selectedChoice
              ]}
              onPress={() => handleSelect(key)}
            >
              <Text style={styles.choiceText}>{key}: {value as string}</Text>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.manualEntryContainer}>
             <Text style={styles.infoText}>Select your answer:</Text>
             {['A', 'B', 'C', 'D'].map((opt) => (
                <TouchableOpacity
                  key={opt}
                  style={[
                    styles.choiceButton,
                    userAnswers[currentQ.id] === opt && styles.selectedChoice
                  ]}
                  onPress={() => handleSelect(opt)}
                >
                  <Text style={styles.choiceText}>Option {opt}</Text>
                </TouchableOpacity>
             ))}
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.navButton, currentIdx === 0 && { opacity: 0.5 }]} 
          onPress={() => setCurrentIdx(currentIdx - 1)}
          disabled={currentIdx === 0}
        >
          <Text style={styles.buttonText}>Previous</Text>
        </TouchableOpacity>

        {currentIdx === questions.length - 1 ? (
          <TouchableOpacity style={[styles.navButton, { backgroundColor: '#28A745' }]} onPress={calculateScore}>
            <Text style={styles.buttonText}>Submit</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.navButton} onPress={() => setCurrentIdx(currentIdx + 1)}>
            <Text style={styles.buttonText}>Next</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  header: { padding: 20, borderBottomWidth: 1, borderColor: '#eee', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 10 },
  timerText: { fontSize: 22, color: '#FF3B30', fontWeight: 'bold' },
  progressText: { fontSize: 14, color: '#666' },
  quizContent: { padding: 20 },
  questionText: { fontSize: 18, marginBottom: 20, fontWeight: '600' },
  choiceButton: { padding: 15, borderWidth: 1, borderColor: '#ddd', borderRadius: 10, marginBottom: 10 },
  selectedChoice: { backgroundColor: '#D1E7FF', borderColor: '#007AFF' },
  choiceText: { fontSize: 16 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, borderTopWidth: 1, borderColor: '#eee' },
  button: { backgroundColor: '#007AFF', padding: 15, borderRadius: 10, marginTop: 20, width: '80%', alignItems: 'center' },
  navButton: { backgroundColor: '#007AFF', padding: 12, borderRadius: 8, width: '45%', alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  scoreText: { fontSize: 22, color: '#28A745', fontWeight: 'bold' },
  highScore: { fontSize: 16, color: '#666', marginTop: 5 },
  infoText: { color: '#888', fontStyle: 'italic', marginBottom: 15 },
  manualEntryContainer: { marginTop: 10 }
});