import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import { Alert, FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function SettingsScreen() {
  const [timer, setTimer] = useState('60');
  const [questionsList, setQuestionsList] = useState<any[]>([]);
  const [newQuestion, setNewQuestion] = useState('');
  const [newAnswer, setNewAnswer] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const savedTimer = await AsyncStorage.getItem('quiz_timer');
    const savedQuestions = await AsyncStorage.getItem('custom_questions');
    if (savedTimer) setTimer(savedTimer);
    if (savedQuestions) setQuestionsList(JSON.parse(savedQuestions));
  };

  const saveTimer = async (val: string) => {
    setTimer(val);
    await AsyncStorage.setItem('quiz_timer', val);
  };

  const addQuestion = async () => {
    if (!newQuestion || !newAnswer) {
      Alert.alert("Error", "Punan ang tanong at tamang sagot.");
      return;
    }
    const updatedList = [...questionsList, { id: Date.now().toString(), question: newQuestion, answer: newAnswer.toUpperCase() }];
    setQuestionsList(updatedList);
    await AsyncStorage.setItem('custom_questions', JSON.stringify(updatedList));
    setNewQuestion('');
    setNewAnswer('');
  };

  const deleteQuestion = async (id: string) => {
    const updatedList = questionsList.filter(q => q.id !== id);
    setQuestionsList(updatedList);
    await AsyncStorage.setItem('custom_questions', JSON.stringify(updatedList));
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <Text style={styles.header}>Quiz Settings</Text>
      
      <View style={styles.section}>
        <Text style={styles.label}>Quiz Timer (seconds):</Text>
        <TextInput 
          style={styles.input} 
          value={timer} 
          onChangeText={saveTimer} 
          keyboardType="numeric" 
          placeholder="e.g. 60"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Add New Question:</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Enter question" 
          value={newQuestion} 
          onChangeText={setNewQuestion} 
        />
        <TextInput 
          style={styles.input} 
          placeholder="Correct Answer (e.g. A, B, C, or D)" 
          value={newAnswer} 
          onChangeText={setNewAnswer} 
          maxLength={1}
        />
        <TouchableOpacity style={styles.addButton} onPress={addQuestion}>
          <Text style={styles.buttonText}>Add to List</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>Current Quiz Items:</Text>
      <FlatList
        data={questionsList}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.listItem}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemText}>{item.question}</Text>
              <Text style={styles.itemSubText}>Answer: {item.answer}</Text>
            </View>
            <TouchableOpacity onPress={() => deleteQuestion(item.id)}>
              <Ionicons name="trash" size={24} color="red" />
            </TouchableOpacity>
          </View>
        )}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  section: { marginBottom: 25 },
  label: { fontSize: 16, fontWeight: 'bold', marginBottom: 8, color: '#333' },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 12, borderRadius: 8, marginBottom: 10, backgroundColor: '#f9f9f9' },
  addButton: { backgroundColor: '#28A745', padding: 15, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold' },
  listItem: { flexDirection: 'row', alignItems: 'center', padding: 15, borderBottomWidth: 1, borderBottomColor: '#eee' },
  itemText: { fontSize: 14, fontWeight: '500' },
  itemSubText: { fontSize: 12, color: '#666' }
});