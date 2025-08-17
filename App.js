import React, { useState } from 'react';
import { View, Text, TextInput, Button, ScrollView, StyleSheet, Alert } from 'react-native';
import axios from 'axios';
import { Picker } from '@react-native-picker/picker';

export default function App() {
  const [form, setForm] = useState({
    age: '',
    gender: 0,
    bmi: '',
    hypertension: 0,
    heart_disease: 0,
    smoking_history: 0,
    HbA1c_level: '',
    blood_glucose_level: '',
  });

  const [result, setResult] = useState(null);

  const handleChange = (name, value) => {
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async () => {
    try {
      // Cinsiyet one-hot encoding
      const genderEncoded = {
        gender_Male: form.gender === 0 ? 1 : 0,
        gender_Female: form.gender === 1 ? 1 : 0,
        gender_Other: form.gender === 2 ? 1 : 0,
      };

      // Sigara geçmişi one-hot encoding
      const smokingEncoded = {
        smoking_history_never: form.smoking_history === 0 ? 1 : 0,
        smoking_history_no_info: form.smoking_history === 1 ? 1 : 0,
        smoking_history_former: form.smoking_history === 2 ? 1 : 0,
        smoking_history_current: form.smoking_history === 3 ? 1 : 0,
        smoking_history_ever: form.smoking_history === 4 ? 1 : 0,
        smoking_history_not_current: form.smoking_history === 5 ? 1 : 0,
      };

      // Ana veriler + encoded alanları birleştir
      const payload = {
        age: parseFloat(form.age),
        hypertension: parseInt(form.hypertension),
        heart_disease: parseInt(form.heart_disease),
        bmi: parseFloat(form.bmi),
        HbA1c_level: parseFloat(form.HbA1c_level),
        blood_glucose_level: parseFloat(form.blood_glucose_level),
        ...genderEncoded,
        ...smokingEncoded,
      };

      console.log('Gönderilen veri:', JSON.stringify(payload, null, 2));

      const response = await axios.post('http://10.60.80.126:5001/predict', payload);
      setResult(response.data);
    } catch (error) {
      Alert.alert('Hata', 'API isteği başarısız oldu.');
      console.log(error);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Diyabet Tahmin Uygulaması</Text>

      <Text style={styles.label}>Cinsiyet</Text>
      <Picker selectedValue={form.gender} onValueChange={(value) => handleChange('gender', value)}>
        <Picker.Item label="Erkek" value={0} />
        <Picker.Item label="Kadın" value={1} />
        <Picker.Item label="Diğer" value={2} />
      </Picker>

      <Text style={styles.label}>Sigara Geçmişi</Text>
      <Picker
        selectedValue={form.smoking_history}
        onValueChange={(value) => handleChange('smoking_history', value)}
      >
        <Picker.Item label="Hiç İçmedi" value={0} />
        <Picker.Item label="Bilgi Yok" value={1} />
        <Picker.Item label="Daha Önce İçmiş" value={2} />
        <Picker.Item label="Şu Anda İçiyor" value={3} />
        <Picker.Item label="İçmiş" value={4} />
        <Picker.Item label="Şu Anda İçmiyor" value={5} />
      </Picker>

      <Text style={styles.label}>Hipertansiyon</Text>
      <Picker
        selectedValue={form.hypertension}
        onValueChange={(value) => handleChange('hypertension', value)}
      >
        <Picker.Item label="Hayır" value={0} />
        <Picker.Item label="Evet" value={1} />
      </Picker>

      <Text style={styles.label}>Kalp Hastalığı</Text>
      <Picker
        selectedValue={form.heart_disease}
        onValueChange={(value) => handleChange('heart_disease', value)}
      >
        <Picker.Item label="Hayır" value={0} />
        <Picker.Item label="Evet" value={1} />
      </Picker>

      {/* Diğer alanlar */}
      <TextInput
        placeholder="Yaş"
        style={styles.input}
        keyboardType="numeric"
        onChangeText={(text) => handleChange('age', text)}
        value={form.age}
      />
      <TextInput
        placeholder="Vücut Kitle İndeksi (BMI)"
        style={styles.input}
        keyboardType="numeric"
        onChangeText={(text) => handleChange('bmi', text)}
        value={form.bmi}
      />
      <TextInput
        placeholder="HbA1c Seviyesi"
        style={styles.input}
        keyboardType="numeric"
        onChangeText={(text) => handleChange('HbA1c_level', text)}
        value={form.HbA1c_level}
      />
      <TextInput
        placeholder="Kan Şekeri Seviyesi"
        style={styles.input}
        keyboardType="numeric"
        onChangeText={(text) => handleChange('blood_glucose_level', text)}
        value={form.blood_glucose_level}
      />

      <Button title="Tahmin Et" onPress={handleSubmit} />

      {result && (
        <View style={styles.result}>
          <Text>Tahmin: {result.prediction === 1 ? '✅ Diyabetli' : '❎ Diyabetli Değil'}</Text>
          <Text>Olasılık: %{(result.probability * 100).toFixed(2)}</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
    textAlign: 'center',
  },
  label: {
    marginTop: 10,
    fontWeight: 'bold',
  },
  input: {
    borderWidth: 1,
    marginBottom: 10,
    padding: 10,
    borderRadius: 5,
  },
  result: {
    marginTop: 20,
    padding: 10,
    backgroundColor: '#f0f0f0',
  },
});
