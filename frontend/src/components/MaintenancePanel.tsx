import {
  useEffect,
  useState,
} from 'react';

import {
  CheckCircle2,
  ClipboardPlus,
  PlayCircle,
  TriangleAlert,
  Wrench,
  X,
} from 'lucide-react';

/*
 * ============================================================
 * TIPOS
 * ============================================================
 */

/*
 * Estrutura mínima da máquina recebida pelo FactoryMap.
 */
interface MaintenanceMachine {
  id: number;
  code: string;
  name: string;
}

/*
 * IMPORTANTE:
 *
 * Essas são exatamente as propriedades enviadas
 * pelo FactoryMap.tsx:
 *
 * failedMachine
 * maintenanceMachine
 */
interface MaintenancePanelProps {
  failedMachine:
    | MaintenanceMachine
    | null;

  maintenanceMachine:
    | MaintenanceMachine
    | null;
}

type MaintenanceType =
  | 'Corretiva'
  | 'Preventiva';

type MaintenanceStatus =
  | 'Aberto'
  | 'Programada'
  | 'Em Manutenção'
  | 'Concluído';

type MaintenanceClassification =
  | 'Baixo'
  | 'Médio'
  | 'Alto'
  | 'Crítico'
  | 'Crítico Emergencial';

/*
 * Estrutura completa de um chamado.
 */
interface MaintenanceTicket {
  id: number;

  machineId: number;
  machineCode: string;
  machineName: string;

  type: MaintenanceType;

  classification:
    MaintenanceClassification;

  openedBy: string;

  problemDate: string;
  problemTime: string;

  problemType: string;

  responsible: string;

  estimatedActionTime: string;

  description: string;

  status:
    MaintenanceStatus;

  /*
   * Data/hora em que o chamado foi submetido.
   */
  createdAt: string;

  /*
   * Preenchido quando o técnico
   * inicia a manutenção.
   */
  startedAt?: string;

  /*
   * Preenchido quando o chamado
   * é concluído.
   */
  completedAt?: string;
}

/*
 * Nome utilizado para persistência
 * no navegador.
 */
const STORAGE_KEY =
  'aps-industrial-maintenance-tickets';

/*
 * ============================================================
 * COMPONENTE
 * ============================================================
 */
const MaintenancePanel = ({
  failedMachine,
  maintenanceMachine,
}: MaintenancePanelProps) => {
  /*
   * ========================================================
   * CHAMADOS
   * ========================================================
   */
  const [
    tickets,
    setTickets,
  ] =
    useState<
      MaintenanceTicket[]
    >([]);

  /*
   * ========================================================
   * MODAL
   * ========================================================
   */
  const [
    modalOpen,
    setModalOpen,
  ] =
    useState(false);

  const [
    selectedMachine,
    setSelectedMachine,
  ] =
    useState<
      MaintenanceMachine | null
    >(null);

  /*
   * ========================================================
   * FORMULÁRIO
   * ========================================================
   */
  const [
    type,
    setType,
  ] =
    useState<MaintenanceType>(
      'Corretiva'
    );

  const [
    classification,
    setClassification,
  ] =
    useState<MaintenanceClassification>(
      'Alto'
    );

  const [
    openedBy,
    setOpenedBy,
  ] =
    useState(
      'Usuário APS'
    );

  const [
    problemDate,
    setProblemDate,
  ] =
    useState('');

  const [
    problemTime,
    setProblemTime,
  ] =
    useState('');

  const [
    problemType,
    setProblemType,
  ] =
    useState(
      'Falha mecânica'
    );

  const [
    responsible,
    setResponsible,
  ] =
    useState('');

  const [
    estimatedActionTime,
    setEstimatedActionTime,
  ] =
    useState(
      '1 hora'
    );

  const [
    description,
    setDescription,
  ] =
    useState('');

  const [
    formError,
    setFormError,
  ] =
    useState('');

  /*
   * ========================================================
   * CARREGAR CHAMADOS DO LOCALSTORAGE
   * ========================================================
   *
   * Também tratamos registros criados por versões anteriores.
   */
  useEffect(() => {
    try {
      const stored =
        localStorage.getItem(
          STORAGE_KEY
        );

      if (!stored) {
        return;
      }

      const parsed =
        JSON.parse(
          stored
        ) as Array<
          Partial<MaintenanceTicket>
        >;

      const normalized:
        MaintenanceTicket[] =
        parsed.map(
          (
            ticket,
            index
          ) => ({
            id:
              ticket.id ??
              index + 1,

            machineId:
              ticket.machineId ??
              0,

            machineCode:
              ticket.machineCode ??
              'N/A',

            machineName:
              ticket.machineName ??
              'Máquina',

            type:
              ticket.type ??
              'Corretiva',

            classification:
              ticket.classification ??
              'Médio',

            openedBy:
              ticket.openedBy ??
              'Usuário APS',

            problemDate:
              ticket.problemDate ??
              '',

            problemTime:
              ticket.problemTime ??
              '',

            problemType:
              ticket.problemType ??
              'Outro',

            responsible:
              ticket.responsible ??
              'Não definido',

            estimatedActionTime:
              ticket.estimatedActionTime ??
              '1 hora',

            description:
              ticket.description ??
              '',

            status:
              ticket.status ??
              'Aberto',

            createdAt:
              ticket.createdAt ??
              new Date()
                .toISOString(),

            startedAt:
              ticket.startedAt,

            completedAt:
              ticket.completedAt,
          })
        );

      setTickets(
        normalized
      );
    } catch (error) {
      console.error(
        'Erro ao carregar chamados:',
        error
      );
    }
  }, []);

  /*
   * ========================================================
   * SALVAR CHAMADOS
   * ========================================================
   */
  const saveTickets = (
    updated:
      MaintenanceTicket[]
  ) => {
    setTickets(
      updated
    );

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(
        updated
      )
    );
  };

  /*
   * ========================================================
   * DATA E HORA ATUAIS
   * ========================================================
   */
  const getCurrentDate =
    () => {
      const now =
        new Date();

      const year =
        now.getFullYear();

      const month =
        String(
          now.getMonth() + 1
        ).padStart(
          2,
          '0'
        );

      const day =
        String(
          now.getDate()
        ).padStart(
          2,
          '0'
        );

      return `${year}-${month}-${day}`;
    };

  const getCurrentTime =
    () => {
      const now =
        new Date();

      const hours =
        String(
          now.getHours()
        ).padStart(
          2,
          '0'
        );

      const minutes =
        String(
          now.getMinutes()
        ).padStart(
          2,
          '0'
        );

      return `${hours}:${minutes}`;
    };

  /*
   * ========================================================
   * ABRIR FORMULÁRIO
   * ========================================================
   */
  const openTicket = (
    machine:
      MaintenanceMachine,

    maintenanceType:
      MaintenanceType
  ) => {
    setSelectedMachine(
      machine
    );

    setType(
      maintenanceType
    );

    setProblemDate(
      getCurrentDate()
    );

    setProblemTime(
      getCurrentTime()
    );

    setOpenedBy(
      'Usuário APS'
    );

    setResponsible('');

    setEstimatedActionTime(
      '1 hora'
    );

    setFormError('');

    /*
     * Dados iniciais diferentes
     * para corretiva e preventiva.
     */
    if (
      maintenanceType ===
      'Corretiva'
    ) {
      setClassification(
        'Crítico'
      );

      setProblemType(
        'Falha mecânica'
      );

      setDescription(
        'Falha detectada durante a operação do equipamento.'
      );
    } else {
      setClassification(
        'Médio'
      );

      setProblemType(
        'Manutenção preventiva'
      );

      setDescription(
        'Manutenção preventiva programada para o equipamento.'
      );
    }

    setModalOpen(
      true
    );
  };

  /*
   * ========================================================
   * SUBMETER CHAMADO
   * ========================================================
   */
  const handleSubmit =
    () => {
      setFormError('');

      if (
        !selectedMachine
      ) {
        return;
      }

      /*
       * Validações.
       */
      if (
        !openedBy.trim()
      ) {
        setFormError(
          'Informe o nome da pessoa que abriu o chamado.'
        );

        return;
      }

      if (
        !problemDate ||
        !problemTime
      ) {
        setFormError(
          'Informe a data e a hora do problema.'
        );

        return;
      }

      if (
        !problemType.trim()
      ) {
        setFormError(
          'Informe o tipo do problema.'
        );

        return;
      }

      if (
        !responsible.trim()
      ) {
        setFormError(
          'Informe o responsável pelo atendimento.'
        );

        return;
      }

      if (
        !estimatedActionTime
      ) {
        setFormError(
          'Informe o tempo de atuação previsto.'
        );

        return;
      }

      /*
       * Próximo número sequencial.
       */
      const nextId =
        tickets.length > 0
          ? Math.max(
              ...tickets.map(
                ticket =>
                  ticket.id
              )
            ) + 1
          : 1;

      const newTicket:
        MaintenanceTicket =
        {
          id:
            nextId,

          machineId:
            selectedMachine.id,

          machineCode:
            selectedMachine.code,

          machineName:
            selectedMachine.name,

          type,

          classification,

          openedBy:
            openedBy.trim(),

          problemDate,

          problemTime,

          problemType,

          responsible:
            responsible.trim(),

          estimatedActionTime,

          description:
            description.trim(),

          /*
           * Corretiva:
           * Aberto
           *
           * Preventiva:
           * Programada
           */
          status:
            type ===
            'Corretiva'
              ? 'Aberto'
              : 'Programada',

          createdAt:
            new Date()
              .toISOString(),
        };

      saveTickets([
        newTicket,
        ...tickets,
      ]);

      setModalOpen(
        false
      );
    };

  /*
   * ========================================================
   * INICIAR MANUTENÇÃO
   * ========================================================
   *
   * Aberto / Programada
   *        ↓
   * Em Manutenção
   */
  const startMaintenance = (
    ticketId: number
  ) => {
    const updated:
      MaintenanceTicket[] =
      tickets.map(
        ticket => {
          if (
            ticket.id !==
            ticketId
          ) {
            return ticket;
          }

          return {
            ...ticket,

            status:
              'Em Manutenção',

            startedAt:
              new Date()
                .toISOString(),
          };
        }
      );

    saveTickets(
      updated
    );
  };

  /*
   * ========================================================
   * CONCLUIR MANUTENÇÃO
   * ========================================================
   */
  const completeTicket = (
    ticketId: number
  ) => {
    const updated:
      MaintenanceTicket[] =
      tickets.map(
        ticket => {
          if (
            ticket.id !==
            ticketId
          ) {
            return ticket;
          }

          return {
            ...ticket,

            status:
              'Concluído',

            /*
             * Caso o usuário conclua sem início,
             * registramos o início no mesmo instante.
             */
            startedAt:
              ticket.startedAt ??
              new Date()
                .toISOString(),

            completedAt:
              new Date()
                .toISOString(),
          };
        }
      );

    saveTickets(
      updated
    );
  };

  /*
   * ========================================================
   * CLASSIFICAÇÃO
   * ========================================================
   */
  const getClassificationClass = (
    value:
      MaintenanceClassification
  ) => {
    switch (value) {
      case 'Baixo':
        return 'bg-success-subtle text-success';

      case 'Médio':
        return 'bg-primary-subtle text-primary';

      case 'Alto':
        return 'bg-warning-subtle text-warning-emphasis';

      case 'Crítico':
        return 'bg-danger-subtle text-danger';

      case 'Crítico Emergencial':
        return 'bg-danger text-white';

      default:
        return 'bg-light text-dark';
    }
  };

  /*
   * ========================================================
   * STATUS
   * ========================================================
   */
  const getStatusClass = (
    status:
      MaintenanceStatus
  ) => {
    switch (status) {
      case 'Aberto':
        return 'bg-warning-subtle text-warning-emphasis';

      case 'Programada':
        return 'bg-primary-subtle text-primary';

      case 'Em Manutenção':
        return 'bg-info-subtle text-info-emphasis';

      case 'Concluído':
        return 'bg-success-subtle text-success';

      default:
        return 'bg-light text-dark';
    }
  };

  /*
   * ========================================================
   * FORMATAÇÕES
   * ========================================================
   */
  const formatProblemDate = (
    ticket:
      MaintenanceTicket
  ) => {
    if (
      !ticket.problemDate
    ) {
      return '-';
    }

    const parts =
      ticket.problemDate
        .split('-');

    if (
      parts.length !== 3
    ) {
      return ticket.problemDate;
    }

    const [
      year,
      month,
      day,
    ] = parts;

    return (
      `${day}/${month}/${year}` +
      (
        ticket.problemTime
          ? ` ${ticket.problemTime}`
          : ''
      )
    );
  };

  const formatDateTime = (
    value?: string
  ) => {
    if (!value) {
      return '-';
    }

    return new Intl.DateTimeFormat(
      'pt-BR',
      {
        dateStyle:
          'short',

        timeStyle:
          'short',
      }
    ).format(
      new Date(value)
    );
  };

  /*
   * ========================================================
   * RENDERIZAÇÃO
   * ========================================================
   */
  return (
    <>
      {/* ==================================================
          FALHA DETECTADA
         ================================================== */}
      {failedMachine && (

        <div className="alert alert-danger mt-3">

          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">

            <div>

              <TriangleAlert
                size={17}
                className="me-2"
              />

              <strong>
                Falha detectada:
              </strong>

              {' '}

              {failedMachine.code}

              {' - '}

              {failedMachine.name}

            </div>

            <button
              type="button"
              className="btn btn-sm btn-danger"
              onClick={() =>
                openTicket(
                  failedMachine,
                  'Corretiva'
                )
              }
            >

              <ClipboardPlus
                size={15}
                className="me-1"
              />

              Abrir chamado

            </button>

          </div>

        </div>

      )}

      {/* ==================================================
          MANUTENÇÃO PREVENTIVA
         ================================================== */}
      {maintenanceMachine && (

        <div className="alert alert-primary mt-3">

          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">

            <div>

              <Wrench
                size={17}
                className="me-2"
              />

              <strong>
                Manutenção preventiva:
              </strong>

              {' '}

              {maintenanceMachine.code}

              {' - '}

              {maintenanceMachine.name}

            </div>

            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() =>
                openTicket(
                  maintenanceMachine,
                  'Preventiva'
                )
              }
            >

              <ClipboardPlus
                size={15}
                className="me-1"
              />

              Gerar ordem

            </button>

          </div>

        </div>

      )}

      {/* ==================================================
          TABELA DOS CHAMADOS
         ================================================== */}
      {tickets.length > 0 && (

        <div className="border rounded mt-3">

          <div className="p-3 border-bottom">

            <h6 className="fw-bold mb-1">
              Chamados de Manutenção
            </h6>

            <small className="text-muted">
              Controle e acompanhamento dos atendimentos.
            </small>

          </div>

          <div className="table-responsive">

            <table className="table table-hover align-middle mb-0">

              <thead className="table-light">

                <tr>

                  <th>
                    Chamado
                  </th>

                  <th>
                    Máquina
                  </th>

                  <th>
                    Classificação
                  </th>

                  <th>
                    Problema
                  </th>

                  <th>
                    Responsável
                  </th>

                  <th>
                    Ocorrência
                  </th>

                  <th>
                    Tempo previsto
                  </th>

                  <th>
                    Status
                  </th>

                  <th>
                    Atendimento
                  </th>

                  <th className="text-end">
                    Ação
                  </th>

                </tr>

              </thead>

              <tbody>

                {tickets.map(
                  ticket => (

                    <tr
                      key={
                        ticket.id
                      }
                    >

                      {/* CHAMADO */}
                      <td>

                        <strong>
                          #
                          {String(
                            ticket.id
                          ).padStart(
                            3,
                            '0'
                          )}
                        </strong>

                        <div className="small text-muted">
                          {ticket.type}
                        </div>

                      </td>

                      {/* MÁQUINA */}
                      <td>

                        <strong>
                          {ticket.machineCode}
                        </strong>

                        <div className="small text-muted">
                          {ticket.machineName}
                        </div>

                      </td>

                      {/* CLASSIFICAÇÃO */}
                      <td>

                        <span
                          className={
                            `badge ${getClassificationClass(
                              ticket.classification
                            )}`
                          }
                        >
                          {ticket.classification}
                        </span>

                      </td>

                      {/* PROBLEMA */}
                      <td>

                        <div>
                          {ticket.problemType}
                        </div>

                        {ticket.description && (

                          <small className="text-muted">
                            {ticket.description}
                          </small>

                        )}

                      </td>

                      {/* RESPONSÁVEL */}
                      <td>

                        <strong>
                          {ticket.responsible}
                        </strong>

                        <div className="small text-muted">

                          Aberto por:
                          {' '}
                          {ticket.openedBy}

                        </div>

                      </td>

                      {/* DATA/HORA */}
                      <td>
                        {formatProblemDate(
                          ticket
                        )}
                      </td>

                      {/* TEMPO */}
                      <td>
                        {ticket.estimatedActionTime}
                      </td>

                      {/* STATUS */}
                      <td>

                        <span
                          className={
                            `badge ${getStatusClass(
                              ticket.status
                            )}`
                          }
                        >
                          {ticket.status}
                        </span>

                      </td>

                      {/* TEMPOS */}
                      <td>

                        {ticket.startedAt ? (

                          <>
                            <small className="d-block text-muted">
                              Início
                            </small>

                            <small className="fw-semibold">
                              {formatDateTime(
                                ticket.startedAt
                              )}
                            </small>
                          </>

                        ) : (

                          <small className="text-muted">
                            Não iniciado
                          </small>

                        )}

                        {ticket.completedAt && (

                          <>
                            <small className="d-block text-muted mt-1">
                              Conclusão
                            </small>

                            <small className="text-success fw-semibold">
                              {formatDateTime(
                                ticket.completedAt
                              )}
                            </small>
                          </>

                        )}

                      </td>

                      {/* AÇÃO */}
                      <td className="text-end">

                        {(
                          ticket.status ===
                            'Aberto' ||
                          ticket.status ===
                            'Programada'
                        ) && (

                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary"
                            onClick={() =>
                              startMaintenance(
                                ticket.id
                              )
                            }
                          >

                            <PlayCircle
                              size={14}
                              className="me-1"
                            />

                            Iniciar manutenção

                          </button>

                        )}

                        {ticket.status ===
                          'Em Manutenção' && (

                          <button
                            type="button"
                            className="btn btn-sm btn-outline-success"
                            onClick={() =>
                              completeTicket(
                                ticket.id
                              )
                            }
                          >

                            <CheckCircle2
                              size={14}
                              className="me-1"
                            />

                            Concluir

                          </button>

                        )}

                        {ticket.status ===
                          'Concluído' && (

                          <span className="text-success fw-semibold small">

                            <CheckCircle2
                              size={15}
                              className="me-1"
                            />

                            Finalizado

                          </span>

                        )}

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        </div>

      )}

      {/* ==================================================
          MODAL DO CHAMADO
         ================================================== */}
      {modalOpen &&
        selectedMachine && (

        <div
          style={{
            position:
              'fixed',

            inset: 0,

            background:
              'rgba(15, 23, 42, 0.55)',

            zIndex:
              5000,

            display:
              'flex',

            alignItems:
              'center',

            justifyContent:
              'center',

            padding:
              '20px',

            overflowY:
              'auto',
          }}
        >

          <div
            className="bg-white shadow-lg"
            style={{
              width:
                '100%',

              maxWidth:
                '760px',

              borderRadius:
                '14px',

              overflow:
                'hidden',
            }}
          >

            {/* CABEÇALHO */}
            <div className="d-flex justify-content-between align-items-center border-bottom p-3">

              <div>

                <h5 className="fw-bold mb-1">

                  {type ===
                  'Corretiva'
                    ? 'Abrir Chamado de Manutenção'
                    : 'Programar Manutenção Preventiva'}

                </h5>

                <small className="text-muted">
                  Registro de ocorrência industrial
                </small>

              </div>

              <button
                type="button"
                className="btn btn-sm btn-light"
                onClick={() =>
                  setModalOpen(
                    false
                  )
                }
              >

                <X size={18} />

              </button>

            </div>

            {/* FORMULÁRIO */}
            <div className="p-4">

              {formError && (

                <div className="alert alert-danger">
                  {formError}
                </div>

              )}

              <div className="row g-3">

                {/* MÁQUINA */}
                <div className="col-md-6">

                  <label className="form-label fw-semibold">
                    Máquina
                  </label>

                  <input
                    className="form-control"
                    value={
                      `${selectedMachine.code} - ${selectedMachine.name}`
                    }
                    disabled
                  />

                </div>

                {/* TIPO */}
                <div className="col-md-6">

                  <label className="form-label fw-semibold">
                    Tipo de manutenção
                  </label>

                  <input
                    className="form-control"
                    value={type}
                    disabled
                  />

                </div>

                {/* CLASSIFICAÇÃO */}
                <div className="col-md-6">

                  <label className="form-label fw-semibold">
                    Classificação
                  </label>

                  <select
                    className="form-select"
                    value={
                      classification
                    }
                    onChange={(event) => {
                        const value = event.target.value;

                        if (
                            value === 'Baixo' ||
                            value === 'Médio' ||
                            value === 'Alto' ||
                            value === 'Crítico' ||
                            value === 'Crítico Emergencial'
                        ) {
                            setClassification(value);
                    }
                    }}
                  >

                    <option value="Baixo">
                      Baixo
                    </option>

                    <option value="Médio">
                      Médio
                    </option>

                    <option value="Alto">
                      Alto
                    </option>

                    <option value="Crítico">
                      Crítico
                    </option>

                    <option value="Crítico Emergencial">
                      Crítico Emergencial
                    </option>

                  </select>

                </div>

                {/* QUEM ABRIU */}
                <div className="col-md-6">

                  <label className="form-label fw-semibold">
                    Nome de quem abriu
                  </label>

                  <input
                    type="text"
                    className="form-control"
                    value={
                      openedBy
                    }
                    onChange={
                      event =>
                        setOpenedBy(
                          event.target.value
                        )
                    }
                  />

                </div>

                {/* DATA */}
                <div className="col-md-3">

                  <label className="form-label fw-semibold">
                    Data do problema
                  </label>

                  <input
                    type="date"
                    className="form-control"
                    value={
                      problemDate
                    }
                    onChange={
                      event =>
                        setProblemDate(
                          event.target.value
                        )
                    }
                  />

                </div>

                {/* HORA */}
                <div className="col-md-3">

                  <label className="form-label fw-semibold">
                    Hora do problema
                  </label>

                  <input
                    type="time"
                    className="form-control"
                    value={
                      problemTime
                    }
                    onChange={
                      event =>
                        setProblemTime(
                          event.target.value
                        )
                    }
                  />

                </div>

                {/* PROBLEMA */}
                <div className="col-md-6">

                  <label className="form-label fw-semibold">
                    Tipo do problema
                  </label>

                  <select
                    className="form-select"
                    value={
                      problemType
                    }
                    onChange={
                      event =>
                        setProblemType(
                          event.target.value
                        )
                    }
                  >

                    <option value="Falha mecânica">
                      Falha mecânica
                    </option>

                    <option value="Falha elétrica">
                      Falha elétrica
                    </option>

                    <option value="Falha eletrônica">
                      Falha eletrônica
                    </option>

                    <option value="Falha hidráulica">
                      Falha hidráulica
                    </option>

                    <option value="Falha pneumática">
                      Falha pneumática
                    </option>

                    <option value="Superaquecimento">
                      Superaquecimento
                    </option>

                    <option value="Ruído ou vibração anormal">
                      Ruído ou vibração anormal
                    </option>

                    <option value="Parada inesperada">
                      Parada inesperada
                    </option>

                    <option value="Manutenção preventiva">
                      Manutenção preventiva
                    </option>

                    <option value="Outro">
                      Outro
                    </option>

                  </select>

                </div>

                {/* RESPONSÁVEL */}
                <div className="col-md-6">

                  <label className="form-label fw-semibold">
                    Responsável pelo atendimento
                  </label>

                  <input
                    type="text"
                    className="form-control"
                    placeholder="Ex.: Carlos - Manutenção"
                    value={
                      responsible
                    }
                    onChange={
                      event =>
                        setResponsible(
                          event.target.value
                        )
                    }
                  />

                </div>

                {/* TEMPO */}
                <div className="col-md-6">

                  <label className="form-label fw-semibold">
                    Tempo de atuação previsto
                  </label>

                  <select
                    className="form-select"
                    value={
                      estimatedActionTime
                    }
                    onChange={
                      event =>
                        setEstimatedActionTime(
                          event.target.value
                        )
                    }
                  >

                    <option value="15 minutos">
                      15 minutos
                    </option>

                    <option value="30 minutos">
                      30 minutos
                    </option>

                    <option value="1 hora">
                      1 hora
                    </option>

                    <option value="2 horas">
                      2 horas
                    </option>

                    <option value="4 horas">
                      4 horas
                    </option>

                    <option value="8 horas">
                      8 horas
                    </option>

                    <option value="1 dia">
                      1 dia
                    </option>

                    <option value="2 dias">
                      2 dias
                    </option>

                  </select>

                </div>

                {/* DESCRIÇÃO */}
                <div className="col-12">

                  <label className="form-label fw-semibold">
                    Descrição da ocorrência
                  </label>

                  <textarea
                    className="form-control"
                    rows={4}
                    placeholder="Descreva detalhadamente o problema..."
                    value={
                      description
                    }
                    onChange={
                      event =>
                        setDescription(
                          event.target.value
                        )
                    }
                  />

                </div>

              </div>

            </div>

            {/* RODAPÉ */}
            <div className="border-top p-3 d-flex justify-content-end gap-2">

              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() =>
                  setModalOpen(
                    false
                  )
                }
              >
                Cancelar
              </button>

              <button
                type="button"
                className={
                  type ===
                  'Corretiva'
                    ? 'btn btn-danger'
                    : 'btn btn-primary'
                }
                onClick={
                  handleSubmit
                }
              >

                <ClipboardPlus
                  size={16}
                  className="me-1"
                />

                Submeter chamado

              </button>

            </div>

          </div>

        </div>

      )}

    </>
  );
};

export default MaintenancePanel;