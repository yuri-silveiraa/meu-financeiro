import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PieChart, Pie, Cell, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid
} from 'recharts';
import {
  CreditCardOutlined,
  RightOutlined,
  CalendarOutlined,
  PlusOutlined,
  WalletOutlined,
  ThunderboltOutlined,
  ClockCircleOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  CheckCircleOutlined,
  PieChartOutlined,
  BarChartOutlined,
} from '@ant-design/icons';
import { formatCurrency } from '../utils/currency';
import { getMonthName } from '../utils/date';
import { api } from '../services/api';
import { useTheme } from '../contexts/ThemeContext';
import EmptyState from '../components/EmptyState';
import { DashboardSkeleton } from '../components/Skeleton';

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#6b7280'];

const PAGAMENTO_LABELS = {
  pix: 'Pix',
  credito: 'Crédito',
  debito: 'Débito',
  dinheiro: 'Dinheiro',
  boleto: 'Boleto',
};

function formatPagamentoLabel(tipo) {
  if (!tipo) return 'Outros';
  return PAGAMENTO_LABELS[tipo.toLowerCase()] || tipo;
}

function Dashboard() {
  const navigate = useNavigate();
  const { isDark } = useTheme();

  const tooltipStyle = {
    backgroundColor: isDark ? '#131f38' : '#ffffff',
    borderColor: isDark ? '#1e2f52' : '#e2e8f0',
    color: isDark ? '#f8fafc' : '#0f172a',
    borderRadius: 10,
    boxShadow: '0 8px 24px rgba(0,0,0,0.22)',
    fontSize: 13,
  };

  const axisStroke = isDark ? '#94a3b8' : '#64748b';
  const gridStroke = isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(100, 116, 139, 0.14)';

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const [estatisticas, setEstatisticas] = useState({
    receitas: 0,
    receitasRecebidas: 0,
    receitasAReceber: 0,
    despesas: 0,
    despesasPagas: 0,
    despesasNaoPagas: 0,
    saldo: 0,
    saldoAtual: 0,
    saldoProjetado: 0,
    saldoMes: 0,
    porCategoria: [],
    porPagamento: [],
    faturasMes: { total: 0, totalPagas: 0, totalAbertas: 0, qtd: 0, todasPagas: false },
    limitesCartoes: { limiteTotal: 0, limiteComprometido: 0, limiteDisponivel: 0, percentualUsado: 0, totalCartoes: 0 },
    projecaoFaturas: [],
    cartoesInfo: []
  });
  const [previsoes, setPrevisoes] = useState([]);
  const [mes, setMes] = useState(currentMonth);
  const [ano, setAno] = useState(currentYear);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const isCurrentMonth = mes === currentMonth && ano === currentYear;

  useEffect(() => {
    loadEstatisticas();
    loadPrevisoes();
  }, [mes, ano]);

  const loadEstatisticas = async () => {
    try {
      setError(null);
      const data = await api.getEstatisticas(mes, ano);
      if (data && typeof data === 'object') {
        setEstatisticas((prev) => ({
          ...prev,
          ...data,
          saldoAtual: data.saldoAtual ?? data.saldo ?? 0,
          receitasRecebidas: data.receitasRecebidas ?? 0,
          receitasAReceber: data.receitasAReceber ?? 0,
          despesasPagas: data.despesasPagas ?? 0,
          porCategoria: Array.isArray(data.porCategoria) ? data.porCategoria : [],
          porPagamento: Array.isArray(data.porPagamento) ? data.porPagamento : [],
          projecaoFaturas: Array.isArray(data.projecaoFaturas) ? data.projecaoFaturas : [],
          cartoesInfo: Array.isArray(data.cartoesInfo) ? data.cartoesInfo : [],
        }));
      }
    } catch (err) {
      console.error('Erro ao carregar estatísticas:', err);
      setError('Erro ao carregar dados do dashboard');
    } finally {
      setLoading(false);
    }
  };

  const loadPrevisoes = async () => {
    try {
      const data = await api.getPrevisoes();
      setPrevisoes(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Erro ao carregar previsões:', err);
      setPrevisoes([]);
    }
  };

  const irParaMesAnterior = () => {
    if (mes === 1) {
      setMes(12);
      setAno((a) => a - 1);
    } else {
      setMes((m) => m - 1);
    }
  };

  const irParaProximoMes = () => {
    if (mes === 12) {
      setMes(1);
      setAno((a) => a + 1);
    } else {
      setMes((m) => m + 1);
    }
  };

  const irParaMesAtual = () => {
    setMes(currentMonth);
    setAno(currentYear);
  };

  const porCategoria = Array.isArray(estatisticas?.porCategoria) ? estatisticas.porCategoria : [];
  const porPagamento = Array.isArray(estatisticas?.porPagamento) ? estatisticas.porPagamento : [];
  const projecaoFaturas = Array.isArray(estatisticas?.projecaoFaturas) ? estatisticas.projecaoFaturas : [];
  const cartoesInfo = Array.isArray(estatisticas?.cartoesInfo) ? estatisticas.cartoesInfo : [];
  const previsoesList = Array.isArray(previsoes) ? previsoes : [];

  const totalCategorias = porCategoria.reduce((sum, c) => sum + parseFloat(c.total || 0), 0);
  const deltaProjetado = Math.round(((estatisticas.saldoProjetado || 0) - (estatisticas.saldoAtual || 0)) * 100) / 100;
  const percentualLimite = estatisticas.limitesCartoes?.percentualUsado || 0;
  const limitBarColor = percentualLimite >= 85 ? '#ef4444' : percentualLimite >= 60 ? '#f59e0b' : '#22c55e';

  if (loading) {
    return (
      <div className="dashboard-container">
        <DashboardSkeleton />
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {error && <div className="alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      {/* Barra superior: Navegação de Mês + Ação Rápida */}
      <div className="dashboard-topbar">
        <div className="dashboard-month-controls">
          <button
            type="button"
            className="nav-arrow"
            onClick={irParaMesAnterior}
            aria-label="Mês anterior"
            title="Mês anterior"
          >
            ‹
          </button>

          <div className="month-display-pill" title={`Mês selecionado: ${getMonthName(mes - 1)} de ${ano}`}>
            <CalendarOutlined style={{ marginRight: 6, fontSize: 14, opacity: 0.85 }} />
            <span className="month-text">{getMonthName(mes - 1)} / {ano}</span>
          </div>

          <button
            type="button"
            className="nav-arrow"
            onClick={irParaProximoMes}
            aria-label="Próximo mês"
            title="Próximo mês"
          >
            ›
          </button>

          {!isCurrentMonth && (
            <button
              type="button"
              className="btn-today-pill"
              onClick={irParaMesAtual}
              title="Voltar para o mês atual"
            >
              Hoje
            </button>
          )}
        </div>

        <button
          type="button"
          className="btn-primary dashboard-quick-add"
          onClick={() => navigate('/transacoes', { state: { openCreateModal: true } })}
        >
          <PlusOutlined /> Nova Transação
        </button>
      </div>

      {/* Tier 1: Saldos Acumulados (Hero Cards) */}
      <div className="dashboard-hero-grid">
        <div className="stat-card hero-card hero-saldo-atual">
          <div className="stat-header">
            <div className="hero-title-group">
              <span className="stat-label">Saldo atual</span>
              <span className="hero-badge realized">Acumulado</span>
            </div>
            <span className="stat-indicator saldo">
              <WalletOutlined />
            </span>
          </div>
          <div className={`stat-value hero-value ${estatisticas.saldoAtual >= 0 ? 'positive' : 'negative'}`}>
            {formatCurrency(estatisticas.saldoAtual)}
          </div>
          <div className="stat-note">
            Saldo acumulado em conta (recebido − pago)
          </div>
        </div>

        <div className="stat-card hero-card hero-saldo-projetado">
          <div className="stat-header">
            <div className="hero-title-group">
              <span className="stat-label">Saldo projetado</span>
              <span className="hero-badge projected">Com pendentes</span>
            </div>
            <span className="stat-indicator neutral" style={{ background: 'rgba(99, 102, 241, 0.16)', color: '#818cf8' }}>
              <ThunderboltOutlined />
            </span>
          </div>
          <div className={`stat-value hero-value ${estatisticas.saldoProjetado >= 0 ? 'positive' : 'negative'}`}>
            {formatCurrency(estatisticas.saldoProjetado)}
          </div>
          <div className="stat-note">
            {deltaProjetado === 0 ? (
              <span>Sem pendências impactando o saldo até {getMonthName(mes - 1)}</span>
            ) : (
              <span>
                Diferença pendente:{' '}
                <strong style={{ color: deltaProjetado > 0 ? '#16a34a' : '#ef4444' }}>
                  {deltaProjetado > 0 ? '+' : ''}{formatCurrency(deltaProjetado)}
                </strong>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Tier 2: Fluxo do Mês + Pendências (4 colunas no PC, 2 no Mobile) */}
      <div className="dashboard-kpi-grid">
        <div className="stat-card receita">
          <div className="stat-header">
            <span className="stat-label">Receitas do Mês</span>
            <span className="stat-indicator positive"><ArrowUpOutlined /></span>
          </div>
          <div className="stat-value positive">{formatCurrency(estatisticas.receitas)}</div>
          <div className="stat-note">
            Recebido: {formatCurrency(estatisticas.receitasRecebidas)}
          </div>
        </div>

        <div className="stat-card despesa">
          <div className="stat-header">
            <span className="stat-label">Despesas do Mês</span>
            <span className="stat-indicator negative"><ArrowDownOutlined /></span>
          </div>
          <div className="stat-value negative">{formatCurrency(estatisticas.despesas)}</div>
          <div className="stat-note">
            Pago: {formatCurrency(estatisticas.despesasPagas)}
          </div>
        </div>

        <div
          className="stat-card receber kpi-clickable"
          onClick={() => navigate('/transacoes')}
          title="Ver receitas a receber em Transações"
        >
          <div className="stat-header">
            <span className="stat-label">Receitas a Receber</span>
            <span className="stat-indicator" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
              {estatisticas.receitasAReceber > 0 ? <ClockCircleOutlined /> : <CheckCircleOutlined />}
            </span>
          </div>
          <div className="stat-value" style={{ color: '#10b981' }}>
            {formatCurrency(estatisticas.receitasAReceber)}
          </div>
          <div className="stat-note">
            {estatisticas.receitasAReceber > 0 ? 'Aguardando recebimento' : 'Tudo recebido no mês'}
          </div>
        </div>

        <div
          className="stat-card pendente kpi-clickable"
          onClick={() => navigate('/transacoes')}
          title="Ver despesas em aberto em Transações"
        >
          <div className="stat-header">
            <span className="stat-label">Despesas Não Pagas</span>
            <span className="stat-indicator" style={{ background: 'rgba(245, 158, 11, 0.16)', color: '#f59e0b' }}>
              {estatisticas.despesasNaoPagas > 0 ? <ClockCircleOutlined /> : <CheckCircleOutlined />}
            </span>
          </div>
          <div className="stat-value" style={{ color: '#f59e0b' }}>
            {formatCurrency(estatisticas.despesasNaoPagas)}
          </div>
          <div className="stat-note">
            {estatisticas.despesasNaoPagas > 0 ? 'Em aberto neste mês' : 'Tudo pago no mês'}
          </div>
        </div>
      </div>

      {/* Tier 3: Cartões de Crédito (Faturas + Limite com barra de uso) */}
      <div className="dashboard-cards-strip">
        <div
          className="stat-card kpi-clickable"
          onClick={() => navigate('/cartoes')}
          title="Clique para gerenciar cartões e faturas"
        >
          <div className="stat-header">
            <span className="stat-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <CreditCardOutlined style={{ color: '#818cf8' }} /> Faturas do Mês
            </span>
            <RightOutlined style={{ fontSize: 11, color: 'var(--text-muted)' }} />
          </div>
          <div className="stat-value" style={{ color: '#818cf8' }}>
            {formatCurrency(estatisticas.faturasMes?.total || 0)}
          </div>
          <div className="stat-note">
            {estatisticas.faturasMes?.qtd === 0 ? (
              <span>Sem faturas lançadas</span>
            ) : estatisticas.faturasMes?.todasPagas ? (
              <span style={{ color: '#10b981', fontWeight: 600 }}>✓ Todas pagas</span>
            ) : (
              <span style={{ color: '#ef4444', fontWeight: 600 }}>
                {formatCurrency(estatisticas.faturasMes?.totalAbertas || 0)} em aberto
              </span>
            )}
          </div>
        </div>

        <div
          className="stat-card kpi-clickable"
          onClick={() => navigate('/cartoes')}
          title="Clique para ver limites e faturas"
        >
          <div className="stat-header">
            <span className="stat-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <CreditCardOutlined style={{ color: '#38bdf8' }} /> Limite Livre
            </span>
            <span className="limit-percent-badge" style={{ color: limitBarColor }}>
              {percentualLimite}% usado
            </span>
          </div>
          <div className="stat-value positive">
            {formatCurrency(estatisticas.limitesCartoes?.limiteDisponivel || 0)}
          </div>
          <div className="limit-progress-track" aria-label={`${percentualLimite}% do limite comprometido`}>
            <div
              className="limit-progress-fill"
              style={{ width: `${Math.min(100, percentualLimite)}%`, background: limitBarColor }}
            />
          </div>
          <div className="stat-note">
            de {formatCurrency(estatisticas.limitesCartoes?.limiteTotal || 0)} total
          </div>
        </div>
      </div>

      {/* Gráfico de Projeção de Faturas Futuras */}
      <div className="card dashboard-section-card">
        <div className="dashboard-card-header">
          <div>
            <h3 className="dashboard-card-title">
              <CreditCardOutlined style={{ color: '#6366f1' }} />
              Projeção de Faturas (Próximos 6 Meses)
            </h3>
            <p className="dashboard-card-subtitle">
              Valores comprometidos por compras parceladas e gastos fixos em cada fatura
            </p>
          </div>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => navigate('/cartoes')}
            style={{ fontSize: 12, padding: '6px 12px', display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            Ver Cartões <RightOutlined style={{ fontSize: 10 }} />
          </button>
        </div>

        {projecaoFaturas.some((p) => p.total > 0) ? (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart
              data={projecaoFaturas}
              margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis dataKey="label" stroke={axisStroke} tick={{ fontSize: 11 }} />
              <YAxis
                tickFormatter={(val) => val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}
                stroke={axisStroke}
                width={42}
                tick={{ fontSize: 11 }}
              />
              <Tooltip formatter={(value, name) => [formatCurrency(value), name]} contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ color: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }} />
              {cartoesInfo.length > 0 ? (
                cartoesInfo.map((cartao) => (
                  <Bar
                    key={cartao.id}
                    dataKey={cartao.nome}
                    name={cartao.nome}
                    stackId="faturas"
                    fill={cartao.cor || '#6366f1'}
                    radius={[3, 3, 0, 0]}
                  />
                ))
              ) : (
                <Bar dataKey="total" name="Total Fatura" fill="#6366f1" radius={[4, 4, 0, 0]} />
              )}
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <EmptyState
            icon={<CreditCardOutlined style={{ color: '#6366f1' }} />}
            title="Sem faturas futuras comprometidas"
            description="Quando você fizer compras parceladas no cartão de crédito, a projeção dos próximos 6 meses aparecerá aqui."
          />
        )}
      </div>

      {/* Gráficos de Categorias e Pagamento */}
      <div className="dashboard-charts">
        <div className="card">
          <h3 className="dashboard-card-title" style={{ marginBottom: 16 }}>Gastos por Categoria</h3>
          {porCategoria.length > 0 ? (
            <div>
              <ResponsiveContainer width="100%" height={210}>
                <PieChart>
                  <Pie
                    data={porCategoria}
                    dataKey="total"
                    nameKey="nome"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={78}
                    paddingAngle={3}
                  >
                    {porCategoria.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.cor || COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value)} contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
              <div className="category-legend-list" style={{ marginTop: 12 }}>
                {porCategoria.map((entry, index) => {
                  const percent = totalCategorias > 0 ? Math.round((entry.total / totalCategorias) * 100) : 0;
                  return (
                    <div
                      key={entry.nome || index}
                      className="category-legend-row"
                    >
                      <div className="category-legend-name">
                        <span
                          className="category-legend-dot"
                          style={{ background: entry.cor || COLORS[index % COLORS.length] }}
                        />
                        <span>{entry.nome}</span>
                      </div>
                      <div className="category-legend-values">
                        <span className="category-legend-pct">{percent}%</span>
                        <span className="category-legend-amount">{formatCurrency(entry.total)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <EmptyState
              icon={<PieChartOutlined style={{ color: '#3b82f6' }} />}
              title="Sem despesas no mês"
              description="Adicione transações para visualizar os gastos por categoria."
            />
          )}
        </div>

        <div className="card">
          <h3 className="dashboard-card-title" style={{ marginBottom: 16 }}>Gastos por Tipo de Pagamento</h3>
          {porPagamento.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart
                data={porPagamento.map((p) => ({ ...p, tipo: formatPagamentoLabel(p.tipo_pagamento) }))}
                margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="tipo" stroke={axisStroke} tick={{ fontSize: 11 }} />
                <YAxis
                  stroke={axisStroke}
                  width={42}
                  tick={{ fontSize: 11 }}
                  tickFormatter={(val) => val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}
                />
                <Tooltip formatter={(value) => [formatCurrency(value), 'Total']} contentStyle={tooltipStyle} />
                <Bar dataKey="total" name="Total" fill="#3b82f6" radius={[6, 6, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState
              icon={<BarChartOutlined style={{ color: '#3b82f6' }} />}
              title="Sem dados de pagamento"
              description="Adicione transações para ver os gastos por tipo de pagamento."
            />
          )}
        </div>
      </div>

      {/* Previsão Mensal */}
      <div className="card dashboard-section-card">
        <div className="dashboard-card-header" style={{ marginBottom: 12 }}>
          <div>
            <h3 className="dashboard-card-title">Previsão Mensal (Itens Fixos)</h3>
            <p className="dashboard-card-subtitle">
              Média mensal estimada por categoria com base nos seus lançamentos recorrentes
            </p>
          </div>
        </div>
        {previsoesList.length > 0 ? (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart
              data={previsoesList}
              layout="vertical"
              margin={{ top: 8, right: 16, left: -4, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
              <XAxis
                type="number"
                stroke={axisStroke}
                tick={{ fontSize: 11 }}
                tickFormatter={(val) => val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}
              />
              <YAxis
                type="category"
                dataKey="categoria"
                width={90}
                stroke={axisStroke}
                tick={{ fontSize: 11 }}
              />
              <Tooltip formatter={(value) => [formatCurrency(value), 'Média Mensal']} contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ color: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }} />
              <Bar dataKey="media_mensal" name="Média Mensal" radius={[0, 6, 6, 0]} maxBarSize={24}>
                {previsoesList.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.tipo === 'receita' ? '#22c55e' : '#ef4444'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <EmptyState
            icon={<CalendarOutlined style={{ color: '#3b82f6' }} />}
            title="Sem previsões"
            description="Adicione itens fixos para ver previsões mensais."
          />
        )}
      </div>
    </div>
  );
}

export default Dashboard;
