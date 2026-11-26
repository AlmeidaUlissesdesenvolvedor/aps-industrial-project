import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import axios from 'axios';

import {
  AlertTriangle,
  CalendarClock,
  CalendarDays,
  Clock3,
  Factory,
  Package,
  Play,
  Search,
  Trash2,
  Wrench,
} from 'lucide-react';

import {
  createSchedule,
  deleteSchedule,
  getScheduleMachineOperations,
  getScheduleMachines,
  getScheduleOperations,
  getScheduleOrders,
  getSchedules,
} from '../services/scheduleService';

import type {
  ProductionSchedule,
  ScheduleMachine,
  ScheduleMachineOperation,
  ScheduleOperation,
  ScheduleOrder,
} from '../services/scheduleService';

/*
 * ============================================================
 * PROGRAMAÇÃO DA PRODUÇÃO
 * ============================================================
 *
 * Fluxo:
 *
 * Ordem
 *   ↓
 * Operação
 *   ↓
 * Máquina compatível
 *   ↓
 * Início
 *   ↓
 * Fim
 *   ↓
 * Schedule
 */
const Schedules = () => {
  /*
   * Dados carregados da API.
   */
  const [
    schedules,
    setSchedules,
  ] = useState<ProductionSchedule[]>([]);

  const [
    orders,
    setOrders,
  ] = useState<ScheduleOrder[]>([]);

  const [
    operations,
    setOperations,
  ] = useState<ScheduleOperation[]>([]);

  const [
    machines,
    setMachines,
  ] = useState<ScheduleMachine[]>([]);

  const [
    machineOperations,
    setMachineOperations,
  ] = useState<ScheduleMachineOperation[]>([]);

  /*
   * Campos do formulário.
   */
  const [
    orderId,
    setOrderId,
  ] = useState<number>(0);

  const [
    operationId,
    setOperationId,
  ] = useState<number>(0);

  const [
    machineId,
    setMachineId,
  ] = useState<number>(0);

  const [
    start,
    setStart,
  ] = useState<string>('');

  const [
    end,
    setEnd,
  ] = useState<string>('');

  /*
   * Estados visuais.
   */
  const [
    loading,
    setLoading,
  ] = useState<boolean>(true);

  const [
    saving,
    setSaving,
  ] = useState<boolean>(false);

  const [
    error,
    setError,
  ] = useState<string>('');

  const [
    search,
    setSearch,
  ] = useState<string>('');

  /*
   * ========================================================
   * CARREGAMENTO INICIAL
   * ========================================================
   */
  useEffect(() => {
    loadData();
  }, []);

  /*
   * Carrega todos os dados necessários
   * para a página.
   */
  const loadData = async () => {
    try {
      setLoading(true);
      setError('');

      const [
        schedulesData,
        ordersData,
        operationsData,
        machinesData,
        machineOperationsData,
      ] = await Promise.all([
        getSchedules(),
        getScheduleOrders(),
        getScheduleOperations(),
        getScheduleMachines(),
        getScheduleMachineOperations(),
      ]);

      setSchedules(
        schedulesData
      );

      setOrders(
        ordersData
      );

      setOperations(
        operationsData
      );

      setMachines(
        machinesData
      );

      setMachineOperations(
        machineOperationsData
      );

      /*
       * Seleciona a primeira ordem automaticamente.
       */
      if (ordersData.length > 0) {
        setOrderId(
          ordersData[0].id
        );
      }
    } catch (error) {
      console.error(
        'Erro ao carregar programação:',
        error
      );

      setError(
        'Não foi possível carregar os dados da Programação.'
      );
    } finally {
      setLoading(false);
    }
  };

  /*
   * ========================================================
   * ORDEM SELECIONADA
   * ========================================================
   */
  const selectedOrder =
    useMemo(
      () =>
        orders.find(
          order =>
            order.id === orderId
        ),
      [
        orders,
        orderId,
      ]
    );

  /*
   * ========================================================
   * OPERAÇÕES DO PRODUTO
   * ========================================================
   *
   * Mostra somente operações pertencentes
   * ao produto da Ordem selecionada.
   */
  const availableOperations =
    useMemo(() => {
      if (!selectedOrder) {
        return [];
      }

      return operations.filter(
        operation =>
          operation.productId ===
          selectedOrder.productId
      );
    }, [
      selectedOrder,
      operations,
    ]);

  /*
   * Quando a Ordem muda, selecionamos
   * automaticamente a primeira operação
   * pertencente ao produto.
   */
  useEffect(() => {
    if (
      availableOperations.length >
      0
    ) {
      setOperationId(
        availableOperations[0].id
      );
    } else {
      setOperationId(0);
      setMachineId(0);
    }
  }, [
    orderId,
    availableOperations,
  ]);

  /*
   * ========================================================
   * MÁQUINAS COMPATÍVEIS
   * ========================================================
   */
  const compatibleMachines =
    useMemo(() => {
      if (!operationId) {
        return [];
      }

      const compatibleIds =
        machineOperations
          .filter(
            relation =>
              relation.operationId ===
              operationId
          )
          .map(
            relation =>
              relation.machineId
          );

      return machines.filter(
        machine =>
          compatibleIds.includes(
            machine.id
          )
      );
    }, [
      operationId,
      machineOperations,
      machines,
    ]);

  /*
   * Ao trocar a operação,
   * selecionamos automaticamente
   * a primeira máquina compatível.
   */
  useEffect(() => {
    if (
      compatibleMachines.length >
      0
    ) {
      setMachineId(
        compatibleMachines[0].id
      );
    } else {
      setMachineId(0);
    }
  }, [
    operationId,
    compatibleMachines,
  ]);

  /*
   * ========================================================
   * CALCULAR FIM AUTOMATICAMENTE
   * ========================================================
   *
   * Quando o usuário informa o início,
   * usamos a duração da operação para
   * sugerir o horário final.
   */
  useEffect(() => {
    if (
      !start ||
      !operationId
    ) {
      return;
    }

    const operation =
      operations.find(
        item =>
          item.id === operationId
      );

    if (!operation) {
      return;
    }

    const startDate =
      new Date(start);

    /*
     * Duration é interpretada como minutos.
     */
    startDate.setMinutes(
      startDate.getMinutes() +
        Number(
          operation.duration
        )
    );

    /*
     * Converte para formato aceito
     * pelo input datetime-local.
     */
    const year =
      startDate.getFullYear();

    const month =
      String(
        startDate.getMonth() + 1
      ).padStart(
        2,
        '0'
      );

    const day =
      String(
        startDate.getDate()
      ).padStart(
        2,
        '0'
      );

    const hours =
      String(
        startDate.getHours()
      ).padStart(
        2,
        '0'
      );

    const minutes =
      String(
        startDate.getMinutes()
      ).padStart(
        2,
        '0'
      );

    setEnd(
      `${year}-${month}-${day}T${hours}:${minutes}`
    );
  }, [
    start,
    operationId,
    operations,
  ]);

  /*
   * ========================================================
   * CRIAR PROGRAMAÇÃO
   * ========================================================
   */
  const handleCreateSchedule =
    async () => {
      setError('');

      if (!orderId) {
        setError(
          'Selecione uma Ordem de Produção.'
        );

        return;
      }

      if (!operationId) {
        setError(
          'Selecione uma operação.'
        );

        return;
      }

      if (!machineId) {
        setError(
          'Nenhuma máquina compatível foi encontrada.'
        );

        return;
      }

      if (
        !start ||
        !end
      ) {
        setError(
          'Informe o horário inicial e final.'
        );

        return;
      }

      try {
        setSaving(true);

        await createSchedule({
          orderId,
          operationId,
          machineId,

          /*
           * datetime-local não contém timezone.
           * O backend aceita o valor ISO local.
           */
          start,
          end,
        });

        /*
         * Atualiza a listagem depois de salvar.
         */
        const updatedSchedules =
          await getSchedules();

        setSchedules(
          updatedSchedules
        );

        /*
         * Limpa os horários para permitir
         * a próxima programação.
         */
        setStart('');
        setEnd('');
      } catch (error) {
        console.error(
          'Erro ao criar programação:',
          error
        );

        if (
          axios.isAxiosError(
            error
          )
        ) {
          const responseData =
            error.response?.data;

          if (
            typeof responseData ===
            'string'
          ) {
            setError(
              responseData
            );
          } else {
            setError(
              responseData?.message ??
                responseData?.title ??
                'Não foi possível criar a programação.'
            );
          }
        } else {
          setError(
            'Não foi possível criar a programação.'
          );
        }
      } finally {
        setSaving(false);
      }
    };

  /*
   * ========================================================
   * EXCLUIR PROGRAMAÇÃO
   * ========================================================
   */
  const handleDelete = async (
    schedule: ProductionSchedule
  ) => {
    const confirmed =
      window.confirm(
        `Deseja excluir a programação #${schedule.id}?`
      );

    if (!confirmed) {
      return;
    }

    try {
      await deleteSchedule(
        schedule.id
      );

      setSchedules(
        current =>
          current.filter(
            item =>
              item.id !==
              schedule.id
          )
      );
    } catch (error) {
      console.error(
        'Erro ao excluir programação:',
        error
      );

      alert(
        'Não foi possível excluir a programação.'
      );
    }
  };

  /*
   * ========================================================
   * FORMATAÇÃO DE DATA
   * ========================================================
   */
  const formatDateTime = (
    value: string
  ) => {
    if (!value) {
      return '-';
    }

    return new Intl.DateTimeFormat(
      'pt-BR',
      {
        dateStyle: 'short',
        timeStyle: 'short',
      }
    ).format(
      new Date(value)
    );
  };

  /*
   * ========================================================
   * PESQUISA
   * ========================================================
   */
  const filteredSchedules =
    useMemo(() => {
      const term =
        search
          .trim()
          .toLowerCase();

      if (!term) {
        return schedules;
      }

      return schedules.filter(
        schedule => {
          const product =
            schedule.order
              ?.product?.name ??
            '';

          const operation =
            schedule.operation
              ?.name ??
            '';

          const machine =
            schedule.machine
              ?.name ??
            '';

          return (
            String(
              schedule.orderId
            ).includes(term) ||
            product
              .toLowerCase()
              .includes(term) ||
            operation
              .toLowerCase()
              .includes(term) ||
            machine
              .toLowerCase()
              .includes(term)
          );
        }
      );
    }, [
      schedules,
      search,
    ]);

  if (loading) {
    return (
      <div className="container-fluid py-4">

        <div className="text-center py-5">

          <div
            className="spinner-border"
            role="status"
          />

          <p className="text-muted mt-3">
            Carregando Programação...
          </p>

        </div>

      </div>
    );
  }

  return (
    <div className="container-fluid py-4">

      {/* ==================================================
          CABEÇALHO
         ================================================== */}
      <div className="mb-4">

        <h2 className="fw-bold mb-1">

          <CalendarClock
            size={28}
            className="me-2"
          />

          Programação da Produção

        </h2>

        <p className="text-muted mb-0">
          Organize operações por Ordem,
          máquina, data e horário.
        </p>

      </div>

      {/* ==================================================
          FORMULÁRIO
         ================================================== */}
      <div className="card border-0 shadow-sm mb-4">

        <div className="card-header bg-white border-0 py-3">

          <h5 className="fw-semibold mb-0">
            Nova Programação
          </h5>

        </div>

        <div className="card-body">

          {error && (
            <div className="alert alert-danger">

              <AlertTriangle
                size={18}
                className="me-2"
              />

              {error}

            </div>
          )}

          <div className="row g-3">

            {/* Ordem */}
            <div className="col-lg-4">

              <label className="form-label fw-semibold">
                Ordem de Produção
              </label>

              <select
                className="form-select"
                value={orderId}
                onChange={event =>
                  setOrderId(
                    Number(
                      event.target.value
                    )
                  )
                }
              >

                {orders.map(
                  order => (
                    <option
                      key={order.id}
                      value={order.id}
                    >
                      #{order.id} -{' '}
                      {order.product
                        ?.name ??
                        `Produto ${order.productId}`}
                    </option>
                  )
                )}

              </select>

            </div>

            {/* Operação */}
            <div className="col-lg-4">

              <label className="form-label fw-semibold">
                Operação
              </label>

              <select
                className="form-select"
                value={operationId}
                onChange={event =>
                  setOperationId(
                    Number(
                      event.target.value
                    )
                  )
                }
              >

                {availableOperations
                  .length === 0 ? (
                  <option value={0}>
                    Nenhuma operação disponível
                  </option>
                ) : (
                  availableOperations.map(
                    operation => (
                      <option
                        key={
                          operation.id
                        }
                        value={
                          operation.id
                        }
                      >
                        {operation.name}
                        {' - '}
                        {operation.duration}
                        {' min'}
                      </option>
                    )
                  )
                )}

              </select>

            </div>

            {/* Máquina */}
            <div className="col-lg-4">

              <label className="form-label fw-semibold">
                Máquina
              </label>

              <select
                className="form-select"
                value={machineId}
                onChange={event =>
                  setMachineId(
                    Number(
                      event.target.value
                    )
                  )
                }
              >

                {compatibleMachines
                  .length === 0 ? (
                  <option value={0}>
                    Nenhuma máquina compatível
                  </option>
                ) : (
                  compatibleMachines.map(
                    machine => (
                      <option
                        key={
                          machine.id
                        }
                        value={
                          machine.id
                        }
                      >
                        {machine.code}
                        {' - '}
                        {machine.name}
                      </option>
                    )
                  )
                )}

              </select>

            </div>

            {/* Início */}
            <div className="col-lg-6">

              <label className="form-label fw-semibold">
                Início
              </label>

              <input
                type="datetime-local"
                className="form-control"
                value={start}
                onChange={event =>
                  setStart(
                    event.target.value
                  )
                }
              />

            </div>

            {/* Fim */}
            <div className="col-lg-6">

              <label className="form-label fw-semibold">
                Fim
              </label>

              <input
                type="datetime-local"
                className="form-control"
                value={end}
                onChange={event =>
                  setEnd(
                    event.target.value
                  )
                }
              />

              <small className="text-muted">
                Calculado automaticamente pela duração da operação.
              </small>

            </div>

          </div>

          <div className="d-flex justify-content-end mt-4">

            <button
              type="button"
              className="btn btn-primary px-4"
              disabled={
                saving ||
                !orderId ||
                !operationId ||
                !machineId
              }
              onClick={
                handleCreateSchedule
              }
            >

              <Play
                size={17}
                className="me-2"
              />

              {saving
                ? 'Programando...'
                : 'Programar Operação'}

            </button>

          </div>

        </div>

      </div>

      {/* ==================================================
          LISTAGEM
         ================================================== */}
      <div className="card border-0 shadow-sm">

        <div className="card-header bg-white border-0 py-3">

          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">

            <div>

              <h5 className="fw-semibold mb-0">
                Programações
              </h5>

              <small className="text-muted">
                {schedules.length}{' '}
                operação(ões) programada(s)
              </small>

            </div>

            <div
              className="input-group"
              style={{
                maxWidth: '320px',
              }}
            >

              <span className="input-group-text bg-white">
                <Search size={17} />
              </span>

              <input
                type="text"
                className="form-control"
                placeholder="Buscar programação..."
                value={search}
                onChange={event =>
                  setSearch(
                    event.target.value
                  )
                }
              />

            </div>

          </div>

        </div>

        <div className="card-body p-0">

          {filteredSchedules.length ===
          0 ? (

            <div className="text-center py-5">

              <CalendarDays
                size={42}
                className="text-muted mb-3"
              />

              <h5>
                Nenhuma programação
              </h5>

              <p className="text-muted mb-0">
                Programe uma operação utilizando
                o formulário acima.
              </p>

            </div>

          ) : (

            <div className="table-responsive">

              <table className="table table-hover align-middle mb-0">

                <thead className="table-light">

                  <tr>
                    <th>Ordem</th>
                    <th>Produto</th>
                    <th>Operação</th>
                    <th>Máquina</th>
                    <th>Início</th>
                    <th>Fim</th>
                    <th className="text-end">
                      Ações
                    </th>
                  </tr>

                </thead>

                <tbody>

                  {filteredSchedules.map(
                    schedule => (
                      <tr
                        key={
                          schedule.id
                        }
                      >

                        <td>
                          <strong>
                            #
                            {
                              schedule.orderId
                            }
                          </strong>
                        </td>

                        <td>

                          <Package
                            size={16}
                            className="me-1 text-primary"
                          />

                          {schedule.order
                            ?.product
                            ?.name ??
                            '-'}

                        </td>

                        <td>

                          <Wrench
                            size={16}
                            className="me-1"
                          />

                          {schedule.operation
                            ?.name ??
                            '-'}

                        </td>

                        <td>

                          <Factory
                            size={16}
                            className="me-1"
                          />

                          {schedule.machine
                            ?.code ??
                            ''}

                          {' - '}

                          {schedule.machine
                            ?.name ??
                            '-'}

                        </td>

                        <td>
                          <Clock3
                            size={15}
                            className="me-1 text-muted"
                          />

                          {formatDateTime(
                            schedule.start
                          )}
                        </td>

                        <td>
                          {formatDateTime(
                            schedule.end
                          )}
                        </td>

                        <td className="text-end">

                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            title="Excluir programação"
                            onClick={() =>
                              handleDelete(
                                schedule
                              )
                            }
                          >
                            <Trash2
                              size={16}
                            />
                          </button>

                        </td>

                      </tr>
                    )
                  )}

                </tbody>

              </table>

            </div>

          )}

        </div>

      </div>

    </div>
  );
};

export default Schedules;