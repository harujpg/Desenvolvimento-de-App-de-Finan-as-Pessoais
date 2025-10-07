import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
// import { VictoryChart, VictoryBar, VictoryAxis, VictoryTheme } from 'victory-native';
import { useAuth } from '../contexts/AuthContext';
import { databaseService } from '../services/supabase';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { formatCurrency, formatDate } from '../utils/formatters';
import { DashboardData, NavigationProps } from '../types';

export const DashboardScreen: React.FC<NavigationProps> = ({ navigation }) => {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { user, signOut } = useAuth();

  const loadDashboardData = async () => {
    if (!user) return;

    try {
      const data = await databaseService.getDashboardData(user.id);
      setDashboardData(data);
    } catch (error: any) {
      Alert.alert('Erro', 'Erro ao carregar dados do dashboard');
      console.error('Erro ao carregar dashboard:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  const handleLogout = async () => {
    Alert.alert(
      'Sair',
      'Tem certeza que deseja sair da sua conta?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Sair', onPress: signOut, style: 'destructive' },
      ]
    );
  };

  const prepareChartData = () => {
    if (!dashboardData?.transactions) return [];

    const monthlyData = dashboardData.transactions.reduce((acc, transaction) => {
      const month = transaction.date.substring(0, 7); // YYYY-MM
      if (!acc[month]) {
        acc[month] = { income: 0, expense: 0 };
      }
      if (transaction.type === 'income') {
        acc[month].income += transaction.amount;
      } else {
        acc[month].expense += transaction.amount;
      }
      return acc;
    }, {} as Record<string, { income: number; expense: number }>);

    return Object.entries(monthlyData).map(([month, data], index) => ({
      month: month.substring(5), // MM
      income: data.income,
      expense: data.expense,
      key: `month-${month}-${index}`, // Adicionar chave única
    }));
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Carregando...</Text>
      </View>
    );
  }

  const chartData = prepareChartData();

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Olá, {user?.user_metadata?.name || 'Usuário'}!</Text>
          <Text style={styles.date}>{formatDate(new Date())}</Text>
        </View>
        <Button
          title="Sair"
          onPress={handleLogout}
          variant="secondary"
          size="small"
        />
      </View>

      {/* Saldo Atual */}
      <Card style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Saldo Atual</Text>
        <Text style={[
          styles.balanceValue,
          { color: (dashboardData?.currentBalance || 0) >= 0 ? '#34C759' : '#FF3B30' }
        ]}>
          {formatCurrency(dashboardData?.currentBalance || 0)}
        </Text>
      </Card>

      {/* Resumo do Mês */}
      <View style={styles.summaryContainer}>
        <Card style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Receitas do Mês</Text>
          <Text style={styles.summaryValueIncome}>
            {formatCurrency(dashboardData?.monthlyIncome || 0)}
          </Text>
        </Card>

        <Card style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Despesas do Mês</Text>
          <Text style={styles.summaryValueExpense}>
            {formatCurrency(dashboardData?.monthlyExpense || 0)}
          </Text>
        </Card>
      </View>

      {/* Gráfico - Temporariamente desabilitado */}
      {chartData.length > 0 && (
        <Card>
          <Text style={styles.chartTitle}>Receitas vs Despesas</Text>
          <View style={styles.chartPlaceholder}>
            <Text style={styles.chartPlaceholderText}>
              Gráfico será implementado em breve
            </Text>
            <Text style={styles.chartPlaceholderSubtext}>
              Dados disponíveis: {chartData.length} meses
            </Text>
          </View>
        </Card>
      )}

      {/* Destaques */}
      <View style={styles.highlightsContainer}>
        {dashboardData?.biggestExpense && (
          <Card style={styles.highlightCard}>
            <Text style={styles.highlightTitle}>Maior Despesa</Text>
            <Text style={styles.highlightValue}>
              {formatCurrency(dashboardData.biggestExpense.amount)}
            </Text>
            <Text style={styles.highlightDescription}>
              {dashboardData.biggestExpense.description}
            </Text>
          </Card>
        )}

        {dashboardData?.mostUsedCategory && (
          <Card style={styles.highlightCard}>
            <Text style={styles.highlightTitle}>Categoria Mais Usada</Text>
            <Text style={styles.highlightValue}>
              {dashboardData.mostUsedCategory.name}
            </Text>
            <Text style={styles.highlightDescription}>
              Categoria mais utilizada este mês
            </Text>
          </Card>
        )}
      </View>

      {/* Botões de Ação */}
      <View style={styles.actionButtons}>
        <Button
          title="Nova Receita"
          onPress={() => navigation.navigate('AddIncome')}
          style={styles.actionButton}
        />
        <Button
          title="Nova Despesa"
          onPress={() => navigation.navigate('AddExpense')}
          variant="secondary"
          style={styles.actionButton}
        />
      </View>

      <View style={styles.bottomButtons}>
        <Button
          title="Ver Transações"
          onPress={() => navigation.navigate('Transactions')}
          style={styles.bottomButton}
        />
        <Button
          title="Categorias"
          onPress={() => navigation.navigate('Categories')}
          variant="secondary"
          style={styles.bottomButton}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  greeting: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  date: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  balanceCard: {
    margin: 16,
    alignItems: 'center',
    backgroundColor: '#007AFF',
  },
  balanceLabel: {
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 8,
  },
  balanceValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  summaryContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
  },
  summaryCard: {
    flex: 1,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  summaryValueIncome: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#34C759',
  },
  summaryValueExpense: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF3B30',
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 16,
  },
  chartPlaceholder: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F8F8',
    borderRadius: 8,
  },
  chartPlaceholderText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  chartPlaceholderSubtext: {
    fontSize: 14,
    color: '#999',
  },
  highlightsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
  },
  highlightCard: {
    flex: 1,
    alignItems: 'center',
  },
  highlightTitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  highlightValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  highlightDescription: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginTop: 16,
  },
  actionButton: {
    flex: 1,
  },
  bottomButtons: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginTop: 8,
    marginBottom: 20,
  },
  bottomButton: {
    flex: 1,
  },
});
