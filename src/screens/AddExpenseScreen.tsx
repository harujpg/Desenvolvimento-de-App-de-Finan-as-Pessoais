import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { databaseService } from '../services/supabase';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { formatDateForInput, getCurrentMonth } from '../utils/formatters';
import { Category, NavigationProps } from '../types';

export const AddExpenseScreen: React.FC<NavigationProps> = ({ navigation }) => {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(formatDateForInput(new Date()));
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [receiptUri, setReceiptUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    if (!user) return;

    try {
      const data = await databaseService.getCategories(user.id);
      const expenseCategories = data.filter(cat => cat.type === 'expense');
      setCategories(expenseCategories);
    } catch (error: any) {
      Alert.alert('Erro', 'Erro ao carregar categorias');
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Erro', 'Permissão para acessar a galeria é necessária');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setReceiptUri(result.assets[0].uri);
    }
  };

  const handleSubmit = async () => {
    if (!amount || !description || !selectedCategory) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos obrigatórios');
      return;
    }

    if (!user) {
      Alert.alert('Erro', 'Usuário não encontrado');
      return;
    }

    try {
      setLoading(true);
      
      const expenseData = {
        amount: parseFloat(amount),
        description,
        date,
        type: 'expense' as const,
        category_id: selectedCategory.id,
        user_id: user.id,
        receipt_url: receiptUri || undefined,
      };

      await databaseService.createTransaction(expenseData);
      
      Alert.alert(
        'Sucesso',
        'Despesa cadastrada com sucesso!',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Erro ao cadastrar despesa');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <Card>
          <Input
            label="Valor *"
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            placeholder="0,00"
          />

          <Input
            label="Descrição *"
            value={description}
            onChangeText={setDescription}
            placeholder="Ex: Supermercado, Gasolina..."
          />

          <Input
            label="Data *"
            value={date}
            onChangeText={setDate}
            placeholder="YYYY-MM-DD"
          />

          <View style={styles.categoryContainer}>
            <Text style={styles.categoryLabel}>Categoria *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
              {categories.map((category, index) => (
                <TouchableOpacity
                  key={`category-${category.id}-${index}`}
                  style={[
                    styles.categoryButton,
                    selectedCategory?.id === category.id && styles.categoryButtonSelected,
                    { backgroundColor: category.color }
                  ]}
                  onPress={() => setSelectedCategory(category)}
                >
                  <Text style={[
                    styles.categoryButtonText,
                    selectedCategory?.id === category.id && styles.categoryButtonTextSelected
                  ]}>
                    {category.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            {categories.length === 0 && (
              <TouchableOpacity
                style={styles.addCategoryButton}
                onPress={() => navigation.navigate('AddCategory', { type: 'expense' })}
              >
                <Ionicons name="add" size={20} color="#007AFF" />
                <Text style={styles.addCategoryText}>Adicionar Categoria</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.receiptContainer}>
            <Text style={styles.receiptLabel}>Comprovante (opcional)</Text>
            <TouchableOpacity style={styles.receiptButton} onPress={pickImage}>
              <Ionicons name="camera-outline" size={24} color="#007AFF" />
              <Text style={styles.receiptButtonText}>
                {receiptUri ? 'Comprovante selecionado' : 'Anexar comprovante'}
              </Text>
            </TouchableOpacity>
            {receiptUri && (
              <TouchableOpacity
                style={styles.removeReceiptButton}
                onPress={() => setReceiptUri(null)}
              >
                <Text style={styles.removeReceiptText}>Remover</Text>
              </TouchableOpacity>
            )}
          </View>
        </Card>

        <Button
          title="Cadastrar Despesa"
          onPress={handleSubmit}
          loading={loading}
          style={styles.submitButton}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  categoryContainer: {
    marginBottom: 16,
  },
  categoryLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  categoryScroll: {
    marginBottom: 8,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    minWidth: 80,
    alignItems: 'center',
  },
  categoryButtonSelected: {
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  categoryButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  categoryButtonTextSelected: {
    color: '#FFFFFF',
  },
  addCategoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  addCategoryText: {
    marginLeft: 4,
    color: '#007AFF',
    fontWeight: '600',
  },
  receiptContainer: {
    marginBottom: 16,
  },
  receiptLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  receiptButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#007AFF',
    borderRadius: 8,
    borderStyle: 'dashed',
  },
  receiptButtonText: {
    marginLeft: 8,
    color: '#007AFF',
    fontWeight: '600',
  },
  removeReceiptButton: {
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  removeReceiptText: {
    color: '#FF3B30',
    fontWeight: '600',
  },
  submitButton: {
    marginTop: 16,
  },
});
