export interface User {
  id: string;
  email: string;
  name: string;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  type: 'income' | 'expense';
  color: string;
  user_id: string;
  created_at: string;
}

export interface Transaction {
  id: string;
  amount: number;
  description: string;
  date: string;
  type: 'income' | 'expense';
  category_id: string;
  user_id: string;
  receipt_url?: string;
  created_at: string;
  updated_at: string;
  category?: Category;
}

export interface DashboardData {
  currentBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  transactions: Transaction[];
  categories: Category[];
  biggestExpense?: Transaction;
  mostUsedCategory?: Category;
}

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  signOut: () => Promise<void>;
}

export interface NavigationProps {
  navigation: any;
  route: any;
}
