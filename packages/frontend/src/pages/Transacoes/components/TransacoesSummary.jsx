import React from 'react';
import {
  ArrowUpOutlined,
  ArrowDownOutlined,
  ClockCircleOutlined,
  WalletOutlined,
  LineChartOutlined,
} from '@ant-design/icons';
import { formatCurrency } from '../../../utils/currency';
import { StatCardSkeleton } from '../../../components/Skeleton';
import { useTransacoes } from '../TransacoesContext';

export default function TransacoesSummary() {
  const {
    totalReceitas,
    totalReceitasPendentes,
    totalDespesasPagas,
    totalDespesasNaoPagas,
    saldoAtual,
    saldoProjetado,
    loading,
    filteredTransacoes,
  } = useTransacoes();

  if (loading && filteredTransacoes.length === 0) {
    return <StatCardSkeleton count={6} className="stats-grid finance-summary" />;
  }

  return (
    <div className="stats-grid finance-summary">
      <div className="stat-card receita" style={{ gridArea: 'receitas-recebidas' }}>
        <div className="stat-header">
          <span className="stat-label">Receitas recebidas</span>
          <span className="stat-indicator positive"><ArrowUpOutlined /></span>
        </div>
        <div className="stat-value positive">{formatCurrency(totalReceitas)}</div>
      </div>

      <div className="stat-card despesa" style={{ gridArea: 'despesas-pagas' }}>
        <div className="stat-header">
          <span className="stat-label">Despesas pagas</span>
          <span className="stat-indicator negative"><ArrowDownOutlined /></span>
        </div>
        <div className="stat-value negative">{formatCurrency(totalDespesasPagas)}</div>
      </div>

      <div className="stat-card saldo-atual" style={{ gridArea: 'saldo-atual' }}>
        <div className="stat-header">
          <span className="stat-label">Saldo atual</span>
          <span className="stat-indicator saldo"><WalletOutlined /></span>
        </div>
        <div className={`stat-value ${saldoAtual >= 0 ? 'positive' : 'negative'}`}>
          {formatCurrency(saldoAtual)}
        </div>
      </div>

      <div className="stat-card receber" style={{ gridArea: 'receitas-receber' }}>
        <div className="stat-header">
          <span className="stat-label">Receitas a receber</span>
          <span className="stat-indicator" style={{ background: 'rgba(16, 185, 129, 0.14)', color: '#10b981' }}>
            <ClockCircleOutlined />
          </span>
        </div>
        <div className="stat-value" style={{ color: '#10b981' }}>{formatCurrency(totalReceitasPendentes)}</div>
      </div>

      <div className="stat-card pendente" style={{ gridArea: 'despesas-nao-pagas' }}>
        <div className="stat-header">
          <span className="stat-label">Despesas não pagas</span>
          <span className="stat-indicator" style={{ background: 'rgba(245, 158, 11, 0.14)', color: '#f59e0b' }}>
            <ClockCircleOutlined />
          </span>
        </div>
        <div className="stat-value" style={{ color: '#f59e0b' }}>{formatCurrency(totalDespesasNaoPagas)}</div>
      </div>

      <div className="stat-card saldo-projetado" style={{ gridArea: 'saldo-projetado' }}>
        <div className="stat-header">
          <span className="stat-label">Saldo projetado</span>
          <span className="stat-indicator" style={{ background: 'rgba(99, 102, 241, 0.14)', color: '#818cf8' }}>
            <LineChartOutlined />
          </span>
        </div>
        <div className={`stat-value ${saldoProjetado >= 0 ? 'positive' : 'negative'}`}>
          {formatCurrency(saldoProjetado)}
        </div>
      </div>
    </div>
  );
}
