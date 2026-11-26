import api from './api';

/*
 * ============================================================
 * TIPOS DO MÓDULO DE PROGRAMAÇÃO
 * ============================================================
 */

/*
 * Produto relacionado à Ordem de Produção.
 */
export interface ScheduleProduct {
  id: number;
  code: string;
  name: string;
}

/*
 * Ordem disponível para programação.
 */
export interface ScheduleOrder {
  id: number;
  productId: number;
  quantity: number;
  dueDate: string;
  status: number | string;

  product?: ScheduleProduct;
}

/*
 * Operação industrial.
 */
export interface ScheduleOperation {
  id: number;
  productId: number;
  name: string;
  duration: number;

  productName?: string;
}

/*
 * Máquina industrial.
 */
export interface ScheduleMachine {
  id: number;
  code: string;
  name: string;
  status: number | string;
  capacity: number;
}

/*
 * Relacionamento Máquina x Operação.
 */
export interface ScheduleMachineOperation {
  machineId: number;
  operationId: number;

  machine?: ScheduleMachine;
  operation?: ScheduleOperation;
}

/*
 * Dados utilizados para criar ou editar
 * uma programação.
 */
export interface ScheduleFormData {
  orderId: number;
  operationId: number;
  machineId: number;
  start: string;
  end: string;
}

/*
 * Programação retornada pelo backend.
 */
export interface ProductionSchedule {
  id: number;

  orderId: number;

  order?: {
    id: number;
    productId: number;
    quantity: number;
    dueDate: string;
    status: number | string;

    product?: ScheduleProduct;
  };

  operationId: number;

  operation?: {
    id: number;
    name: string;
    duration: number;
  };

  machineId: number;

  machine?: {
    id: number;
    code: string;
    name: string;
    status?: number | string;
    capacity?: number;
  };

  start: string;
  end: string;
}

/*
 * ============================================================
 * PROGRAMações
 * ============================================================
 */

/*
 * Lista todas as programações.
 *
 * GET /api/schedules
 */
export const getSchedules =
  async (): Promise<ProductionSchedule[]> => {
    const response = await api.get(
      '/schedules'
    );

    return response.data;
  };

/*
 * Cria uma nova programação.
 *
 * POST /api/schedules
 */
export const createSchedule = async (
  data: ScheduleFormData
): Promise<ProductionSchedule> => {
  const response = await api.post(
    '/schedules',
    data
  );

  return response.data;
};

/*
 * Atualiza uma programação.
 *
 * PUT /api/schedules/{id}
 */
export const updateSchedule = async (
  id: number,
  data: ScheduleFormData
): Promise<void> => {
  await api.put(
    `/schedules/${id}`,
    data
  );
};

/*
 * Exclui uma programação.
 *
 * DELETE /api/schedules/{id}
 */
export const deleteSchedule = async (
  id: number
): Promise<void> => {
  await api.delete(
    `/schedules/${id}`
  );
};

/*
 * ============================================================
 * DADOS AUXILIARES
 * ============================================================
 */

/*
 * Busca as Ordens de Produção.
 */
export const getScheduleOrders =
  async (): Promise<ScheduleOrder[]> => {
    const response = await api.get(
      '/productionorders'
    );

    return response.data;
  };

/*
 * Busca as operações cadastradas.
 */
export const getScheduleOperations =
  async (): Promise<ScheduleOperation[]> => {
    const response = await api.get(
      '/operations'
    );

    return response.data;
  };

/*
 * Busca as máquinas cadastradas.
 */
export const getScheduleMachines =
  async (): Promise<ScheduleMachine[]> => {
    const response = await api.get(
      '/machines'
    );

    return response.data;
  };

/*
 * Busca os relacionamentos Máquina x Operação.
 *
 * Isso permite mostrar somente máquinas
 * capazes de executar a operação escolhida.
 */
export const getScheduleMachineOperations =
  async (): Promise<
    ScheduleMachineOperation[]
  > => {
    const response = await api.get(
      '/machineoperations'
    );

    return response.data;
  };