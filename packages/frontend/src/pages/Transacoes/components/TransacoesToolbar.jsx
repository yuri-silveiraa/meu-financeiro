import React from 'react';
import { PlusOutlined } from '@ant-design/icons';
import { useTransacoes } from '../TransacoesContext';

export default function TransacoesToolbar() {
  const { openCreateModal, loading } = useTransacoes();

  return (
    <div className="page-header">
      <div className="page-header-text">
        <h1 className="page-title">Transações</h1>
        <p className="page-subtitle">Acompanhe entradas, saídas e pendências do período</p>
      </div>

      <button
        type="button"
        className="btn-primary dashboard-quick-add"
        onClick={openCreateModal}
        disabled={loading}
      >
        <PlusOutlined /> Nova Transação
      </button>
    </div>
  );
}
