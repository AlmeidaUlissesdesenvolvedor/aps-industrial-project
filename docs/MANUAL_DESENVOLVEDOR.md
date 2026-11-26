# APS Industrial

## Manual do Desenvolvedor

### 1. Visão Geral

O **APS Industrial** é uma aplicação web acadêmica voltada ao planejamento e programação da produção industrial.

O sistema foi estruturado em duas camadas principais:

```text
Frontend
   ↓
API REST
   ↓
Backend
   ↓
Banco de Dados
```

O frontend é responsável pela interface e interação com o usuário.

O backend concentra regras de negócio, persistência de dados e disponibilização dos endpoints da API.

---

# 2. Tecnologias Utilizadas

## 2.1 Frontend

O frontend utiliza:

```text
React
TypeScript
Vite
Bootstrap
React Router
Axios
Lucide React
```

## 2.2 Backend

O backend utiliza:

```text
C#
.NET 8
ASP.NET Core
Entity Framework Core
```

## 2.3 Banco de Dados

O projeto utiliza:

```text
SQL Server LocalDB
```

## 2.4 Controle de Versão

O projeto utiliza:

```text
Git
GitHub
```

---

# 3. Estrutura Geral do Projeto

Estrutura simplificada:

```text
aps-industrial-project
│
├── docs
│
├── frontend
│
├── IndustrialAPS.API
│
├── IndustrialAPS.Domain
│
└── global.json
```

---

# 4. Estrutura do Frontend

A estrutura principal do frontend está localizada em:

```text
frontend/src
```

Organização:

```text
src
│
├── assets
├── components
├── layouts
├── pages
├── services
├── types
├── App.tsx
├── App.css
├── index.css
└── main.tsx
```

---

# 5. Diretório Pages

As páginas do sistema estão localizadas em:

```text
frontend/src/pages
```

Entre os principais arquivos estão:

```text
Dashboard.tsx
Products.tsx
Materials.tsx
Machines.tsx
Operations.tsx
MachineOperations.tsx
ProductionOrders.tsx
Planning.tsx
Schedules.tsx
BOM.tsx
Connections.tsx
Graph.tsx
Login.tsx
Login.css
```

Cada página representa um módulo funcional do sistema.

---

# 6. Diretório Components

Os componentes reutilizáveis ficam em:

```text
frontend/src/components
```

Principais componentes:

```text
Header.tsx
Sidebar.tsx
FactoryMap.tsx
MaintenancePanel.tsx
ProtectedRoute.tsx
Navbar.tsx
StatCard.tsx
```

---

# 7. MainLayout

O layout principal está localizado em:

```text
frontend/src/layouts/MainLayout.tsx
```

A estrutura utilizada é:

```text
Sidebar
   +
Header
   +
Conteúdo da Página
```

O React Router utiliza o componente:

```text
Outlet
```

para renderizar a página correspondente à rota atual.

---

# 8. Rotas da Aplicação

As rotas estão configuradas em:

```text
frontend/src/App.tsx
```

Entre as rotas principais estão:

```text
/login
/
/products
/materials
/bom
/planning
/schedules
/machines
/operations
/machine-operations
/production-orders
/connections
/graph
```

---

# 9. Proteção de Rotas

As páginas internas utilizam:

```text
ProtectedRoute.tsx
```

O objetivo é impedir acesso direto sem autenticação.

Fluxo:

```text
Usuário tenta acessar rota
        ↓
ProtectedRoute
        ↓
Sessão válida?
   ↓              ↓
 Sim             Não
 ↓                ↓
Página          /login
```

---

# 10. Serviço de Autenticação

Arquivo:

```text
frontend/src/services/authService.ts
```

A autenticação atual é local e destinada à demonstração acadêmica.

Ela utiliza:

```text
SHA-256
sessionStorage
Validação de usuário
Validação de senha
Controle de sessão
Logout
```

---

# 11. Sessão do Usuário

Após o login, a sessão é armazenada no:

```text
sessionStorage
```

Isso significa que a sessão permanece disponível durante a utilização da aba correspondente.

Ao utilizar o botão:

```text
Sair do sistema
```

a sessão é removida.

---

# 12. Limitações da Autenticação Atual

A autenticação foi implementada no frontend.

Portanto, ela não deve ser utilizada como solução de segurança para produção.

Em uma versão profissional, recomenda-se implementar:

```text
Cadastro de usuários no backend
Banco de usuários
Hash de senha apropriado
JWT
Refresh Token
Controle de permissões
Perfis de acesso
```

---

# 13. Serviço da API

A comunicação com o backend é realizada por meio do Axios.

Arquivo principal:

```text
frontend/src/services/api.ts
```

Exemplo de configuração:

```typescript
baseURL: 'http://localhost:5237/api'
```

---

# 14. Execução do Backend

Acesse a pasta da API:

```powershell
cd IndustrialAPS.API
```

Execute:

```powershell
dotnet run
```

Durante o desenvolvimento, a API utiliza:

```text
http://localhost:5237
```

Swagger:

```text
http://localhost:5237/swagger
```

---

# 15. Build do Backend

Para verificar a compilação:

```powershell
dotnet build
```

Recomenda-se executar o comando dentro da pasta:

```text
IndustrialAPS.API
```

---

# 16. Execução do Frontend

Acesse:

```powershell
cd frontend
```

Instale as dependências, quando necessário:

```powershell
npm install
```

Execute:

```powershell
npm run dev
```

O endereço padrão utilizado no projeto é:

```text
http://localhost:5173
```

---

# 17. Build do Frontend

Antes de realizar commits importantes, execute:

```powershell
npm run build
```

O build permite identificar erros de:

- TypeScript;
- Imports;
- JSX;
- Tipagem;
- Compilação.

---

# 18. Banco de Dados

As principais entidades do sistema são persistidas através do backend.

Entre as entidades estão:

```text
Product
Material
Machine
Operation
BOMItem
MachineOperation
MachineConnection
ProductionOrder
Schedule
```

O projeto utiliza Entity Framework Core para integração com o banco de dados.

---

# 19. Produtos

A entidade de produto representa os itens fabricados.

Informações principais:

```text
Id
Code
Name
Description
```

Os produtos podem ser utilizados em:

- BOM;
- Operações;
- Planejamento;
- Ordens de Produção.

---

# 20. Materiais

Os materiais representam os insumos utilizados na fabricação.

Podem possuir informações como:

```text
Id
Code
Name
Unit
Stock
```

---

# 21. Máquinas

As máquinas representam os recursos produtivos.

Podem possuir dados como:

```text
Id
Code
Name
Capacity
IsAvailable
```

As máquinas também são utilizadas como vértices do grafo industrial.

---

# 22. Operações

As operações representam etapas do processo produtivo.

Uma operação pode estar relacionada a:

```text
Produto
Tempo de execução
Máquina compatível
```

---

# 23. Associação Máquina x Operação

A associação entre máquina e operação define quais equipamentos podem executar determinadas atividades.

Fluxo conceitual:

```text
Operação
   ↓
Máquinas Compatíveis
   ↓
Programação
```

---

# 24. BOM

BOM significa:

```text
Bill of Materials
```

A BOM representa a composição de um produto.

A estrutura pode ser representada como árvore.

No domínio existem estruturas relacionadas a:

```text
BOMTree
BOMTreeNode
```

---

# 25. Árvore BOM

Exemplo conceitual:

```text
Produto
│
├── Material A
├── Material B
└── Componente
    ├── Material C
    └── Material D
```

O produto representa a raiz.

Os componentes e materiais representam os nós descendentes.

---

# 26. Grafo Industrial

O sistema representa a fábrica utilizando grafos.

Correspondência:

```text
Máquina = Vértice
Conexão = Aresta
Peso = Custo
```

---

# 27. Estruturas do Grafo

No domínio podem existir estruturas como:

```text
Graph
Vertex
Edge
GraphAlgorithms
```

Essas estruturas são responsáveis por representar e processar o grafo industrial.

---

# 28. Conexões Entre Máquinas

Uma conexão relaciona duas máquinas.

Exemplo:

```text
Máquina Origem
      ↓
Peso
      ↓
Máquina Destino
```

O peso pode representar custo ou distância lógica entre equipamentos.

---

# 29. BFS

BFS significa:

```text
Breadth-First Search
```

Busca em largura.

Características:

- Percorre por níveis;
- Explora primeiro os vizinhos;
- Pode ser utilizada para verificar conectividade.

---

# 30. DFS

DFS significa:

```text
Depth-First Search
```

Busca em profundidade.

Características:

- Explora profundamente um caminho;
- Retorna quando não existem novos vértices;
- Continua por outros caminhos disponíveis.

---

# 31. Dijkstra

O algoritmo de Dijkstra encontra o caminho com menor custo em um grafo ponderado.

Exemplo utilizado no projeto:

```text
MAQ001 -> MAQ004 = 4
MAQ004 -> MAQ003 = 2
MAQ003 -> MAQ005 = 2
```

Custo total:

```text
4 + 2 + 2 = 8
```

---

# 32. Planejamento

O módulo de planejamento recebe informações como:

```text
Produto
Quantidade
Data Limite
```

O planejamento pode gerar uma nova ordem de produção.

---

# 33. Ordens de Produção

Uma ordem representa a demanda produtiva.

Fluxo típico:

```text
Criada
  ↓
Planejada
  ↓
Em Produção
  ↓
Concluída
```

Também pode existir:

```text
Atrasada
```

---

# 34. Programação

O módulo de programação relaciona:

```text
Ordem
Operação
Máquina
Início
Fim
```

A máquina deve possuir compatibilidade com a operação.

---

# 35. Dashboard

O Dashboard consome informações da API para apresentar indicadores gerais.

Entre os dados utilizados estão:

```text
Produtos
Máquinas
Ordens
Materiais
Operações
Programações
```

---

# 36. FactoryMap

Arquivo principal:

```text
frontend/src/components/FactoryMap.tsx
```

O componente apresenta a representação visual da fábrica.

Ele utiliza diferentes estados para as máquinas.

---

# 37. Estados Visuais das Máquinas

Representação:

```text
Disponível = Verde
Em Produção = Amarelo
Falha = Vermelho
Manutenção = Azul
```

---

# 38. Simulação de Falha

O FactoryMap permite simular falhas.

Fluxo:

```text
Máquina Disponível
       ↓
Simular Falha
       ↓
Máquina Vermelha
       ↓
Abrir Chamado
```

---

# 39. MaintenancePanel

Arquivo:

```text
frontend/src/components/MaintenancePanel.tsx
```

Responsável pelo controle dos chamados de manutenção.

---

# 40. Estrutura do Chamado

A estrutura utilizada possui campos como:

```text
id
machineId
machineCode
machineName
type
classification
openedBy
problemDate
problemTime
problemType
responsible
estimatedActionTime
description
status
createdAt
startedAt
completedAt
```

---

# 41. Status dos Chamados

Os status utilizados são:

```text
Aberto
Programada
Em Manutenção
Concluído
```

---

# 42. Fluxo de Manutenção

Fluxo principal:

```text
Falha
  ↓
Abrir chamado
  ↓
Aberto
  ↓
Iniciar manutenção
  ↓
Em Manutenção
  ↓
Concluir
  ↓
Concluído
```

---

# 43. Sincronização com o FactoryMap

O `MaintenancePanel` utiliza callbacks para informar mudanças de estado ao mapa.

Exemplos:

```text
onMaintenanceStarted
onMaintenanceCompleted
```

Esses callbacks permitem sincronizar o estado visual da máquina.

---

# 44. Persistência dos Chamados

Os chamados de manutenção são armazenados no:

```text
localStorage
```

Chave utilizada:

```text
aps-industrial-maintenance-tickets
```

Esse armazenamento é local ao navegador.

---

# 45. Limitação do LocalStorage

Os chamados armazenados localmente:

- Permanecem no navegador;
- Não são compartilhados com outros computadores;
- Não são persistidos no banco de dados;
- São utilizados para demonstração acadêmica.

Para produção, recomenda-se criar uma entidade de manutenção no backend.

---

# 46. Possível Evolução da Manutenção

Uma futura implementação pode possuir:

```text
MaintenanceTicket
MaintenanceController
MaintenanceDTO
MaintenanceService
Tabela MaintenanceTickets
```

Dessa forma, os chamados seriam persistidos no banco.

---

# 47. Header

Arquivo:

```text
frontend/src/components/Header.tsx
```

Responsabilidades:

```text
Busca Global
Notificações
Perfil do Usuário
Logout
```

---

# 48. Busca Global

O Header consulta informações do backend e permite localizar:

```text
Produtos
Materiais
Máquinas
Operações
Ordens
Módulos
```

---

# 49. Notificações

O Header pode gerar notificações relacionadas a:

```text
Ordens atrasadas
Ordens em produção
Programação ativa
Sistema sem pendências
```

---

# 50. Perfil do Usuário

O perfil utiliza informações da sessão.

Visualmente, o operador é representado por:

```text
👷‍♂️
```

O profissional de manutenção é representado por:

```text
🧑‍🔧
```

---

# 51. Logout

O logout utiliza:

```text
logout()
```

O processo remove a sessão e redireciona para:

```text
/login
```

---

# 52. Git

Para verificar alterações:

```powershell
git status
```

Para verificar a branch atual:

```powershell
git branch
```

---

# 53. Adicionar Arquivos

Para adicionar somente a documentação:

```powershell
git add docs
```

Para adicionar alterações do frontend:

```powershell
git add frontend/src
```

---

# 54. Commit

Exemplo:

```powershell
git commit -m "adiciona documentacao do sistema"
```

---

# 55. Push

Na branch frontend:

```powershell
git push origin frontend
```

---

# 56. Cuidados com Git

Evite versionar arquivos gerados automaticamente.

Exemplos:

```text
node_modules
bin
obj
dist
```

Esses arquivos devem ser controlados através do `.gitignore` quando apropriado.

---

# 57. Fluxo Recomendado de Desenvolvimento

Antes de modificar:

```powershell
git status
```

Depois das alterações:

```powershell
npm run build
```

Se houver alterações no backend:

```powershell
dotnet build
```

Depois:

```powershell
git status
```

E somente então realizar o commit.

---

# 58. Boas Práticas

Recomendações:

- Não alterar funcionalidades estáveis sem necessidade;
- Criar alterações pequenas;
- Validar o build;
- Testar as páginas principais;
- Manter comentários em trechos importantes;
- Evitar duplicação de código;
- Tratar erros de API;
- Manter interfaces TypeScript organizadas;
- Utilizar nomes claros;
- Manter frontend e backend desacoplados.

---

# 59. Testes Manuais Recomendados

Antes de uma entrega, testar:

```text
Login
Dashboard
Produtos
Materiais
Máquinas
Operações
BOM
Planejamento
Ordens
Programação
Conexões
Grafo
BFS
DFS
Dijkstra
Falha
Manutenção
Logout
```

---

# 60. Teste do Login

Fluxo:

```text
/login
   ↓
Usuário + Senha
   ↓
Dashboard
```

Também testar acesso direto sem autenticação:

```text
/graph
```

O sistema deverá retornar para:

```text
/login
```
