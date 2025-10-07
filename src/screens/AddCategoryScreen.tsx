import React, { useState } from 'react';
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
import { generateRandomColor } from '../utils/formatters';
import { NavigationProps } from '../types';

const PREDEFINED_COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
  '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
  '#F8C471', '#82E0AA', '#F1948A', '#85C1E9', '#D7BDE2'
];

export const AddCategoryScreen: React.FC<NavigationProps> = ({ navigation, route }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [selectedColor, setSelectedColor] = useState(generateRandomColor());
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  // Verificar se o tipo foi passado via parâmetros
  React.useEffect(() => {
    if (route.params?.type) {
      setType(route.params.type);
    }
  }, [route.params]);

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert('Erro', 'Por favor, informe o nome da categoria');
      return;
    }

    if (!user) {
      Alert.alert('Erro', 'Usuário não encontrado');
      return;
    }

    try {
      setLoading(true);
      
      const categoryData = {
        name: name.trim(),
        type,
        color: selectedColor,
        user_id: user.id,
      };

      await databaseService.createCategory(categoryData);
      
      Alert.alert(
        'Sucesso',
        'Categoria criada com sucesso!',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Erro ao criar categoria');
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
            label="Nome da Categoria *"
            value={name}
            onChangeText={setName}
            placeholder="Ex: Alimentação, Salário, Lazer..."
            autoCapitalize="words"
          />

          <View style={styles.typeContainer}>
            <Text style={styles.typeLabel}>Tipo *</Text>
            <View style={styles.typeButtons}>
              <TouchableOpacity
                style={[
                  styles.typeButton,
                  type === 'income' && styles.typeButtonSelected,
                  { backgroundColor: type === 'income' ? '#34C759' : '#F0F0F0' }
                ]}
                onPress={() => setType('income')}
              >
                <Ionicons 
                  name="trending-up" 
                  size={20} 
                  color={type === 'income' ? '#FFFFFF' : '#666'} 
                />
                <Text style={[
                  styles.typeButtonText,
                  { color: type === 'income' ? '#FFFFFF' : '#666' }
                ]}>
                  Receita
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.typeButton,
                  type === 'expense' && styles.typeButtonSelected,
                  { backgroundColor: type === 'expense' ? '#FF3B30' : '#F0F0F0' }
                ]}
                onPress={() => setType('expense')}
              >
                <Ionicons 
                  name="trending-down" 
                  size={20} 
                  color={type === 'expense' ? '#FFFFFF' : '#666'} 
                />
                <Text style={[
                  styles.typeButtonText,
                  { color: type === 'expense' ? '#FFFFFF' : '#666' }
                ]}>
                  Despesa
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.colorContainer}>
            <Text style={styles.colorLabel}>Cor *</Text>
            <View style={styles.colorGrid}>
              {PREDEFINED_COLORS.map((color, index) => (
                <TouchableOpacity
                  key={`color-${color}-${index}`}
                  style={[
                    styles.colorButton,
                    { backgroundColor: color },
                    selectedColor === color && styles.colorButtonSelected
                  ]}
                  onPress={() => setSelectedColor(color)}
                >
                  {selectedColor === color && (
                    <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                  )}
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={styles.randomColorButton}
              onPress={() => setSelectedColor(generateRandomColor())}
            >
              <Ionicons name="shuffle" size={16} color="#007AFF" />
              <Text style={styles.randomColorText}>Cor aleatória</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.previewContainer}>
            <Text style={styles.previewLabel}>Preview:</Text>
            <View style={styles.previewCategory}>
              <View style={[styles.previewColor, { backgroundColor: selectedColor }]} />
              <Text style={styles.previewName}>{name || 'Nome da categoria'}</Text>
              <Text style={styles.previewType}>
                {type === 'income' ? 'Receita' : 'Despesa'}
              </Text>
            </View>
          </View>
        </Card>

        <Button
          title="Criar Categoria"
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
  typeContainer: {
    marginBottom: 16,
  },
  typeLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  typeButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 8,
  },
  typeButtonSelected: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  typeButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  colorContainer: {
    marginBottom: 16,
  },
  colorLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  colorButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorButtonSelected: {
    borderColor: '#007AFF',
    borderWidth: 3,
  },
  randomColorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: 8,
  },
  randomColorText: {
    marginLeft: 4,
    color: '#007AFF',
    fontWeight: '600',
  },
  previewContainer: {
    marginBottom: 16,
  },
  previewLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  previewCategory: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F8F8F8',
    borderRadius: 8,
  },
  previewColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 12,
  },
  previewName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  previewType: {
    fontSize: 14,
    color: '#666',
  },
  submitButton: {
    marginTop: 16,
  },
});
