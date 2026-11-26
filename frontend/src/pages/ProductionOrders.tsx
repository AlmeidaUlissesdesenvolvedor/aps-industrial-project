import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import axios from 'axios';

import {
  AlertCircle,
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Factory,
  Package,
  PlayCircle,
  Search,
  Trash2,
} from 'lucide-react';

import api from '../services/api';

import {
  deleteProductionOrder,
  getProductionOrders,
} from '../services/productionOrderService';

import type {
  ProductionOrder,
} from '../services/productionOrderService';

/*
 * ============================================================
 * ORDENS DE PRODUÇÃO
 * ============================================================
 *
 * Fluxo:
 *
 * Planejamento
 *      ↓
 * Ordem Planejada
 *      ↓
 * Programação
 *      ↓
 * Em Produção
 *      ↓
 * Concluída
 */
const ProductionOrders = () => {
  const [
    orders,
    setOrders,
  ] = useState<ProductionOrder[]>([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    updatingId,
    setUpdatingId,
  ] = useState<number | null>(null);

  const [
    search,
    setSearch,
  ] = useState('');

  const [
    error,
    setError,
  ] = useState('');

  /*
   * ========================================================
   * CARREGAMENTO
   * ========================================================
   */
  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError('');

      const data =
        await getProductionOrders();

      setOrders(data);
    } catch (error) {
      console.error(
        'Erro ao carregar ordens:',
        error
      );

      setError(
        'Não foi possível carregar as Ordens de Produção.'
      );
    } finally {
      setLoading(false);
    }
  };

  /*
   * ========================================================
   * NORMALIZAÇÃO DO STATUS
   * ========================================================
   */
  const normalizeStatus = (
    status: number | string
  ): number => {
    if (
      typeof status === 'number'
    ) {
      return status;
    }

    const value =
      status.toLowerCase();

    switch (value) {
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
   * Informações visuais do status.
   */
  const getStatusInfo = (
    status: number | string
  ) => {
    const normalized =
      normalizeStatus(status);

    switch (normalized) {
      case 0:
        return {
          label: 'Criada',
          className:
            'bg-secondary-subtle text-secondary',
        };

      case 1:
        return {
          label: 'Planejada',
          className:
            'bg-primary-subtle text-primary',
        };

      case 2:
        return {
          label: 'Em Produção',
          className:
            'bg-warning-subtle text-warning-emphasis',
        };

      case 3:
        return {
          label: 'Concluída',
          className:
            'bg-success-subtle text-success',
        };

      case 4:
        return {
          label: 'Atrasada',
          className:
            'bg-danger-subtle text-danger',
        };

      default:
        return {
          label: String(status),
          className:
            'bg-light text-dark',
        };
    }
  };

  /*
   * ========================================================
   * PRAZO VENCIDO
   * ========================================================
   *
   * Uma Ordem pode continuar com seu status operacional
   * e ao mesmo tempo possuir prazo vencido.
   */
  const isOverdue = (
    order: ProductionOrder
  ) => {
    const status =
      normalizeStatus(
        order.status
      );

    /*
     * Ordens concluídas não são consideradas
     * pendentes atrasadas.
     */
    if (status === 3) {
      return false;
    }

    return (
      new Date(
        order.dueDate
      ).getTime() <
      Date.now()
    );
  };

  /*
   * ========================================================
   * ALTERAÇÃO DO STATUS
   * ========================================================
   */
  const handleStatusChange =
    async (
      order: ProductionOrder,
      nextStatus: number
    ) => {
      try {
        setUpdatingId(
          order.id
        );

        setError('');

        await api.patch(
          `/productionorders/${order.id}/status`,
          {
            status:
              nextStatus,
          }
        );

        /*
         * Recarregamos para garantir que a tela
         * reflita exatamente o banco de dados.
         */
        await loadOrders();
      } catch (error) {
        console.error(
          'Erro ao alterar status:',
          error
        );

        if (
          axios.isAxiosError(
            error
          )
        ) {
          const response =
            error.response?.data;

          if (
            typeof response ===
            'string'
          ) {
            setError(
              response
            );
          } else {
            setError(
              response?.message ??
                response?.title ??
                'Não foi possível alterar o status.'
            );
          }
        } else {
          setError(
            'Não foi possível alterar o status.'
          );
        }
      } finally {
        setUpdatingId(null);
      }
    };

  /*
   * ========================================================
   * PRÓXIMA AÇÃO DO FLUXO
   * ========================================================
   */
  const getNextAction = (
    order: ProductionOrder
  ) => {
    const status =
      normalizeStatus(
        order.status
      );

    switch (status) {
      case 0:
        return {
          label:
            'Planejar',
          nextStatus: 1,
          className:
            'btn-outline-primary',
        };

      case 1:
        return {
          label:
            'Iniciar Produção',
          nextStatus: 2,
          className:
            'btn-primary',
        };

      case 2:
        return {
          label:
            'Concluir',
          nextStatus: 3,
          className:
            'btn-success',
        };

      case 4:
        return {
          label:
            'Retomar Produção',
          nextStatus: 2,
          className:
            'btn-warning',
        };

      default:
        return null;
    }
  };

  /*
   * ========================================================
   * EXCLUSÃO
   * ========================================================
   */
  const handleDelete = async (
    order: ProductionOrder
  ) => {
    const confirmed =
      window.confirm(
        `Deseja realmente excluir a Ordem #${order.id}?`
      );

    if (!confirmed) {
      return;
    }

    try {
      await deleteProductionOrder(
        order.id
      );

      await loadOrders();
    } catch (error) {
      console.error(
        'Erro ao excluir ordem:',
        error
      );

      alert(
        'Não foi possível excluir a Ordem. Ela pode possuir uma Programação vinculada.'
      );
    }
  };

  /*
   * ========================================================
   * DATA
   * ========================================================
   */
  const formatDate = (
    date: string
  ) => {
    if (!date) {
      return '-';
    }

    return new Intl.DateTimeFormat(
      'pt-BR',
      {
        dateStyle:
          'short',
      }
    ).format(
      new Date(date)
    );
  };

  /*
   * ========================================================
   * PESQUISA
   * ========================================================
   */
  const filteredOrders =
    useMemo(() => {
      const term =
        search
          .trim()
          .toLowerCase();

      if (!term) {
        return orders;
      }

      return orders.filter(
        order => {
          const productName =
            order.product?.name ??
            '';

          const productCode =
            order.product?.code ??
            '';

          return (
            String(
              order.id
            ).includes(term) ||

            productName
              .toLowerCase()
              .includes(term) ||

            productCode
              .toLowerCase()
              .includes(term)
          );
        }
      );
    }, [
      orders,
      search,
    ]);

  /*
   * ========================================================
   * INDICADORES
   * ========================================================
   */
  const plannedCount =
    orders.filter(
      order =>
        normalizeStatus(
          order.status
        ) === 1
    ).length;

  const productionCount =
    orders.filter(
      order =>
        normalizeStatus(
          order.status
        ) === 2
    ).length;

  const completedCount =
    orders.filter(
      order =>
        normalizeStatus(
          order.status
        ) === 3
    ).length;

  /*
   * Inclui status Delayed e Ordens
   * cujo prazo já venceu.
   */
  const delayedCount =
    orders.filter(
      order =>
        normalizeStatus(
          order.status
        ) === 4 ||
        isOverdue(order)
    ).length;

  /*
   * ========================================================
   * LOADING
   * ========================================================
   */
  if (loading) {
    return (
      <div className="container-fluid py-4">

        <div className="text-center py-5">

          <div
            className="spinner-border"
            role="status"
          />

          <p className="text-muted mt-3">
            Carregando Ordens de Produção...
          </p>

        </div>

      </div>
    );
  }

  return (
    <div className="container-fluid py-4">

      {/* CABEÇALHO */}
      <div className="mb-4">

        <h2 className="fw-bold mb-1">

          <ClipboardList
            size={28}
            className="me-2"
          />

          Ordens de Produção

        </h2>

        <p className="text-muted mb-0">
          Acompanhe o ciclo completo das Ordens geradas pelo Planejamento.
        </p>

      </div>

      {/* ERRO */}
      {error && (
        <div className="alert alert-danger">

          <AlertCircle
            size={18}
            className="me-2"
          />

          {error}

        </div>
      )}

      {/* INDICADORES */}
      <div className="row row-cols-1 row-cols-md-2 row-cols-xl-5 g-3 mb-4">

        <div className="col">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">

              <small className="text-muted">
                Total
              </small>

              <h3 className="fw-bold mb-0">
                {orders.length}
              </h3>

              <small className="text-muted">
                ordens cadastradas
              </small>

            </div>
          </div>
        </div>

        <div className="col">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">

              <small className="text-muted">
                Planejadas
              </small>

              <h3 className="fw-bold text-primary mb-0">
                {plannedCount}
              </h3>

              <small className="text-muted">
                aguardando produção
              </small>

            </div>
          </div>
        </div>

        <div className="col">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">

              <small className="text-muted">
                Em Produção
              </small>

              <h3 className="fw-bold text-warning mb-0">
                {productionCount}
              </h3>

              <small className="text-muted">
                em execução
              </small>

            </div>
          </div>
        </div>

        <div className="col">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">

              <small className="text-muted">
                Concluídas
              </small>

              <h3 className="fw-bold text-success mb-0">
                {completedCount}
              </h3>

              <small className="text-muted">
                produção finalizada
              </small>

            </div>
          </div>
        </div>

        <div className="col">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">

              <small className="text-muted">
                Atrasadas
              </small>

              <h3 className="fw-bold text-danger mb-0">
                {delayedCount}
              </h3>

              <small className="text-muted">
                prazo vencido
              </small>

            </div>
          </div>
        </div>

      </div>

      {/* LISTA */}
      <div className="card border-0 shadow-sm">

        <div className="card-header bg-white border-0 py-3">

          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">

            <div>
              <h5 className="fw-semibold mb-0">
                Lista de Ordens
              </h5>

              <small className="text-muted">
                Controle do andamento da produção.
              </small>
            </div>

            <div
              className="input-group"
              style={{
                maxWidth:
                  '320px',
              }}
            >

              <span className="input-group-text bg-white">
                <Search size={17} />
              </span>

              <input
                type="text"
                className="form-control"
                placeholder="Buscar ordem ou produto..."
                value={search}
                onChange={
                  event =>
                    setSearch(
                      event.target.value
                    )
                }
              />

            </div>

          </div>

        </div>

        <div className="card-body p-0">

          {filteredOrders.length === 0 ? (

            <div className="text-center py-5">

              <ClipboardList
                size={42}
                className="text-muted mb-3"
              />

              <h5>
                Nenhuma Ordem de Produção
              </h5>

              <p className="text-muted">
                Execute um Planejamento para gerar uma Ordem.
              </p>

            </div>

          ) : (

            <div className="table-responsive">

              <table className="table table-hover align-middle mb-0">

                <thead className="table-light">

                  <tr>
                    <th>Ordem</th>
                    <th>Produto</th>
                    <th>Quantidade</th>
                    <th>Prazo</th>
                    <th>Status</th>
                    <th className="text-end">
                      Ações
                    </th>
                  </tr>

                </thead>

                <tbody>

                  {filteredOrders.map(
                    order => {
                      const statusInfo =
                        getStatusInfo(
                          order.status
                        );

                      const nextAction =
                        getNextAction(
                          order
                        );

                      const overdue =
                        isOverdue(
                          order
                        );

                      return (
                        <tr key={order.id}>

                          <td>
                            <strong>
                              #{order.id}
                            </strong>
                          </td>

                          <td>

                            <div className="d-flex align-items-center gap-2">

                              <Package
                                size={17}
                                className="text-primary"
                              />

                              <div>

                                <div className="fw-semibold">

                                  {order.product
                                    ?.name ??
                                    `Produto #${order.productId}`}

                                </div>

                                <small className="text-muted">

                                  {order.product
                                    ?.code ??
                                    ''}

                                </small>

                              </div>

                            </div>

                          </td>

                          <td>
                            <strong>
                              {order.quantity}
                            </strong>
                          </td>

                          <td>

                            <CalendarDays
                              size={16}
                              className="me-1 text-muted"
                            />

                            {formatDate(
                              order.dueDate
                            )}

                            {overdue && (
                              <div className="mt-1">

                                <span className="badge bg-danger-subtle text-danger">

                                  <AlertTriangle
                                    size={12}
                                    className="me-1"
                                  />

                                  Prazo vencido

                                </span>

                              </div>
                            )}

                          </td>

                          <td>

                            <span
                              className={`badge ${statusInfo.className}`}
                            >
                              {statusInfo.label}
                            </span>

                          </td>

                          <td className="text-end">

                            <div className="d-flex justify-content-end gap-2">

                              {nextAction && (

                                <button
                                  type="button"
                                  className={`btn btn-sm ${nextAction.className}`}
                                  disabled={
                                    updatingId ===
                                    order.id
                                  }
                                  onClick={() =>
                                    handleStatusChange(
                                      order,
                                      nextAction.nextStatus
                                    )
                                  }
                                >

                                  <PlayCircle
                                    size={15}
                                    className="me-1"
                                  />

                                  {updatingId ===
                                  order.id
                                    ? 'Atualizando...'
                                    : nextAction.label}

                                </button>

                              )}

                              {normalizeStatus(
                                order.status
                              ) === 3 && (

                                <span className="text-success small fw-semibold">

                                  <CheckCircle2
                                    size={16}
                                    className="me-1"
                                  />

                                  Finalizada

                                </span>

                              )}

                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                title="Excluir Ordem"
                                onClick={() =>
                                  handleDelete(
                                    order
                                  )
                                }
                              >

                                <Trash2
                                  size={16}
                                />

                              </button>

                            </div>

                          </td>

                        </tr>
                      );
                    }
                  )}

                </tbody>

              </table>

            </div>

          )}

        </div>

      </div>

      {/* FLUXO */}
      <div className="card border-0 shadow-sm mt-4">

        <div className="card-body">

          <div className="d-flex align-items-center gap-3">

            <Factory
              size={28}
              className="text-primary"
            />

            <div>

              <h6 className="fw-bold mb-1">
                Fluxo de Produção
              </h6>

              <small className="text-muted">

                Planejamento
                {' → '}
                Ordem
                {' → '}
                Programação
                {' → '}
                Em Produção
                {' → '}
                Conclusão

              </small>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

export default ProductionOrders;