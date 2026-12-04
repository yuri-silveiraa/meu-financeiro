import React from 'react';
import { Row, Col, Button, Typography, Spin } from 'antd';
import { CreditCardOutlined, PlusOutlined } from '@ant-design/icons';
import EmptyState from '../../components/EmptyState';
import { CartaoCardSkeleton } from '../../components/Skeleton';
import { CartoesProvider, useCartoes } from './CartoesContext';
import CreditCardItem from './components/CreditCardItem';
import FaturasSection from './components/FaturasSection';
import ModalCartao from './components/ModalCartao';
import ModalPagarFatura from './components/ModalPagarFatura';

const { Title, Text } = Typography;

function CartoesContent() {
  const { cartoes, loading, handleOpenModalCartao } = useCartoes();

  return (
    <div className="workspace page-container">
      <div className="page-header">
        <div className="page-header-text">
          <h1 className="page-title">Cartões de Crédito</h1>
          <p className="page-subtitle">Gerencie limites, datas de fechamento e pagamento de faturas</p>
        </div>
        <button
          type="button"
          className="btn-primary dashboard-quick-add"
          onClick={() => handleOpenModalCartao()}
        >
          <PlusOutlined /> Novo Cartão
        </button>
      </div>

      {loading && cartoes.length === 0 ? (
        <CartaoCardSkeleton count={3} />
      ) : cartoes.length === 0 ? (
        <EmptyState
          icon={<CreditCardOutlined style={{ color: '#6366f1' }} />}
          title="Nenhum cartão cadastrado"
          description="Cadastre seu primeiro cartão de crédito para acompanhar faturas e limites em tempo real."
          actionLabel="Cadastrar Cartão"
          onAction={() => handleOpenModalCartao()}
        />
      ) : (
        <>
          {/* CARDS VISUAIS DE CARTÕES */}
          <Row gutter={[20, 20]} style={{ marginBottom: 28 }}>
            {cartoes.map((cartao) => (
              <Col xs={24} sm={12} md={8} lg={6} key={cartao.id}>
                <CreditCardItem cartao={cartao} />
              </Col>
            ))}
          </Row>

          {/* VISÃO DE FATURAS DO CARTÃO SELECIONADO */}
          <FaturasSection />
        </>
      )}

      {/* MODAIS */}
      <ModalCartao />
      <ModalPagarFatura />
    </div>
  );
}

export default function Cartoes() {
  return (
    <CartoesProvider>
      <CartoesContent />
    </CartoesProvider>
  );
}
