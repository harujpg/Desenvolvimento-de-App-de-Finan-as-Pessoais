# App de Finanças Pessoais

**Nome:** Pedro Chaves  
**Unidade Curricular:** CADM  
**Data:** 07/10/2025

## 📱 Descrição do Aplicativo

Este é um aplicativo mobile de controle de finanças pessoais desenvolvido com React Native e Expo. O aplicativo permite aos usuários registrar receitas e despesas, anexar comprovantes, visualizar um dashboard com resumo financeiro e realizar login seguro.

### 🎯 Funcionalidades Principais

- **Sistema de Autenticação**: Login e cadastro de usuários utilizando Supabase
- **Dashboard**: Tela principal com resumo financeiro, saldo atual e gráficos
- **Gestão de Despesas**: Cadastro de despesas com categorias e upload de comprovantes
- **Gestão de Receitas**: Cadastro de receitas com categorias personalizadas
- **Categorias**: Sistema completo de gerenciamento de categorias personalizadas
- **Listagem de Transações**: Visualização de todas as receitas e despesas com filtros
- **Design Responsivo**: Interface adaptada para diferentes tamanhos de tela

## 🛠️ Tecnologias Utilizadas

- **Expo** - Framework para desenvolvimento mobile
- **React Native** - Framework para aplicações mobile
- **Supabase** - Backend como serviço (autenticação e banco de dados)
- **Victory Native** - Biblioteca para gráficos
- **React Navigation** - Navegação entre telas
- **TypeScript** - Tipagem estática
- **Expo Image Picker** - Upload de imagens/comprovantes

## 📋 Estrutura do Projeto

```
src/
├── components/          # Componentes reutilizáveis
│   ├── Button.tsx
│   ├── Input.tsx
│   └── Card.tsx
├── screens/            # Telas do aplicativo
│   ├── LoginScreen.tsx
│   ├── RegisterScreen.tsx
│   ├── DashboardScreen.tsx
│   ├── TransactionsScreen.tsx
│   ├── AddExpenseScreen.tsx
│   ├── AddIncomeScreen.tsx
│   ├── CategoriesScreen.tsx
│   └── AddCategoryScreen.tsx
├── services/           # Serviços e integrações
│   └── supabase.ts
├── contexts/           # Contextos React
│   └── AuthContext.tsx
├── navigation/         # Configuração de navegação
│   └── AppNavigator.tsx
├── types/              # Definições de tipos TypeScript
│   └── index.ts
├── utils/              # Funções utilitárias
│   └── formatters.ts
└── config/             # Configurações
    └── supabase.ts
```

## 🚀 Instalação e Execução

### Pré-requisitos

- Node.js (versão 16 ou superior)
- npm ou yarn
- Expo CLI
- Dispositivo móvel com Expo Go ou emulador

### Passos para Instalação

1. **Clone o repositório**
   ```bash
   git clone <url-do-repositorio>
   cd app-de-finacas-pessoais
   ```

2. **Instale as dependências**
   ```bash
   npm install
   ```

3. **Configure o Supabase**
   - Acesse [supabase.com](https://supabase.com)
   - Crie um novo projeto
   - Execute os scripts SQL fornecidos em `src/config/supabase.example.ts`
   - Copie as credenciais para `src/config/supabase.ts`

4. **Execute o aplicativo**
   ```bash
   npm start
   ```

5. **Teste no dispositivo**
   - Instale o Expo Go no seu celular
   - Escaneie o QR code que aparece no terminal
   - Ou use um emulador Android/iOS

## 📊 Estrutura do Banco de Dados

### Tabelas

**categories**
- `id` (UUID, Primary Key)
- `name` (TEXT)
- `type` (TEXT: 'income' ou 'expense')
- `color` (TEXT)
- `user_id` (UUID, Foreign Key)
- `created_at` (TIMESTAMP)

**transactions**
- `id` (UUID, Primary Key)
- `amount` (DECIMAL)
- `description` (TEXT)
- `date` (DATE)
- `type` (TEXT: 'income' ou 'expense')
- `category_id` (UUID, Foreign Key)
- `user_id` (UUID, Foreign Key)
- `receipt_url` (TEXT, opcional)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

## 🎨 Screenshots das Principais Telas

### Tela de Login
- Interface limpa e intuitiva
- Campos de email e senha
- Botão para criar nova conta

![Tela de Login](./screenshots/login.png)

### Dashboard
- Saldo atual em destaque
- Resumo do mês (receitas vs despesas)
- Gráfico de evolução mensal
- Destaques (maior despesa, categoria mais usada)
- Botões de ação rápida

![Dashboard](./screenshots/dashboard.png)

### Cadastro de Despesas
- Formulário completo com validação
- Seleção de categoria com cores
- Upload de comprovante (opcional)
- Interface responsiva

![Cadastro de Despesas](./screenshots/dispesa.png)

### Cadastro de Receitas
- Formulário similar ao de despesas
- Categorias específicas para receitas
- Validação de campos obrigatórios

![Cadastro de Receitas](./screenshots/receita.png)

### Gerenciamento de Categorias
- Listagem de categorias existentes
- Criação de novas categorias
- Seleção de cores personalizadas
- Separação por tipo (receita/despesa)

![Gerenciamento de Categoria](./screenshots/categorias.png)

### Lista de Transações
- Visualização cronológica
- Informações detalhadas de cada transação
- Opção de exclusão
- Indicador de comprovantes anexados

![Lista de Transações](./screenshots/transacoes.png)

## 🔧 Funcionalidades Técnicas

### Autenticação
- Login seguro com Supabase Auth
- Cadastro de novos usuários
- Persistência de sessão
- Logout com confirmação

### Dashboard Inteligente
- Cálculo automático do saldo
- Gráficos interativos com Victory Native
- Destaques dinâmicos baseados nos dados
- Atualização em tempo real

### Gestão de Dados
- CRUD completo para transações e categorias
- Validação de dados no frontend e backend
- Políticas de segurança (RLS) no Supabase
- Relacionamentos entre tabelas

### Upload de Arquivos
- Integração com Expo Image Picker
- Suporte a comprovantes de despesas
- Armazenamento seguro no Supabase Storage

## 🎯 Boas Práticas Implementadas

### Estrutura de Código
- **Modularização**: Código organizado em módulos por funcionalidade
- **Componentização**: Componentes reutilizáveis e bem estruturados
- **TypeScript**: Tipagem estática para maior segurança
- **Context API**: Gerenciamento de estado global

### UX/UI
- **Design Responsivo**: Adaptação para diferentes tamanhos de tela
- **Feedback Visual**: Loading states e mensagens de erro
- **Navegação Intuitiva**: Tab navigation e stack navigation
- **Acessibilidade**: Componentes com boa usabilidade

### Segurança
- **Autenticação Segura**: Integração com Supabase Auth
- **Row Level Security**: Políticas de segurança no banco
- **Validação de Dados**: Validação tanto no frontend quanto backend
- **Armazenamento Seguro**: Dados sensíveis protegidos

## 📱 Compatibilidade

- **iOS**: 11.0 ou superior
- **Android**: API 21 (Android 5.0) ou superior
- **Expo**: SDK 54
- **React Native**: 0.81.4

## 🔮 Melhorias Futuras

- [ ] Relatórios detalhados (PDF)
- [ ] Metas financeiras
- [ ] Notificações de lembretes
- [ ] Sincronização offline
- [ ] Temas personalizáveis
- [ ] Exportação de dados
- [ ] Categorias inteligentes (IA)
- [ ] Integração com bancos

## 📞 Suporte

Para dúvidas ou problemas:
- Verifique a documentação do Expo
- Consulte a documentação do Supabase
- Verifique os logs do console para erros

## 📄 Licença

Este projeto foi desenvolvido para fins educacionais como parte da unidade curricular CADM.

---

**Desenvolvido com ❤️ usando React Native e Expo**
