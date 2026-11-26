using IndustrialAPS.API.DTOs;
using IndustrialAPS.Domain.Entities;
using IndustrialAPS.Infrastructure.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace IndustrialAPS.API.Controllers
{
    /*
     * ============================================================
     * SCHEDULES CONTROLLER
     * ============================================================
     *
     * Responsável pela Programação da Produção.
     *
     * Um Schedule relaciona:
     *
     * Ordem de Produção
     *      +
     * Operação
     *      +
     * Máquina
     *      +
     * Horário inicial/final
     */
    [Route("api/[controller]")]
    [ApiController]
    public class SchedulesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public SchedulesController(
            ApplicationDbContext context
        )
        {
            _context = context;
        }

        // =========================================================
        // GET: api/schedules
        //
        // Lista todas as programações.
        //
        // Utilizamos projeção para evitar ciclos JSON
        // entre Schedule, Order, Product, Machine etc.
        // =========================================================
        [HttpGet]
        public async Task<IActionResult> GetSchedules()
        {
            var schedules =
                await _context.Schedules
                    .AsNoTracking()
                    .OrderBy(schedule => schedule.Start)
                    .Select(schedule => new
                    {
                        schedule.Id,

                        schedule.OrderId,

                        Order = new
                        {
                            schedule.Order.Id,
                            schedule.Order.ProductId,
                            schedule.Order.Quantity,
                            schedule.Order.DueDate,
                            schedule.Order.Status,

                            Product = new
                            {
                                schedule.Order.Product.Id,
                                schedule.Order.Product.Code,
                                schedule.Order.Product.Name
                            }
                        },

                        schedule.OperationId,

                        Operation = new
                        {
                            schedule.Operation.Id,
                            schedule.Operation.Name,
                            schedule.Operation.Duration
                        },

                        schedule.MachineId,

                        Machine = new
                        {
                            schedule.Machine.Id,
                            schedule.Machine.Code,
                            schedule.Machine.Name,
                            schedule.Machine.Status,
                            schedule.Machine.Capacity
                        },

                        schedule.Start,
                        schedule.End
                    })
                    .ToListAsync();

            return Ok(schedules);
        }

        // =========================================================
        // GET: api/schedules/5
        // =========================================================
        [HttpGet("{id}")]
        public async Task<IActionResult> GetSchedule(
            int id
        )
        {
            var schedule =
                await _context.Schedules
                    .AsNoTracking()
                    .Where(
                        schedule =>
                            schedule.Id == id
                    )
                    .Select(schedule => new
                    {
                        schedule.Id,

                        schedule.OrderId,

                        Order = new
                        {
                            schedule.Order.Id,
                            schedule.Order.ProductId,
                            schedule.Order.Quantity,
                            schedule.Order.DueDate,
                            schedule.Order.Status,

                            Product = new
                            {
                                schedule.Order.Product.Id,
                                schedule.Order.Product.Code,
                                schedule.Order.Product.Name
                            }
                        },

                        schedule.OperationId,

                        Operation = new
                        {
                            schedule.Operation.Id,
                            schedule.Operation.Name,
                            schedule.Operation.Duration
                        },

                        schedule.MachineId,

                        Machine = new
                        {
                            schedule.Machine.Id,
                            schedule.Machine.Code,
                            schedule.Machine.Name,
                            schedule.Machine.Status,
                            schedule.Machine.Capacity
                        },

                        schedule.Start,
                        schedule.End
                    })
                    .FirstOrDefaultAsync();

            if (schedule == null)
            {
                return NotFound(
                    $"Programação com ID {id} não encontrada."
                );
            }

            return Ok(schedule);
        }

        // =========================================================
        // GET: api/schedules/order/1
        //
        // Lista as programações de uma Ordem específica.
        // =========================================================
        [HttpGet("order/{orderId}")]
        public async Task<IActionResult> GetSchedulesByOrder(
            int orderId
        )
        {
            var orderExists =
                await _context.ProductionOrders
                    .AnyAsync(
                        order =>
                            order.Id == orderId
                    );

            if (!orderExists)
            {
                return NotFound(
                    $"Ordem de Produção com ID {orderId} não encontrada."
                );
            }

            var schedules =
                await _context.Schedules
                    .AsNoTracking()
                    .Where(
                        schedule =>
                            schedule.OrderId == orderId
                    )
                    .OrderBy(
                        schedule =>
                            schedule.Start
                    )
                    .Select(schedule => new
                    {
                        schedule.Id,

                        schedule.OrderId,

                        schedule.OperationId,

                        Operation = new
                        {
                            schedule.Operation.Id,
                            schedule.Operation.Name,
                            schedule.Operation.Duration
                        },

                        schedule.MachineId,

                        Machine = new
                        {
                            schedule.Machine.Id,
                            schedule.Machine.Code,
                            schedule.Machine.Name
                        },

                        schedule.Start,
                        schedule.End
                    })
                    .ToListAsync();

            return Ok(schedules);
        }

        // =========================================================
        // POST: api/schedules
        //
        // Cria uma nova programação.
        // =========================================================
        [HttpPost]
        public async Task<IActionResult> PostSchedule(
            [FromBody] ScheduleDto dto
        )
        {
            // Horário final deve ser posterior ao inicial.
            if (dto.End <= dto.Start)
            {
                return BadRequest(
                    "O horário de término deve ser posterior ao horário de início."
                );
            }

            // =====================================================
            // VALIDAR ORDEM
            // =====================================================

            var order =
                await _context.ProductionOrders
                    .FirstOrDefaultAsync(
                        order =>
                            order.Id == dto.OrderId
                    );

            if (order == null)
            {
                return BadRequest(
                    $"Ordem de Produção com ID {dto.OrderId} não encontrada."
                );
            }

            // =====================================================
            // VALIDAR OPERAÇÃO
            // =====================================================

            var operation =
                await _context.Operations
                    .AsNoTracking()
                    .FirstOrDefaultAsync(
                        operation =>
                            operation.Id ==
                            dto.OperationId
                    );

            if (operation == null)
            {
                return BadRequest(
                    $"Operação com ID {dto.OperationId} não encontrada."
                );
            }

            /*
             * A operação escolhida precisa pertencer
             * ao mesmo produto da Ordem.
             */
            if (
                operation.ProductId !=
                order.ProductId
            )
            {
                return BadRequest(
                    "A operação selecionada não pertence ao produto desta Ordem de Produção."
                );
            }

            // =====================================================
            // VALIDAR MÁQUINA
            // =====================================================

            var machine =
                await _context.Machines
                    .AsNoTracking()
                    .FirstOrDefaultAsync(
                        machine =>
                            machine.Id ==
                            dto.MachineId
                    );

            if (machine == null)
            {
                return BadRequest(
                    $"Máquina com ID {dto.MachineId} não encontrada."
                );
            }

            // =====================================================
            // VALIDAR MÁQUINA X OPERAÇÃO
            // =====================================================

            var machineCanExecuteOperation =
                await _context.MachineOperations
                    .AnyAsync(
                        relation =>
                            relation.MachineId ==
                            dto.MachineId &&
                            relation.OperationId ==
                            dto.OperationId
                    );

            if (!machineCanExecuteOperation)
            {
                return BadRequest(
                    "A máquina selecionada não está habilitada para executar esta operação."
                );
            }

            // =====================================================
            // EVITAR OPERAÇÃO DUPLICADA NA MESMA ORDEM
            // =====================================================

            var operationAlreadyScheduled =
                await _context.Schedules
                    .AnyAsync(
                        schedule =>
                            schedule.OrderId ==
                            dto.OrderId &&
                            schedule.OperationId ==
                            dto.OperationId
                    );

            if (operationAlreadyScheduled)
            {
                return BadRequest(
                    "Esta operação já possui uma programação para esta Ordem de Produção."
                );
            }

            // =====================================================
            // VERIFICAR CONFLITO DE HORÁRIO DA MÁQUINA
            // =====================================================
            //
            // Existe conflito quando:
            //
            // programação existente começa antes do novo fim
            // E
            // programação existente termina depois do novo início.
            // =====================================================

            var machineHasConflict =
                await _context.Schedules
                    .AnyAsync(
                        schedule =>
                            schedule.MachineId ==
                            dto.MachineId &&
                            schedule.Start < dto.End &&
                            schedule.End > dto.Start
                    );

            if (machineHasConflict)
            {
                return BadRequest(
                    "A máquina já possui outra programação neste intervalo de horário."
                );
            }

            // =====================================================
            // CRIAR PROGRAMAÇÃO
            // =====================================================

            var schedule =
                new Schedule
                {
                    OrderId =
                        dto.OrderId,

                    OperationId =
                        dto.OperationId,

                    MachineId =
                        dto.MachineId,

                    Start =
                        dto.Start,

                    End =
                        dto.End
                };

            _context.Schedules.Add(
                schedule
            );

            await _context.SaveChangesAsync();

            return CreatedAtAction(
                nameof(GetSchedule),
                new
                {
                    id = schedule.Id
                },
                new
                {
                    schedule.Id,
                    schedule.OrderId,
                    schedule.OperationId,
                    schedule.MachineId,
                    schedule.Start,
                    schedule.End
                }
            );
        }

        // =========================================================
        // PUT: api/schedules/5
        //
        // Atualiza uma programação existente.
        // =========================================================
        [HttpPut("{id}")]
        public async Task<IActionResult> PutSchedule(
            int id,
            [FromBody] ScheduleDto dto
        )
        {
            if (dto.End <= dto.Start)
            {
                return BadRequest(
                    "O horário de término deve ser posterior ao horário de início."
                );
            }

            var schedule =
                await _context.Schedules
                    .FindAsync(id);

            if (schedule == null)
            {
                return NotFound(
                    $"Programação com ID {id} não encontrada."
                );
            }

            var order =
                await _context.ProductionOrders
                    .AsNoTracking()
                    .FirstOrDefaultAsync(
                        order =>
                            order.Id == dto.OrderId
                    );

            if (order == null)
            {
                return BadRequest(
                    $"Ordem de Produção com ID {dto.OrderId} não encontrada."
                );
            }

            var operation =
                await _context.Operations
                    .AsNoTracking()
                    .FirstOrDefaultAsync(
                        operation =>
                            operation.Id ==
                            dto.OperationId
                    );

            if (operation == null)
            {
                return BadRequest(
                    $"Operação com ID {dto.OperationId} não encontrada."
                );
            }

            if (
                operation.ProductId !=
                order.ProductId
            )
            {
                return BadRequest(
                    "A operação selecionada não pertence ao produto desta Ordem de Produção."
                );
            }

            var machineExists =
                await _context.Machines
                    .AnyAsync(
                        machine =>
                            machine.Id ==
                            dto.MachineId
                    );

            if (!machineExists)
            {
                return BadRequest(
                    $"Máquina com ID {dto.MachineId} não encontrada."
                );
            }

            var machineCanExecuteOperation =
                await _context.MachineOperations
                    .AnyAsync(
                        relation =>
                            relation.MachineId ==
                            dto.MachineId &&
                            relation.OperationId ==
                            dto.OperationId
                    );

            if (!machineCanExecuteOperation)
            {
                return BadRequest(
                    "A máquina selecionada não está habilitada para executar esta operação."
                );
            }

            /*
             * Verifica conflito ignorando
             * a própria programação atual.
             */
            var machineHasConflict =
                await _context.Schedules
                    .AnyAsync(
                        existing =>
                            existing.Id != id &&
                            existing.MachineId ==
                            dto.MachineId &&
                            existing.Start < dto.End &&
                            existing.End > dto.Start
                    );

            if (machineHasConflict)
            {
                return BadRequest(
                    "A máquina já possui outra programação neste intervalo de horário."
                );
            }

            /*
             * Impede duplicidade da mesma operação
             * na mesma ordem.
             */
            var duplicateOperation =
                await _context.Schedules
                    .AnyAsync(
                        existing =>
                            existing.Id != id &&
                            existing.OrderId ==
                            dto.OrderId &&
                            existing.OperationId ==
                            dto.OperationId
                    );

            if (duplicateOperation)
            {
                return BadRequest(
                    "Esta operação já possui outra programação para esta Ordem de Produção."
                );
            }

            schedule.OrderId =
                dto.OrderId;

            schedule.OperationId =
                dto.OperationId;

            schedule.MachineId =
                dto.MachineId;

            schedule.Start =
                dto.Start;

            schedule.End =
                dto.End;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // =========================================================
        // DELETE: api/schedules/5
        // =========================================================
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteSchedule(
            int id
        )
        {
            var schedule =
                await _context.Schedules
                    .FindAsync(id);

            if (schedule == null)
            {
                return NotFound(
                    $"Programação com ID {id} não encontrada."
                );
            }

            _context.Schedules.Remove(
                schedule
            );

            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}