import { useEffect, useState } from 'react';

import {
  Activity,
  Boxes,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Factory,
  Package,
  Settings,
  TriangleAlert,
  Wrench,
} from 'lucide-react';

import api from '../services/api';
import StatCard from '../components/StatCard';
import FactoryMap from '../components/FactoryMap';

/*
 * ============================================================
 * DASHBOARD APS INDUSTRIAL
 * ============================================================
 *
 * Exibe uma visão resumida de:
 *
 * - Produtos
 * - Materiais
 * - Máquinas
 * - Operações
 * - Ordens de Produção
 * - Programações
 * - Status das Ordens
 *
 * Todos os dados são obtidos diretamente da API.
 */

interface DashboardStats {
  products: number;
  machines: number;
  orders: number;
  materials: number;
  operations: number;
  schedules: number;

  planned: number;
  inProduction: number;
  completed: number;
  delayed: number;
}

/*
 * Estrutura mínima utilizada para analisar
 * o status das Ordens de Produção.
 */
interface DashboardOrder {
  id: number;
  status: number | string;
  dueDate: string;
}

const Dashboard = () => {
  const [stats, setStats] =
    useState<DashboardStats>({
      products: 0,
      machines: 0,
      orders: 0,
      materials: 0,
      operations: 0,
      schedules: 0,

      planned: 0,
      inProduction: 0,
      completed: 0,
      delayed: 0,
    });

  /*
   * Indica se a API respondeu corretamente.
   */
  const [
    apiOnline,
    setApiOnline,
  ] = useState(true);

  /*
   * Loading inicial do Dashboard.
   */
  const [
    loading,
    setLoading,
  ] = useState(true);

  /*
   * ========================================================
   * CONVERSÃO DO STATUS
   * ========================================================
   *
   * Backend:
   *
   * Created      = 0
   * Planned      = 1
   * InProduction = 2
   * Completed    = 3
   * Delayed      = 4
   */
  const normalizeStatus = (
    status: number | string
  ): number => {
    if (typeof status === 'number') {
      return status;
    }

    switch (
      status.toLowerCase()
    ) {
      case 'created':
        return 0;

      case 'planned':
        return 1;

      case 'inproduction':
        return 2;

      case 'completed':
        return 3;

      case 'delayed':
        return 4;

      default:
        return -1;
    }
  };

  /*
   * ========================================================
   * CARREGAMENTO DO DASHBOARD
   * ========================================================
   */
  useEffect(() => {
    const loadDashboard =
      async () => {
        try {
          setLoading(true);

          /*
           * Todas as informações são carregadas
           * paralelamente para tornar o Dashboard
           * mais rápido.
           */
          const [
            products,
            machines,
            orders,
            materials,
            operations,
            schedules,
          ] = await Promise.all([
            api.get('/products'),
            api.get('/machines'),
            api.get(
              '/productionorders'
            ),
            api.get('/materials'),
            api.get('/operations'),
            api.get('/schedules'),
          ]);

          const productionOrders:
            DashboardOrder[] =
            orders.data;

          /*
           * Ordens Planejadas.
           */
          const planned =
            productionOrders.filter(
              order =>
                normalizeStatus(
                  order.status
                ) === 1
            ).length;

          /*
           * Ordens atualmente em produção.
           */
          const inProduction =
            productionOrders.filter(
              order =>
                normalizeStatus(
                  order.status
                ) === 2
            ).length;

          /*
           * Ordens concluídas.
           */
          const completed =
            productionOrders.filter(
              order =>
                normalizeStatus(
                  order.status
                ) === 3
            ).length;

          /*
           * Consideramos atrasada quando:
           *
           * 1. Status = Delayed
           *
           * OU
           *
           * 2. Prazo já venceu e a Ordem
           *    ainda não foi concluída.
           */
          const delayed =
            productionOrders.filter(
              order => {
                const status =
                  normalizeStatus(
                    order.status
                  );

                if (status === 3) {
                  return false;
                }

                if (status === 4) {
                  return true;
                }

                return (
                  new Date(
                    order.dueDate
                  ).getTime() <
                  Date.now()
                );
              }
            ).length;

          setStats({
            products:
              products.data.length,

            machines:
              machines.data.length,

            orders:
              productionOrders.length,

            materials:
              materials.data.length,

            operations:
              operations.data.length,

            schedules:
              schedules.data.length,

            planned,
            inProduction,
            completed,
            delayed,
          });

          setApiOnline(true);
        } catch (error) {
          console.error(
            'Erro ao carregar dashboard:',
            error
          );

          setApiOnline(false);
        } finally {
          setLoading(false);
        }
      };

    loadDashboard();
  }, []);

  /*
   * ========================================================
   * PROGRESSO DAS ORDENS
   * ========================================================
   *
   * Calculamos a porcentagem de Ordens concluídas.
   */
  const completionPercentage =
    stats.orders > 0
      ? Math.round(
          (stats.completed /
            stats.orders) *
            100
        )
      : 0;

  /*
   * ========================================================
   * LOADING
   * ========================================================
   */
  if (loading) {
    return (
      <div className="dashboard-page">

        <div className="text-center py-5">

          <div
            className="spinner-border"
            role="status"
          />

          <p className="text-muted mt-3">
            Carregando Dashboard...
          </p>

        </div>

      </div>
    );
  }

  return (
    <div className="dashboard-page">

      {/* ==================================================
          CABEÇALHO
         ================================================== */}
      <div className="page-heading">

        <div>

          <h1>
            Dashboard
          </h1>

          <p>
            Visão geral do planejamento e
            da produção industrial.
          </p>

        </div>

        <div
          className={
            `api-status ${
              apiOnline
                ? 'online'
                : 'offline'
            }`
          }
        >

          <span />

          {apiOnline
            ? 'API conectada'
            : 'API desconectada'}

        </div>

      </div>

      {/* ==================================================
          CARDS PRINCIPAIS
         ================================================== */}
      <section className="stats-grid">

        <StatCard
          title="Produtos"
          value={stats.products}
          description="produtos cadastrados"
          icon={Package}
          variant="blue"
        />

        <StatCard
          title="Máquinas"
          value={stats.machines}
          description="máquinas cadastradas"
          icon={Settings}
          variant="green"
        />

        <StatCard
          title="Ordens de Produção"
          value={stats.orders}
          description="ordens cadastradas"
          icon={ClipboardList}
          variant="orange"
        />

        <StatCard
          title="Materiais"
          value={stats.materials}
          description="materiais cadastrados"
          icon={Boxes}
          variant="purple"
        />

      </section>

      {/* ==================================================
          STATUS DAS ORDENS
         ================================================== */}
      <div className="card border-0 shadow-sm mb-4">

        <div className="card-body">

          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">

            <div>

              <h5 className="fw-bold mb-1">

                <Activity
                  size={20}
                  className="me-2 text-primary"
                />

                Status da Produção

              </h5>

              <small className="text-muted">
                Situação atual das Ordens de Produção.
              </small>

            </div>

            <span className="badge bg-primary-subtle text-primary">

              {completionPercentage}%
              concluído

            </span>

          </div>

          <div className="row g-3">

            {/* Planejadas */}
            <div className="col-md-3">

              <div className="border rounded p-3 h-100">

                <div className="d-flex align-items-center gap-2 mb-2">

                  <ClipboardList
                    size={18}
                    className="text-primary"
                  />

                  <span className="text-muted">
                    Planejadas
                  </span>

                </div>

                <h3 className="fw-bold text-primary mb-0">
                  {stats.planned}
                </h3>

              </div>

            </div>

            {/* Em Produção */}
            <div className="col-md-3">

              <div className="border rounded p-3 h-100">

                <div className="d-flex align-items-center gap-2 mb-2">

                  <Factory
                    size={18}
                    className="text-warning"
                  />

                  <span className="text-muted">
                    Em Produção
                  </span>

                </div>

                <h3 className="fw-bold text-warning mb-0">
                  {stats.inProduction}
                </h3>

              </div>

            </div>

            {/* Concluídas */}
            <div className="col-md-3">

              <div className="border rounded p-3 h-100">

                <div className="d-flex align-items-center gap-2 mb-2">

                  <CheckCircle2
                    size={18}
                    className="text-success"
                  />

                  <span className="text-muted">
                    Concluídas
                  </span>

                </div>

                <h3 className="fw-bold text-success mb-0">
                  {stats.completed}
                </h3>

              </div>

            </div>

            {/* Atrasadas */}
            <div className="col-md-3">

              <div className="border rounded p-3 h-100">

                <div className="d-flex align-items-center gap-2 mb-2">

                  <Clock3
                    size={18}
                    className="text-danger"
                  />

                  <span className="text-muted">
                    Atrasadas
                  </span>

                </div>

                <h3 className="fw-bold text-danger mb-0">
                  {stats.delayed}
                </h3>

              </div>

            </div>

          </div>

          {/* Barra de progresso */}
          <div className="mt-4">

            <div className="d-flex justify-content-between mb-2">

              <small className="fw-semibold">
                Progresso das Ordens
              </small>

              <small className="text-muted">
                {stats.completed}
                {' de '}
                {stats.orders}
                {' concluídas'}
              </small>

            </div>

            <div
              className="progress"
              style={{
                height: '9px',
              }}
            >

              <div
                className="progress-bar"
                role="progressbar"
                style={{
                  width:
                    `${completionPercentage}%`,
                }}
                aria-valuenow={
                  completionPercentage
                }
                aria-valuemin={0}
                aria-valuemax={100}
              />

            </div>

          </div>

        </div>

      </div>

      {/* ==================================================
          RECURSOS + SISTEMA
         ================================================== */}
      <section className="dashboard-grid"> 
        {/* ==================================================
          MAPA VISUAL DA FÁBRICA
        ================================================== */}
      <FactoryMap />

        {/* RECURSOS */}
        <div className="dashboard-panel production-panel">

          <div className="panel-header">

            <div>

              <h2>
                Recursos Industriais
              </h2>

              <p>
                Estrutura cadastrada no APS.
              </p>

            </div>

          </div>

          <div className="production-summary">

            <div>

              <Package
                size={18}
                className="text-primary mb-2"
              />

              <span>
                Produtos
              </span>

              <strong>
                {stats.products}
              </strong>

            </div>

            <div>

              <Settings
                size={18}
                className="text-success mb-2"
              />

              <span>
                Máquinas
              </span>

              <strong>
                {stats.machines}
              </strong>

            </div>

            <div>

              <Wrench
                size={18}
                className="text-warning mb-2"
              />

              <span>
                Operações
              </span>

              <strong>
                {stats.operations}
              </strong>

            </div>

            <div>

              <CalendarClock
                size={18}
                className="text-primary mb-2"
              />

              <span>
                Programações
              </span>

              <strong>
                {stats.schedules}
              </strong>

            </div>

          </div>

        </div>

        {/* STATUS DA API */}
        <div className="dashboard-panel">

          <div className="panel-header">

            <div>

              <h2>
                Status do Sistema
              </h2>

              <p>
                Comunicação entre frontend e backend.
              </p>

            </div>

          </div>

          {!apiOnline ? (

            <div className="system-warning">

              <TriangleAlert
                size={22}
              />

              <div>

                <strong>
                  Backend não conectado
                </strong>

                <span>
                  Inicie a API .NET para visualizar os dados reais.
                </span>

              </div>

            </div>

          ) : (

            <div className="system-success">

              <span className="success-dot" />

              <div>

                <strong>
                  Sistema operacional
                </strong>

                <span>
                  Frontend integrado à API ASP.NET Core.
                </span>

              </div>

            </div>

          )}

        </div>

      </section>

      {/* ==================================================
          FLUXO APS
         ================================================== */}
      <section className="dashboard-panel dashboard-welcome">

        <div>

          <span className="eyebrow">
            APS INDUSTRIAL
          </span>

          <h2>
            Planejamento e Programação da Produção
          </h2>

          <p>
            Produto → BOM → Operações → Máquinas →
            Grafo → Planejamento → Ordem →
            Programação → Produção.
          </p>

        </div>

        <div className="welcome-decoration">

          <Factory size={38} />

        </div>

      </section>

    </div>
  );
};

export default Dashboard;