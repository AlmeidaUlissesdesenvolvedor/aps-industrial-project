import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  Activity,
  ExternalLink,
  Factory,
  Play,
  RefreshCw,
  RotateCcw,
  TriangleAlert,
  Wrench,
} from 'lucide-react';

import {
  useNavigate,
} from 'react-router-dom';

import api from '../services/api';

import {
  getGraph,
} from '../services/graphService';

import type {
  GraphData,
} from '../services/graphService';

import MaintenancePanel from './MaintenancePanel';

/*
 * ============================================================
 * MAPA / SIMULADOR VISUAL DA FÁBRICA
 * ============================================================
 *
 * Máquina = vértice
 * Conexão = aresta
 *
 * Verde    = disponível
 * Amarelo  = em produção
 * Vermelho = falha
 * Azul     = manutenção
 *
 * A simulação visual NÃO altera o banco.
 * Os dados reais continuam vindo da API.
 */

interface FactoryMachine {
  id: number;
  code: string;
  name: string;
  status:
    number | string;
  capacity: number;
}

interface FactorySchedule {
  id: number;
  orderId: number;
  machineId: number;
  operationId: number;

  operation?: {
    id: number;
    name: string;
    duration: number;
  };

  order?: {
    id: number;

    status:
      number | string;

    product?: {
      id: number;
      code: string;
      name: string;
    };
  };
}

interface PositionedMachine {
  id: number;
  x: number;
  y: number;
}

interface MachineVisualState {
  label: string;
  background: string;
  border: string;
  statusColor: string;
  active: boolean;
  description?: string;
}

const FactoryMap = () => {
  const navigate =
    useNavigate();

  /* ========================================================
   * DADOS DA API
   * ======================================================== */

  const [
    graph,
    setGraph,
  ] =
    useState<GraphData>({
      vertices: [],
      edges: [],
    });

  const [
    machines,
    setMachines,
  ] =
    useState<
      FactoryMachine[]
    >([]);

  const [
    schedules,
    setSchedules,
  ] =
    useState<
      FactorySchedule[]
    >([]);

  const [
    loading,
    setLoading,
  ] =
    useState(true);

  const [
    error,
    setError,
  ] =
    useState('');

  /* ========================================================
   * ESTADOS DA SIMULAÇÃO
   * ======================================================== */

  const [
    flowRunning,
    setFlowRunning,
  ] =
    useState(false);

  const [
    simulationStep,
    setSimulationStep,
  ] =
    useState(0);

  const [
    selectedSimulationMachine,
    setSelectedSimulationMachine,
  ] =
    useState(0);

  const [
    failedMachineId,
    setFailedMachineId,
  ] =
    useState<
      number | null
    >(null);

  const [
    maintenanceMachineId,
    setMaintenanceMachineId,
  ] =
    useState<
      number | null
    >(null);

  /* ========================================================
   * NORMALIZA STATUS DAS ORDENS
   *
   * Created      = 0
   * Planned      = 1
   * InProduction = 2
   * Completed    = 3
   * Delayed      = 4
   * ======================================================== */

  const normalizeOrderStatus = (
    status:
      | number
      | string
      | undefined
  ) => {
    if (
      typeof status ===
      'number'
    ) {
      return status;
    }

    if (!status) {
      return -1;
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

  /* ========================================================
   * CARREGA GRAFO, MÁQUINAS E PROGRAMAÇÕES
   * ======================================================== */

  const loadFactoryMap =
    async () => {
      try {
        setLoading(
          true
        );

        setError('');

        const [
          graphData,
          machinesResponse,
          schedulesResponse,
        ] =
          await Promise.all([
            getGraph(),

            api.get(
              '/machines'
            ),

            api.get(
              '/schedules'
            ),
          ]);

        setGraph(
          graphData
        );

        const machineList:
          FactoryMachine[] =
          machinesResponse.data;

        setMachines(
          machineList
        );

        setSchedules(
          schedulesResponse.data
        );

        if (
          machineList.length >
            0 &&
          selectedSimulationMachine ===
            0
        ) {
          setSelectedSimulationMachine(
            machineList[0].id
          );
        }
      } catch (
        loadError
      ) {
        console.error(
          'Erro ao carregar mapa:',
          loadError
        );

        setError(
          'Não foi possível carregar o mapa da fábrica.'
        );
      } finally {
        setLoading(
          false
        );
      }
    };

  useEffect(() => {
    loadFactoryMap();
  }, []);

  /* ========================================================
   * PRODUÇÃO REAL
   *
   * Considera ativa a máquina cuja Ordem está Em Produção.
   * ======================================================== */

  const activeSchedules =
    useMemo(
      () =>
        schedules.filter(
          schedule =>
            normalizeOrderStatus(
              schedule.order
                ?.status
            ) === 2
        ),

      [
        schedules,
      ]
    );

  /* ========================================================
   * FLUXO ANIMADO
   * ======================================================== */

  useEffect(() => {
    if (
      !flowRunning ||
      graph.vertices
        .length === 0
    ) {
      return;
    }

    const interval =
      window.setInterval(
        () => {
          setSimulationStep(
            current =>
              (
                current +
                1
              ) %
              graph.vertices
                .length
          );
        },

        1800
      );

    return () =>
      window.clearInterval(
        interval
      );
  }, [
    flowRunning,
    graph.vertices.length,
  ]);

  const simulatedMachineId =
    flowRunning &&
    graph.vertices.length >
      0
      ? graph.vertices[
          simulationStep %
            graph.vertices
              .length
        ]?.id
      : null;

  /* ========================================================
   * POSICIONAMENTO AUTOMÁTICO NO SVG
   * ======================================================== */

  const positions =
    useMemo<
      PositionedMachine[]
    >(() => {
      const total =
        graph.vertices.length;

      if (
        total === 0
      ) {
        return [];
      }

      if (
        total === 1
      ) {
        return [
          {
            id:
              graph.vertices[0]
                .id,

            x: 400,
            y: 210,
          },
        ];
      }

      const centerX =
        400;

      const centerY =
        210;

      const radiusX =
        275;

      const radiusY =
        135;

      return graph.vertices.map(
        (
          vertex,
          index
        ) => {
          const angle =
            Math.PI +
            (
              2 *
              Math.PI *
              index
            ) /
              total;

          return {
            id:
              vertex.id,

            x:
              centerX +
              radiusX *
                Math.cos(
                  angle
                ),

            y:
              centerY +
              radiusY *
                Math.sin(
                  angle
                ),
          };
        }
      );
    }, [
      graph.vertices,
    ]);

  const getPosition = (
    machineId: number
  ) =>
    positions.find(
      position =>
        position.id ===
        machineId
    );

  const getMachine = (
    machineId: number
  ) =>
    machines.find(
      machine =>
        machine.id ===
        machineId
    );

  const getActiveSchedule = (
    machineId: number
  ) =>
    activeSchedules.find(
      schedule =>
        schedule.machineId ===
        machineId
    );

  /* ========================================================
   * ESTADO VISUAL DA MÁQUINA
   *
   * IMPORTANTE:
   * manutenção tem prioridade visual sobre falha.
   * ======================================================== */

  const getMachineState = (
    machineId: number
  ): MachineVisualState => {
    /*
     * 1. EM MANUTENÇÃO
     */
    if (
      maintenanceMachineId ===
      machineId
    ) {
      return {
        label:
          'EM MANUTENÇÃO',

        background:
          '#eff6ff',

        border:
          '#3b82f6',

        statusColor:
          '#2563eb',

        active:
          true,

        description:
          'Atendimento em execução',
      };
    }

    /*
     * 2. FALHA
     */
    if (
      failedMachineId ===
      machineId
    ) {
      return {
        label:
          'FALHA',

        background:
          '#fef2f2',

        border:
          '#ef4444',

        statusColor:
          '#dc2626',

        active:
          true,

        description:
          'Equipamento indisponível',
      };
    }

    /*
     * 3. PRODUÇÃO REAL
     */
    const activeSchedule =
      getActiveSchedule(
        machineId
      );

    if (
      activeSchedule
    ) {
      return {
        label:
          'EM PRODUÇÃO',

        background:
          '#fff7ed',

        border:
          '#f59e0b',

        statusColor:
          '#d97706',

        active:
          true,

        description:
          activeSchedule
            .operation
            ?.name
            ? `${activeSchedule.operation.name} • Ordem #${activeSchedule.orderId}`
            : `Ordem #${activeSchedule.orderId}`,
      };
    }

    /*
     * 4. PRODUÇÃO SIMULADA
     */
    if (
      simulatedMachineId ===
      machineId
    ) {
      return {
        label:
          'EM PRODUÇÃO',

        background:
          '#fff7ed',

        border:
          '#f59e0b',

        statusColor:
          '#d97706',

        active:
          true,

        description:
          'Fluxo produtivo simulado',
      };
    }

    /*
     * 5. STATUS REAL DA MÁQUINA
     */
    const machine =
      getMachine(
        machineId
      );

    const machineStatus =
      typeof machine
        ?.status ===
      'string'
        ? machine.status
            .toLowerCase()
        : machine
            ?.status;

    const available =
      machineStatus ===
        0 ||
      machineStatus ===
        'available';

    if (
      available
    ) {
      return {
        label:
          'DISPONÍVEL',

        background:
          '#f0fdf4',

        border:
          '#22c55e',

        statusColor:
          '#16a34a',

        active:
          false,
      };
    }

    return {
      label:
        'INDISPONÍVEL',

      background:
        '#fef2f2',

      border:
        '#ef4444',

      statusColor:
        '#dc2626',

      active:
        false,
    };
  };

  /* ========================================================
   * COORDENADAS DAS CONEXÕES
   * ======================================================== */

  const getEdgeCoordinates = (
    fromMachineId: number,
    toMachineId: number
  ) => {
    const source =
      getPosition(
        fromMachineId
      );

    const target =
      getPosition(
        toMachineId
      );

    if (
      !source ||
      !target
    ) {
      return null;
    }

    const dx =
      target.x -
      source.x;

    const dy =
      target.y -
      source.y;

    const distance =
      Math.sqrt(
        dx * dx +
          dy * dy
      );

    if (
      distance === 0
    ) {
      return null;
    }

    const offset =
      82;

    const ux =
      dx /
      distance;

    const uy =
      dy /
      distance;

    return {
      x1:
        source.x +
        ux * offset,

      y1:
        source.y +
        uy * offset,

      x2:
        target.x -
        ux * offset,

      y2:
        target.y -
        uy * offset,

      labelX:
        (
          source.x +
          target.x
        ) /
        2,

      labelY:
        (
          source.y +
          target.y
        ) /
        2,
    };
  };

  /* ========================================================
   * CONTROLES DA SIMULAÇÃO
   * ======================================================== */

  const startFlow =
    () => {
      setSimulationStep(
        0
      );

      setFlowRunning(
        true
      );
    };

  const stopFlow =
    () => {
      setFlowRunning(
        false
      );
    };

  const simulateFailure =
    () => {
      if (
        !selectedSimulationMachine
      ) {
        return;
      }

      setFailedMachineId(
        selectedSimulationMachine
      );

      /*
       * Se estava em manutenção,
       * remove o estado azul.
       */
      if (
        maintenanceMachineId ===
        selectedSimulationMachine
      ) {
        setMaintenanceMachineId(
          null
        );
      }
    };

  const simulateMaintenance =
    () => {
      if (
        !selectedSimulationMachine
      ) {
        return;
      }

      setMaintenanceMachineId(
        selectedSimulationMachine
      );

      /*
       * Uma máquina não deve ficar simultaneamente
       * em falha e manutenção.
       */
      if (
        failedMachineId ===
        selectedSimulationMachine
      ) {
        setFailedMachineId(
          null
        );
      }
    };

  /* ========================================================
   * SINCRONIZAÇÃO COM OS CHAMADOS
   * ======================================================== */

  /*
   * Quando o chamado muda para "Em Manutenção":
   *
   * 🔴 FALHA
   *    ↓
   * 🔵 EM MANUTENÇÃO
   */
  const handleMaintenanceStarted = (
    machineId: number
  ) => {
    /*
     * O simulador trabalha com uma ocorrência
     * principal por vez.
     */
    setFailedMachineId(
      null
    );

    setMaintenanceMachineId(
      machineId
    );

    /*
     * Uma máquina em manutenção não deve
     * continuar no fluxo animado.
     */
    setFlowRunning(
      false
    );
  };

  /*
   * Quando o chamado é concluído:
   *
   * 🔵 EM MANUTENÇÃO
   *       ↓
   * 🟢 STATUS REAL DA API
   */
  const handleMaintenanceCompleted = (
    machineId: number
  ) => {
    setMaintenanceMachineId(
      current =>
        current ===
        machineId
          ? null
          : current
    );

    setFailedMachineId(
      current =>
        current ===
        machineId
          ? null
          : current
    );
  };

  const resetSimulation =
    () => {
      setFlowRunning(
        false
      );

      setSimulationStep(
        0
      );

      setFailedMachineId(
        null
      );

      setMaintenanceMachineId(
        null
      );
    };

  /* ========================================================
   * LOADING
   * ======================================================== */

  if (
    loading
  ) {
    return (

      <div className="card border-0 shadow-sm mb-4">

        <div className="card-body text-center py-5">

          <div
            className="spinner-border spinner-border-sm"
            role="status"
          />

          <p className="text-muted mt-2 mb-0">
            Carregando mapa da fábrica...
          </p>

        </div>

      </div>

    );
  }

  /* ========================================================
   * ERRO
   * ======================================================== */

  if (
    error
  ) {
    return (

      <div className="card border-0 shadow-sm mb-4">

        <div className="card-body text-danger">

          <TriangleAlert
            size={18}
            className="me-2"
          />

          {error}

        </div>

      </div>

    );
  }

  return (

    <div className="card border-0 shadow-sm mb-4">

      {/* ==================================================
          CABEÇALHO
         ================================================== */}

      <div className="card-header bg-white border-0 py-3">

        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">

          <div>

            <h5 className="fw-bold mb-1">

              <Factory
                size={20}
                className="me-2 text-primary"
              />

              Mapa da Fábrica

            </h5>

            <small className="text-muted">
              Monitoramento visual das máquinas e do fluxo produtivo.
            </small>

          </div>

          <div className="d-flex gap-2">

            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              onClick={
                loadFactoryMap
              }
            >

              <RefreshCw
                size={15}
                className="me-1"
              />

              Atualizar

            </button>

            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              onClick={() =>
                navigate(
                  '/graph'
                )
              }
            >

              <ExternalLink
                size={15}
                className="me-1"
              />

              Abrir Grafo

            </button>

          </div>

        </div>

      </div>

      <div className="card-body">

        {/* ==================================================
            CONTROLES
           ================================================== */}

        <div className="border rounded p-3 mb-4">

          <div className="d-flex align-items-center gap-2 mb-3">

            <Activity
              size={19}
              className="text-primary"
            />

            <strong>
              Simulação da Fábrica
            </strong>

            <span className="badge bg-secondary-subtle text-secondary">
              Demonstração
            </span>

          </div>

          <div className="row g-2 align-items-end">

            <div className="col-lg-4">

              <label className="form-label small fw-semibold">
                Máquina para falha/manutenção
              </label>

              <select
                className="form-select form-select-sm"
                value={
                  selectedSimulationMachine
                }
                onChange={
                  event =>
                    setSelectedSimulationMachine(
                      Number(
                        event.target.value
                      )
                    )
                }
              >

                {machines.map(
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
                )}

              </select>

            </div>

            <div className="col-lg-auto">

              {!flowRunning ? (

                <button
                  type="button"
                  className="btn btn-sm btn-warning"
                  onClick={
                    startFlow
                  }
                >

                  <Play
                    size={15}
                    className="me-1"
                  />

                  Iniciar fluxo

                </button>

              ) : (

                <button
                  type="button"
                  className="btn btn-sm btn-outline-warning"
                  onClick={
                    stopFlow
                  }
                >
                  Pausar fluxo
                </button>

              )}

            </div>

            <div className="col-lg-auto">

              <button
                type="button"
                className="btn btn-sm btn-outline-danger"
                onClick={
                  simulateFailure
                }
              >

                <TriangleAlert
                  size={15}
                  className="me-1"
                />

                Simular falha

              </button>

            </div>

            <div className="col-lg-auto">

              <button
                type="button"
                className="btn btn-sm btn-outline-primary"
                onClick={
                  simulateMaintenance
                }
              >

                <Wrench
                  size={15}
                  className="me-1"
                />

                Manutenção

              </button>

            </div>

            <div className="col-lg-auto">

              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={
                  resetSimulation
                }
              >

                <RotateCcw
                  size={15}
                  className="me-1"
                />

                Normalizar

              </button>

            </div>

          </div>

        </div>

        {/* ==================================================
            LEGENDA
           ================================================== */}

        <div className="d-flex flex-wrap gap-3 mb-3">

          {[
            [
              '#22c55e',
              'Disponível',
            ],

            [
              '#f59e0b',
              'Em produção',
            ],

            [
              '#ef4444',
              'Falha',
            ],

            [
              '#3b82f6',
              'Manutenção',
            ],
          ].map(
            (
              [
                color,
                label,
              ]
            ) => (

              <div
                className="d-flex align-items-center gap-2"
                key={
                  label
                }
              >

                <span
                  style={{
                    width:
                      10,

                    height:
                      10,

                    borderRadius:
                      '50%',

                    background:
                      color,
                  }}
                />

                <small>
                  {label}
                </small>

              </div>

            )
          )}

          <small className="text-muted ms-auto">

            {graph.vertices.length}
            {' máquinas • '}
            {graph.edges.length}
            {' conexões'}

          </small>

        </div>

        {/* ==================================================
            MAPA SVG
           ================================================== */}

        <div
          style={{
            overflowX:
              'auto',
          }}
        >

          <svg
            viewBox="0 0 800 420"
            width="100%"
            style={{
              minWidth:
                '680px',

              minHeight:
                '380px',

              background:
                '#f8fafc',

              border:
                '1px solid #e5e7eb',

              borderRadius:
                '12px',
            }}
          >

            <defs>

              <marker
                id="factory-arrow"
                markerWidth="10"
                markerHeight="10"
                refX="8"
                refY="3"
                orient="auto"
              >

                <path
                  d="M0,0 L0,6 L9,3 z"
                  fill="#64748b"
                />

              </marker>

            </defs>

            {/* ==================================================
                CONEXÕES
               ================================================== */}

            {graph.edges.map(
              edge => {
                const coordinates =
                  getEdgeCoordinates(
                    edge.fromMachineId,
                    edge.toMachineId
                  );

                if (
                  !coordinates
                ) {
                  return null;
                }

                const blocked =
                  failedMachineId ===
                    edge.fromMachineId ||
                  failedMachineId ===
                    edge.toMachineId;

                const maintenanceEdge =
                  maintenanceMachineId ===
                    edge.fromMachineId ||
                  maintenanceMachineId ===
                    edge.toMachineId;

                let stroke =
                  '#94a3b8';

                if (
                  flowRunning
                ) {
                  stroke =
                    '#f59e0b';
                }

                if (
                  maintenanceEdge
                ) {
                  stroke =
                    '#3b82f6';
                }

                if (
                  blocked
                ) {
                  stroke =
                    '#ef4444';
                }

                const motionPath =
                  `M ${coordinates.x1} ${coordinates.y1} ` +
                  `L ${coordinates.x2} ${coordinates.y2}`;

                return (

                  <g
                    key={
                      `${edge.fromMachineId}-${edge.toMachineId}-${edge.weight}`
                    }
                  >

                    <line
                      x1={
                        coordinates.x1
                      }

                      y1={
                        coordinates.y1
                      }

                      x2={
                        coordinates.x2
                      }

                      y2={
                        coordinates.y2
                      }

                      stroke={
                        stroke
                      }

                      strokeWidth={
                        flowRunning
                          ? 4
                          : 2.5
                      }

                      strokeDasharray={
                        blocked
                          ? '8 6'
                          : undefined
                      }

                      markerEnd="url(#factory-arrow)"
                    >

                      {flowRunning &&
                        !blocked &&
                        !maintenanceEdge && (

                        <animate
                          attributeName="stroke-dasharray"
                          values="2 10;10 2;2 10"
                          dur="1.2s"
                          repeatCount="indefinite"
                        />

                      )}

                    </line>

                    {/* PARTÍCULA DO FLUXO */}
                    {flowRunning &&
                      !blocked &&
                      !maintenanceEdge && (

                      <circle
                        r="5"
                        fill="#f59e0b"
                      >

                        <animateMotion
                          dur="1.7s"
                          repeatCount="indefinite"
                          path={
                            motionPath
                          }
                        />

                      </circle>

                    )}

                    {/* PESO DA CONEXÃO */}
                    <rect
                      x={
                        coordinates.labelX -
                        18
                      }

                      y={
                        coordinates.labelY -
                        13
                      }

                      width="36"
                      height="24"
                      rx="12"
                      fill="#ffffff"
                      stroke="#e2e8f0"
                    />

                    <text
                      x={
                        coordinates.labelX
                      }

                      y={
                        coordinates.labelY +
                        4
                      }

                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill="#475569"
                    >

                      {edge.weight}

                    </text>

                  </g>

                );
              }
            )}

            {/* ==================================================
                MÁQUINAS
               ================================================== */}

            {graph.vertices.map(
              vertex => {
                const position =
                  getPosition(
                    vertex.id
                  );

                if (
                  !position
                ) {
                  return null;
                }

                const machine =
                  getMachine(
                    vertex.id
                  );

                const state =
                  getMachineState(
                    vertex.id
                  );

                return (

                  <g
                    key={
                      vertex.id
                    }
                  >

                    {/* ONDA / PULSO */}
                    {state.active && (

                      <circle
                        cx={
                          position.x
                        }

                        cy={
                          position.y
                        }

                        r="48"
                        fill="none"
                        stroke={
                          state.statusColor
                        }

                        strokeWidth="2"
                      >

                        <animate
                          attributeName="r"
                          values="48;72;48"
                          dur="1.8s"
                          repeatCount="indefinite"
                        />

                        <animate
                          attributeName="opacity"
                          values="0.55;0;0.55"
                          dur="1.8s"
                          repeatCount="indefinite"
                        />

                      </circle>

                    )}

                    {/* SOMBRA */}
                    <rect
                      x={
                        position.x -
                        88
                      }

                      y={
                        position.y -
                        43
                      }

                      width="176"
                      height="96"
                      rx="13"
                      fill="#0f172a"
                      opacity="0.08"
                    />

                    {/* CARTÃO */}
                    <rect
                      x={
                        position.x -
                        88
                      }

                      y={
                        position.y -
                        48
                      }

                      width="176"
                      height="96"
                      rx="13"

                      fill={
                        state.background
                      }

                      stroke={
                        state.border
                      }

                      strokeWidth={
                        state.active
                          ? 3
                          : 2
                      }
                    />

                    {/* STATUS */}
                    <circle
                      cx={
                        position.x -
                        69
                      }

                      cy={
                        position.y -
                        29
                      }

                      r="5"

                      fill={
                        state.statusColor
                      }
                    />

                    <text
                      x={
                        position.x -
                        58
                      }

                      y={
                        position.y -
                        25
                      }

                      fontSize="9"
                      fontWeight="800"

                      fill={
                        state.statusColor
                      }
                    >

                      {state.label}

                    </text>

                    {/* CÓDIGO */}
                    <text
                      x={
                        position.x
                      }

                      y={
                        position.y +
                        1
                      }

                      textAnchor="middle"
                      fontSize="14"
                      fontWeight="800"
                      fill="#0f172a"
                    >

                      {machine?.code ??
                        `MAQ${vertex.id}`}

                    </text>

                    {/* NOME */}
                    <text
                      x={
                        position.x
                      }

                      y={
                        position.y +
                        19
                      }

                      textAnchor="middle"
                      fontSize="10"
                      fill="#475569"
                    >

                      {machine?.name ??
                        vertex.name}

                    </text>

                    {/* DESCRIÇÃO */}
                    {state.description && (

                      <text
                        x={
                          position.x
                        }

                        y={
                          position.y +
                          36
                        }

                        textAnchor="middle"
                        fontSize="8.5"
                        fontWeight="600"

                        fill={
                          state.statusColor
                        }
                      >

                        {state.description}

                      </text>

                    )}

                  </g>

                );
              }
            )}

          </svg>

        </div>

        {/* ==================================================
            RESUMO
           ================================================== */}

        <div className="row g-3 mt-2">

          <div className="col-md-3">

            <div className="border rounded p-3">

              <small className="text-muted">
                Fluxo
              </small>

              <div className="fw-bold">

                {flowRunning
                  ? 'Em execução'
                  : 'Parado'}

              </div>

            </div>

          </div>

          <div className="col-md-3">

            <div className="border rounded p-3">

              <small className="text-muted">
                Falhas
              </small>

              <div
                className={
                  failedMachineId
                    ? 'fw-bold text-danger'
                    : 'fw-bold text-success'
                }
              >

                {failedMachineId
                  ? '1 equipamento'
                  : 'Nenhuma'}

              </div>

            </div>

          </div>

          <div className="col-md-3">

            <div className="border rounded p-3">

              <small className="text-muted">
                Manutenção
              </small>

              <div className="fw-bold text-primary">

                {maintenanceMachineId
                  ? '1 equipamento'
                  : 'Nenhuma'}

              </div>

            </div>

          </div>

          <div className="col-md-3">

            <div className="border rounded p-3">

              <small className="text-muted">
                Produção real
              </small>

              <div className="fw-bold">

                {activeSchedules.length}
                {' máquina(s)'}

              </div>

            </div>

          </div>

        </div>

        {/* ==================================================
            CHAMADOS / MANUTENÇÃO
           ================================================== */}

        <MaintenancePanel
          failedMachine={
            failedMachineId
              ? getMachine(
                  failedMachineId
                ) ?? null
              : null
          }

          maintenanceMachine={
            maintenanceMachineId
              ? getMachine(
                  maintenanceMachineId
                ) ?? null
              : null
          }

          onMaintenanceStarted={
            handleMaintenanceStarted
          }

          onMaintenanceCompleted={
            handleMaintenanceCompleted
          }
        />

        {/* ==================================================
            ESTADO NORMAL
           ================================================== */}

        {!failedMachineId &&
          !maintenanceMachineId &&
          !flowRunning && (

          <div className="alert alert-success mt-3 mb-0">

            <strong>
              Fábrica operacional.
            </strong>

            {' '}

            Utilize os controles acima para demonstrar o APS.

          </div>

        )}

      </div>

    </div>

  );
};

export default FactoryMap;