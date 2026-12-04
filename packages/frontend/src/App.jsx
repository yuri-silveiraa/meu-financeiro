import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, Avatar, Dropdown, Button, ConfigProvider, Tooltip, theme as antdTheme } from 'antd';
import {
  DashboardOutlined,
  SwapOutlined,
  SettingOutlined,
  WalletOutlined,
  CalendarOutlined,
  LogoutOutlined,
  UserOutlined,
  CreditCardOutlined,
  BarChartOutlined,
  SunOutlined,
  MoonOutlined,
} from '@ant-design/icons';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Transacoes from './pages/Transacoes';
import Cartoes from './pages/Cartoes';
import GastosFixos from './pages/GastosFixos';
import Relatorios from './pages/Relatorios';
import Configuracoes from './pages/Configuracoes';
import TermosDeUso from './pages/TermosDeUso';
import PoliticaPrivacidade from './pages/PoliticaPrivacidade';
import Footer from './components/Footer';
import ErrorBoundary from './components/ErrorBoundary';
import BottomNav from './components/BottomNav';
import { AppSkeleton } from './components/Skeleton';
import { formatCurrency } from './utils/currency';

const { Header, Sider, Content } = Layout;

const MOBILE_BREAKPOINT = 768;

const menuItems = [
  { key: '/', icon: <DashboardOutlined />, label: 'Início' },
  { key: '/transacoes', icon: <SwapOutlined />, label: 'Transações' },
  { key: '/cartoes', icon: <CreditCardOutlined />, label: 'Cartões' },
  { key: '/gastosfixos', icon: <CalendarOutlined />, label: 'Fixos' },
  { key: '/relatorios', icon: <BarChartOutlined />, label: 'Relatórios' },
  { key: '/configuracoes', icon: <SettingOutlined />, label: 'Ajustes' },
];

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(
    () => window.innerWidth < MOBILE_BREAKPOINT
  );

  useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    const handler = (e) => setIsMobile(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);

  return isMobile;
}

function AppLayout() {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const isMobile = useIsMobile();

  const userMenuItems = [
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Sair',
      onClick: () => {
        logout();
        navigate('/login');
      },
    },
  ];

  const currentPageLabel = menuItems.find(item => item.key === location.pathname)?.label || 'Meu Financeiro';

  const sidebarMenu = (
    <Menu
      theme="dark"
      selectedKeys={[location.pathname]}
      mode="inline"
      items={menuItems}
      onClick={({ key }) => navigate(key)}
    />
  );

  return (
    <Layout className="app-shell" style={{ minHeight: '100vh' }}>
      {!isMobile && (
        <Sider
          collapsible
          collapsed={collapsed}
          onCollapse={setCollapsed}
          theme="dark"
          className="app-sidebar"
        >
          <div className="app-brand">
            <span className="app-brand-icon">
              <WalletOutlined />
            </span>
            {!collapsed && <span>Meu Financeiro</span>}
          </div>
          {sidebarMenu}
        </Sider>
      )}
      <Layout className="app-main">
        <Header className="app-header">
          <div className="app-header-left">
            <span className="app-header-title">{currentPageLabel}</span>
          </div>
          <div className="app-header-right">
            {!isMobile && typeof user?.saldo_atual === 'number' && (
              <Tooltip title="Saldo atual acumulado — clique para ver Transações">
                <button
                  type="button"
                  className="header-balance-pill"
                  onClick={() => navigate('/transacoes')}
                >
                  <WalletOutlined style={{ color: 'var(--primary)' }} />
                  <span>Saldo:</span>
                  <span className={`header-balance-value ${user.saldo_atual >= 0 ? 'positive' : 'negative'}`}>
                    {formatCurrency(user.saldo_atual)}
                  </span>
                </button>
              </Tooltip>
            )}
            <Tooltip title={isDark ? "Alternar para modo claro" : "Alternar para modo escuro"}>
              <button
                type="button"
                className="theme-toggle-btn"
                onClick={toggleTheme}
                aria-label="Alternar tema"
              >
                {isDark ? <SunOutlined /> : <MoonOutlined />}
              </button>
            </Tooltip>
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <Button type="text" className="user-menu-btn">
                <Avatar icon={<UserOutlined />} src={user?.avatar_url} size="small" />
                {!isMobile && <span>{user?.name || user?.email}</span>}
              </Button>
            </Dropdown>
          </div>
        </Header>
        <Content className={`app-content ${isMobile ? 'has-bottom-nav' : ''}`}>
          <ErrorBoundary>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/transacoes" element={<Transacoes />} />
              <Route path="/cartoes" element={<Cartoes />} />
              <Route path="/gastosfixos" element={<GastosFixos />} />
              <Route path="/relatorios" element={<Relatorios />} />
              <Route path="/configuracoes" element={<Configuracoes />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <Footer />
          </ErrorBoundary>
        </Content>
        {isMobile && <BottomNav />}
      </Layout>
    </Layout>
  );
}

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <AppSkeleton />;
  }

  return user ? children : <Navigate to="/login" />;
}

function AppWithTheme() {
  const { isDark } = useTheme();

  return (
    <ConfigProvider
      theme={{
        algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
        token: isDark ? {
          colorPrimary: '#3b82f6',
          colorBgBase: '#080d19',
          colorBgContainer: '#131f38',
          colorBgElevated: '#1a2949',
          colorBorder: '#1e2f52',
          colorBorderSecondary: '#162440',
          colorText: '#f8fafc',
          colorTextSecondary: '#94a3b8',
          borderRadius: 10,
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        } : {
          colorPrimary: '#2563eb',
          colorBgBase: '#f8fafc',
          colorBgContainer: '#ffffff',
          colorBorder: '#e2e8f0',
          colorText: '#0f172a',
          borderRadius: 10,
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        },
      }}
    >
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/termos" element={<TermosDeUso />} />
        <Route path="/privacidade" element={<PoliticaPrivacidade />} />
        <Route
          path="/*"
          element={
            <PrivateRoute>
              <AppLayout />
            </PrivateRoute>
          }
        />
      </Routes>
    </ConfigProvider>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ThemeProvider>
          <AppWithTheme />
        </ThemeProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
