import React from 'react';
import Skeleton from './Skeleton';
import StatCardSkeleton from './StatCardSkeleton';

export default function DashboardSkeleton() {
  return (
    <div className="dashboard-skeleton">
      {/* Topbar placeholder */}
      <div className="dashboard-topbar" style={{ marginBottom: 18 }}>
        <Skeleton width="220px" height="38px" borderRadius="20px" />
        <Skeleton width="150px" height="38px" borderRadius="10px" />
      </div>

      {/* Hero Balance Cards */}
      <StatCardSkeleton count={2} className="dashboard-hero-grid" />

      {/* 4 Monthly KPI Cards */}
      <StatCardSkeleton count={4} className="dashboard-kpi-grid" />

      {/* 2 Credit Card Strip */}
      <StatCardSkeleton count={2} className="dashboard-cards-strip" />

      {/* Projeção de Faturas Chart Placeholder */}
      <div className="card" style={{ marginTop: 16, padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 18 }}>
          <Skeleton width="220px" height="22px" borderRadius="4px" />
          <Skeleton width="120px" height="28px" borderRadius="6px" />
        </div>
        <Skeleton width="100%" height="240px" borderRadius="8px" />
      </div>

      {/* Charts Grid */}
      <div className="dashboard-charts" style={{ marginTop: 16 }}>
        <div className="card" style={{ padding: 20 }}>
          <Skeleton width="160px" height="20px" borderRadius="4px" style={{ marginBottom: 16 }} />
          <Skeleton width="100%" height="200px" borderRadius="8px" />
        </div>
        <div className="card" style={{ padding: 20 }}>
          <Skeleton width="160px" height="20px" borderRadius="4px" style={{ marginBottom: 16 }} />
          <Skeleton width="100%" height="200px" borderRadius="8px" />
        </div>
      </div>
    </div>
  );
}
