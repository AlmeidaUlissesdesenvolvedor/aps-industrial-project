using IndustrialAPS.Domain.Entities;
using IndustrialAPS.Infrastructure.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace IndustrialAPS.API.Controllers
{
    /*
     * ============================================================
     * ORDENS DE PRODUÇÃO
     * ============================================================
     *
     * Fluxo principal:
     *
     * Created
     *    ↓
     * Planned
     *    ↓
     * InProduction
     *    ↓
     * Completed
     *
     * Delayed representa uma ordem atrasada.
     */
    [Route("api/[controller]")]
    [ApiController]
    public class ProductionOrdersController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ProductionOrdersController(
            ApplicationDbContext context
        )
        {
            _context = context;
        }

        // =========================================================
        // GET: api/productionorders
        // =========================================================
        [HttpGet]
        public async Task<IActionResult> GetProductionOrders()
        {
            var orders =
                await _context.ProductionOrders
                    .AsNoTracking()
                    .OrderByDescending(
                        order => order.Id
                    )
                    .Select(
                        order => new
                        {
                            order.Id,
                            order.ProductId,
                            order.Quantity,
                            order.DueDate,
                            order.Status,

                            Product = new
                            {
                                order.Product.Id,
                                order.Product.Code,
                                order.Product.Name,
                                order.Product.Description
                            }
                        }
                    )
                    .ToListAsync();

            return Ok(orders);
        }

        // =========================================================
        // GET: api/productionorders/5
        // =========================================================
        [HttpGet("{id}")]
        public async Task<IActionResult> GetProductionOrder(
            int id
        )
        {
            var order =
                await _context.ProductionOrders
                    .AsNoTracking()
                    .Where(
                        order =>
                            order.Id == id
                    )
                    .Select(
                        order => new
                        {
                            order.Id,
                            order.ProductId,
                            order.Quantity,
                            order.DueDate,
                            order.Status,

                            Product = new
                            {
                                order.Product.Id,
                                order.Product.Code,
                                order.Product.Name,
                                order.Product.Description
                            },

                            /*
                             * Programações relacionadas à Ordem.
                             *
                             * Utilizamos projeção para evitar
                             * referência circular.
                             */
                            Schedules =
                                order.Schedules
                                    .OrderBy(
                                        schedule =>
                                            schedule.Start
                                    )
                                    .Select(
                                        schedule => new
                                        {
                                            schedule.Id,
                                            schedule.MachineId,
                                            schedule.OperationId,
                                            schedule.Start,
                                            schedule.End
                                        }
                                    )
                        }
                    )
                    .FirstOrDefaultAsync();

            if (order == null)
            {
                return NotFound(
                    $"Ordem de Produção com ID {id} não encontrada."
                );
            }

            return Ok(order);
        }

        // =========================================================
        // POST: api/productionorders
        // =========================================================
        [HttpPost]
        public async Task<IActionResult> PostProductionOrder(
            ProductionOrder order
        )
        {
            /*
             * Quantidade deve ser positiva.
             */
            if (order.Quantity <= 0)
            {
                return BadRequest(
                    "A quantidade da Ordem deve ser maior que zero."
                );
            }

            /*
             * Produto precisa existir.
             */
            var productExists =
                await _context.Products
                    .AnyAsync(
                        product =>
                            product.Id ==
                            order.ProductId
                    );

            if (!productExists)
            {
                return BadRequest(
                    $"Produto com ID {order.ProductId} não encontrado."
                );
            }

            /*
             * Criamos uma nova entidade utilizando
             * somente campos simples.
             */
            var newOrder =
                new ProductionOrder
                {
                    ProductId =
                        order.ProductId,

                    Quantity =
                        order.Quantity,

                    DueDate =
                        order.DueDate,

                    Status =
                        order.Status
                };

            _context.ProductionOrders.Add(
                newOrder
            );

            await _context.SaveChangesAsync();

            return CreatedAtAction(
                nameof(GetProductionOrder),
                new
                {
                    id = newOrder.Id
                },
                new
                {
                    newOrder.Id,
                    newOrder.ProductId,
                    newOrder.Quantity,
                    newOrder.DueDate,
                    newOrder.Status
                }
            );
        }

        // =========================================================
        // PUT: api/productionorders/5
        //
        // Atualização geral da Ordem.
        // =========================================================
        [HttpPut("{id}")]
        public async Task<IActionResult> PutProductionOrder(
            int id,
            ProductionOrder order
        )
        {
            var existingOrder =
                await _context.ProductionOrders
                    .FindAsync(id);

            if (existingOrder == null)
            {
                return NotFound(
                    $"Ordem de Produção com ID {id} não encontrada."
                );
            }

            if (order.Quantity <= 0)
            {
                return BadRequest(
                    "A quantidade da Ordem deve ser maior que zero."
                );
            }

            var productExists =
                await _context.Products
                    .AnyAsync(
                        product =>
                            product.Id ==
                            order.ProductId
                    );

            if (!productExists)
            {
                return BadRequest(
                    $"Produto com ID {order.ProductId} não encontrado."
                );
            }

            existingOrder.ProductId =
                order.ProductId;

            existingOrder.Quantity =
                order.Quantity;

            existingOrder.DueDate =
                order.DueDate;

            /*
             * Mantemos essa atualização por compatibilidade.
             *
             * Para alteração normal de status, o frontend
             * utilizará o endpoint específico /status.
             */
            existingOrder.Status =
                order.Status;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // =========================================================
        // PATCH: api/productionorders/5/status
        //
        // Endpoint específico para controlar o fluxo da produção.
        // =========================================================
        [HttpPatch("{id}/status")]
        public async Task<IActionResult> UpdateProductionOrderStatus(
            int id,
            [FromBody] ProductionOrderStatusDto request
        )
        {
            var order =
                await _context.ProductionOrders
                    .FindAsync(id);

            if (order == null)
            {
                return NotFound(
                    $"Ordem de Produção com ID {id} não encontrada."
                );
            }

            /*
             * Impede que números inexistentes sejam
             * usados como OrderStatus.
             */
            if (
                !Enum.IsDefined(
                    typeof(OrderStatus),
                    request.Status
                )
            )
            {
                return BadRequest(
                    "Status de Ordem de Produção inválido."
                );
            }

            /*
             * Se já estiver no status solicitado,
             * não precisamos fazer alteração.
             */
            if (order.Status == request.Status)
            {
                return Ok(
                    new
                    {
                        order.Id,
                        order.Status,
                        Message =
                            "A Ordem já está neste status."
                    }
                );
            }

            /*
             * Validação das transições permitidas.
             */
            if (
                !CanChangeStatus(
                    order.Status,
                    request.Status
                )
            )
            {
                return BadRequest(
                    $"Não é permitido alterar a Ordem de {order.Status} para {request.Status}."
                );
            }

            order.Status =
                request.Status;

            await _context.SaveChangesAsync();

            return Ok(
                new
                {
                    order.Id,
                    order.Status,

                    Message =
                        "Status da Ordem de Produção atualizado com sucesso."
                }
            );
        }

        // =========================================================
        // DELETE: api/productionorders/5
        // =========================================================
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteProductionOrder(
            int id
        )
        {
            var order =
                await _context.ProductionOrders
                    .FindAsync(id);

            if (order == null)
            {
                return NotFound(
                    $"Ordem de Produção com ID {id} não encontrada."
                );
            }

            /*
             * Não deixamos excluir uma Ordem que possui
             * programação vinculada.
             *
             * Isso evita problemas de integridade no banco.
             */
            var hasSchedules =
                await _context.Schedules
                    .AnyAsync(
                        schedule =>
                            schedule.OrderId == id
                    );

            if (hasSchedules)
            {
                return BadRequest(
                    "Esta Ordem possui programação vinculada e não pode ser excluída."
                );
            }

            _context.ProductionOrders.Remove(
                order
            );

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // =========================================================
        // REGRAS DO FLUXO DE STATUS
        // =========================================================
        private static bool CanChangeStatus(
            OrderStatus current,
            OrderStatus next
        )
        {
            return current switch
            {
                /*
                 * Ordem criada pode ser planejada.
                 */
                OrderStatus.Created =>
                    next ==
                    OrderStatus.Planned,

                /*
                 * Ordem planejada pode entrar em produção
                 * ou ser marcada como atrasada.
                 */
                OrderStatus.Planned =>
                    next ==
                    OrderStatus.InProduction ||
                    next ==
                    OrderStatus.Delayed,

                /*
                 * Ordem em produção pode ser concluída
                 * ou identificada como atrasada.
                 */
                OrderStatus.InProduction =>
                    next ==
                    OrderStatus.Completed ||
                    next ==
                    OrderStatus.Delayed,

                /*
                 * Ordem atrasada pode retornar à produção
                 * ou ser concluída.
                 */
                OrderStatus.Delayed =>
                    next ==
                    OrderStatus.InProduction ||
                    next ==
                    OrderStatus.Completed,

                /*
                 * Ordem concluída é estado final.
                 */
                OrderStatus.Completed =>
                    false,

                _ =>
                    false
            };
        }
    }

    /*
     * ============================================================
     * DTO PARA ALTERAÇÃO DO STATUS
     * ============================================================
     *
     * Mantemos neste arquivo para não criar mais um arquivo
     * nesta etapa.
     */
    public class ProductionOrderStatusDto
    {
        public OrderStatus Status { get; set; }
    }
}