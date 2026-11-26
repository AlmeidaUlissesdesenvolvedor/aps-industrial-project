namespace IndustrialAPS.API.DTOs
{
    /*
     * Dados utilizados para cadastrar ou atualizar
     * uma programação de produção.
     *
     * Não recebemos objetos completos de Ordem,
     * Operação ou Máquina. Recebemos apenas seus IDs.
     */
    public class ScheduleDto
    {
        // Ordem de Produção que será programada.
        public int OrderId { get; set; }

        // Operação que será executada.
        public int OperationId { get; set; }

        // Máquina escolhida para executar a operação.
        public int MachineId { get; set; }

        // Data e horário de início.
        public DateTime Start { get; set; }

        // Data e horário de término.
        public DateTime End { get; set; }
    }
}