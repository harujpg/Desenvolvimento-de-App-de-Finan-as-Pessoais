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
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { databaseService } from '../services/supabase';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { formatDateForInput } from '../utils/formatters';
import { Category, NavigationProps } from '../types';

export const AddIncomeScreen: React.FC<NavigationProps> = ({ navigation }) => {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(formatDateForInput(new Date()));
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    if (!user) return;

    try {
      const data = await databaseService.getCategories(user.id);
      const incomeCategories = data.filter(cat => cat.type === 'income');
      setCategories(incomeCategories);
    } catch (error: any) {
      Alert.alert('Erro', 'Erro ao carregar categorias');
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
      
      const incomeData = {
        amount: parseFloat(amount),
        description,
        date,
        type: 'income' as const,
        category_id: selectedCategory.id,
        user_id: user.id,
      };

      await databaseService.createTransaction(incomeData);
      
      Alert.alert(
        'Sucesso',
        'Receita cadastrada com sucesso!',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Erro ao cadastrar receita');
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
            placeholder="Ex: Salário, Freelance, Vendas..."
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
                onPress={() => navigation.navigate('AddCategory', { type: 'income' })}
              >
                <Ionicons name="add" size={20} color="#007AFF" />
                <Text style={styles.addCategoryText}>Adicionar Categoria</Text>
              </TouchableOpacity>
            )}
          </View>
        </Card>

        <Button
          title="Cadastrar Receita"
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
  submitButton: {
    marginTop: 16,
  },
});
