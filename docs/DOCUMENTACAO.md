# APS Industrial

## Documentação Geral do Sistema

### 1. Apresentação

O **APS Industrial** é um sistema de Planejamento e Programação Avançada da Produção desenvolvido com finalidade acadêmica.

A aplicação tem como objetivo representar e gerenciar elementos de um ambiente industrial, permitindo o cadastro de recursos produtivos, planejamento da produção, programação de operações e visualização da estrutura fabril por meio de árvores e grafos.

O sistema integra conceitos de:

- Desenvolvimento Web;
- APIs REST;
- Programação Orientada a Objetos;
- Banco de Dados;
- Estruturas de Dados;
- Árvores;
- Grafos;
- Busca em Largura (BFS);
- Busca em Profundidade (DFS);
- Algoritmo de Dijkstra;
- Planejamento e Programação da Produção.

---

# 2. Objetivo do Sistema

O principal objetivo do APS Industrial é fornecer uma aplicação capaz de organizar informações relacionadas à produção industrial e demonstrar a aplicação prática de estruturas de dados e algoritmos em um cenário produtivo.

O sistema permite representar:

- Produtos;
- Materiais;
- Máquinas;
- Operações;
- Ordens de produção;
- Estruturas BOM;
- Conexões entre máquinas;
- Programação de operações;
- Fluxos de produção;
- Falhas e manutenções.

---

# 3. Arquitetura do Projeto

O projeto está dividido em duas principais camadas:

```text
Frontend
   ↓
API REST
   ↓
Backend
   ↓
Banco de Dados
```

A aplicação utiliza uma arquitetura separada entre interface gráfica e regras de negócio.

---

# 4. Frontend

O frontend foi desenvolvido utilizando:

- React;
- TypeScript;
- Vite;
- Bootstrap;
- React Router;
- Axios;
- Lucide React.

O frontend é responsável pela interação com o usuário e pelo consumo dos serviços disponibilizados pela API.

Durante o desenvolvimento, a aplicação é executada em:

```text
http://localhost:5173
```

---

# 5. Backend

O backend foi desenvolvido utilizando:

- C#;
- .NET 8;
- ASP.NET Core;
- Entity Framework Core;
- API REST;
- SQL Server LocalDB.

Durante o desenvolvimento, a API é executada em:

```text
http://localhost:5237
```

A documentação dos endpoints pode ser acessada pelo Swagger:

```text
http://localhost:5237/swagger
```

---

# 6. Principais Módulos

O APS Industrial possui os seguintes módulos.

## 6.1 Dashboard

O Dashboard apresenta uma visão geral do sistema.

Ele exibe informações como:

- Quantidade de produtos;
- Quantidade de materiais;
- Quantidade de máquinas;
- Quantidade de ordens;
- Situação da produção;
- Mapa visual da fábrica;
- Estado das máquinas.

---

## 6.2 Produtos

O módulo de produtos permite:

- Cadastrar produtos;
- Consultar produtos;
- Editar produtos;
- Excluir produtos quando permitido;
- Relacionar produtos com estruturas BOM;
- Utilizar produtos no planejamento da produção.

---

## 6.3 Materiais

O módulo de materiais permite:

- Cadastro de materiais;
- Controle de código;
- Nome;
- Unidade;
- Quantidade em estoque.

Os materiais podem ser utilizados na composição dos produtos por meio da estrutura BOM.

---

## 6.4 Máquinas

O módulo de máquinas representa os equipamentos disponíveis na fábrica.

Cada máquina pode possuir informações como:

- Identificador;
- Código;
- Nome;
- Capacidade;
- Disponibilidade.

As máquinas também são utilizadas na representação do grafo industrial.

---

## 6.5 Operações

As operações representam as atividades necessárias para fabricação dos produtos.

Uma operação pode possuir:

- Nome;
- Descrição;
- Produto relacionado;
- Tempo de execução.

---

## 6.6 Máquinas x Operações

O módulo de associação entre máquinas e operações define quais equipamentos estão aptos a executar determinadas operações.

Essa associação é utilizada durante a programação da produção.

---

# 7. Estrutura BOM

BOM significa:

```text
Bill of Materials
```

A BOM representa a estrutura de materiais necessária para fabricar determinado produto.

No APS Industrial, essa estrutura pode ser representada como uma **árvore**.

Exemplo:

```text
Produto
│
├── Material A
│
├── Material B
│
└── Componente
    │
    ├── Material C
    └── Material D
```

O produto representa a raiz da árvore.

Os materiais e componentes representam os nós descendentes.

---

# 8. Planejamento da Produção

O módulo de planejamento permite informar:

- Produto;
- Quantidade desejada;
- Data limite de produção.

A partir dessas informações, o sistema pode gerar uma ordem de produção.

Fluxo simplificado:

```text
Produto
   ↓
Quantidade
   ↓
Data Limite
   ↓
Planejamento
   ↓
Ordem de Produção
```

---

# 9. Ordens de Produção

As ordens representam as demandas de produção da fábrica.

Uma ordem pode possuir diferentes estados durante seu ciclo de vida.

Exemplo:

```text
Criada
  ↓
Planejada
  ↓
Em Produção
  ↓
Concluída
```

Também pode existir o estado:

```text
Atrasada
```

O sistema permite acompanhar a evolução de cada ordem.

---

# 10. Programação da Produção

O módulo de programação permite determinar onde e quando uma operação será executada.

Uma programação relaciona:

- Ordem de Produção;
- Operação;
- Máquina;
- Horário inicial;
- Horário final.

A máquina selecionada deve possuir compatibilidade com a operação.

---

# 11. Grafo Industrial

No APS Industrial, a estrutura da fábrica também é representada utilizando grafos.

Cada máquina corresponde a um:

```text
Vértice
```

Cada conexão entre máquinas corresponde a uma:

```text
Aresta
```

Cada conexão possui um:

```text
Peso
```

O peso pode representar um custo associado ao deslocamento ou fluxo entre máquinas.

---

# 12. Conexões Entre Máquinas

O sistema permite cadastrar conexões entre os equipamentos da fábrica.

Uma conexão possui:

```text
Máquina de Origem
        ↓
Peso da Conexão
        ↓
Máquina de Destino
```

Essas conexões são utilizadas pelos algoritmos implementados no sistema.

---

# 13. Busca em Largura — BFS

BFS significa:

```text
Breadth-First Search
```

Em português:

```text
Busca em Largura
```

O algoritmo percorre os vértices do grafo por níveis.

Exemplo:

```text
Máquina A
├── Máquina B
├── Máquina C
│
└── próximos níveis
```

A BFS pode ser utilizada para analisar a conectividade entre os equipamentos da fábrica.

---

# 14. Busca em Profundidade — DFS

DFS significa:

```text
Depth-First Search
```

Em português:

```text
Busca em Profundidade
```

O algoritmo percorre um caminho do grafo o máximo possível antes de retornar e explorar outras possibilidades.

Exemplo:

```text
Máquina A
   ↓
Máquina B
   ↓
Máquina C
   ↓
Máquina D
```

---

# 15. Algoritmo de Dijkstra

O algoritmo de Dijkstra é utilizado para encontrar o caminho de menor custo entre dois vértices de um grafo ponderado.

No sistema:

```text
Vértice = Máquina
Aresta = Conexão
Peso = Custo
```

Exemplo utilizado durante os testes:

```text
Torno CNC
   ↓
Centro de Usinagem
   ↓
Estação de Montagem
   ↓
Inspeção de Qualidade
```

Custo total:

```text
8
```

O algoritmo analisa as diferentes possibilidades e retorna o caminho que possui menor soma de pesos.

---

# 16. Mapa da Fábrica

O Dashboard possui uma representação visual do ambiente industrial.

As máquinas são apresentadas com diferentes estados visuais.

## Estados

```text
Verde
Disponível
```

```text
Amarelo
Em Produção
```

```text
Vermelho
Falha
```

```text
Azul
Em Manutenção
```

O mapa permite uma visualização rápida da situação operacional dos equipamentos.

---

# 17. Simulação do Fluxo Industrial

O mapa da fábrica possui funcionalidades de simulação.

Entre elas:

- Iniciar fluxo;
- Pausar fluxo;
- Simular falha;
- Colocar máquina em manutenção;
- Normalizar máquina;
- Atualizar dados.

Essas funcionalidades permitem demonstrar visualmente diferentes condições operacionais.

---

# 18. Módulo de Manutenção

O sistema possui um módulo demonstrativo para controle de manutenção.

É possível registrar:

- Máquina;
- Tipo de manutenção;
- Classificação;
- Nome de quem abriu o chamado;
- Data do problema;
- Hora;
- Tipo do problema;
- Responsável;
- Tempo previsto;
- Descrição.

---

# 19. Tipos de Manutenção

O sistema trabalha com:

```text
Manutenção Corretiva
```

e:

```text
Manutenção Preventiva
```

A manutenção corretiva normalmente é criada após uma falha.

A preventiva pode ser programada antecipadamente.

---

# 20. Classificação dos Chamados

Os chamados podem possuir diferentes níveis de classificação:

```text
Baixo
Médio
Alto
Crítico
Crítico Emergencial
```

Essa classificação facilita a identificação da prioridade do atendimento.

---

# 21. Status dos Chamados

Os chamados possuem os seguintes estados:

```text
Aberto
Programada
Em Manutenção
Concluído
```

Fluxo típico:

```text
Falha
  ↓
Chamado Aberto
  ↓
Iniciar Manutenção
  ↓
Em Manutenção
  ↓
Concluir
  ↓
Concluído
```

---

# 22. Persistência dos Chamados

Os chamados de manutenção são armazenados localmente no navegador através do:

```text
localStorage
```

A chave utilizada é:

```text
aps-industrial-maintenance-tickets
```

Essa implementação possui finalidade demonstrativa.

Os chamados continuam armazenados mesmo após atualizar a página no mesmo navegador.

---

# 23. Autenticação

O sistema possui uma tela de login para controlar o acesso às páginas internas.

Credenciais de demonstração:

```text
Usuário: operador
Senha: Aps@2026
```

A autenticação utiliza recursos como:

- Validação de usuário;
- Validação de senha;
- Hash SHA-256;
- sessionStorage;
- Proteção de rotas;
- Logout;
- Bloqueio temporário de tentativas.

---

# 24. Proteção das Rotas

As páginas internas utilizam uma rota protegida.

Caso um usuário tente acessar uma página diretamente sem autenticação:

```text
/graph
```

ou:

```text
/machines
```

o sistema redireciona automaticamente para:

```text
/login
```

---

# 25. Sessão do Usuário

Após o login, as informações da sessão ficam armazenadas no:

```text
sessionStorage
```

Quando o usuário utiliza a opção:

```text
Sair do sistema
```

a sessão é encerrada.

As rotas internas voltam a exigir autenticação.

---

# 26. Perfil Visual

O Header apresenta informações do usuário autenticado.

O sistema utiliza um avatar visual de operador industrial:

```text
👷‍♂️
```

Nos registros de manutenção é utilizado um avatar relacionado ao profissional responsável:

```text
🧑‍🔧
```

Esses elementos foram utilizados para melhorar a experiência visual do sistema.

---

# 27. Busca Global

O Header possui uma ferramenta de busca.

Campo:

```text
Buscar no sistema...
```

A busca permite localizar informações relacionadas a:

- Produtos;
- Materiais;
- Máquinas;
- Operações;
- Ordens;
- Módulos do sistema.

---

# 28. Notificações

O Header também possui uma área de notificações.

O sistema pode indicar situações como:

- Ordens em produção;
- Ordens atrasadas;
- Programações ativas;
- Ausência de pendências.

---

# 29. Rotas Principais

As principais rotas da aplicação são:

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

# 30. Organização Geral do Projeto

Estrutura simplificada:

```text
aps-industrial-project
│
├── docs
│
├── frontend
│   └── src
│       ├── components
│       ├── layouts
│       ├── pages
│       ├── services
│       └── types
│
├── IndustrialAPS.API
│
└── IndustrialAPS.Domain
```

---

# 31. Execução do Backend

Para executar o backend:

```powershell
cd IndustrialAPS.API
dotnet run
```

Para verificar a compilação:

```powershell
dotnet build
```

---

# 32. Execução do Frontend

Para executar o frontend:

```powershell
cd frontend
npm run dev
```

Para validar a aplicação:

```powershell
npm run build
```

---

# 33. Ambiente Local

Durante o desenvolvimento, o sistema é executado utilizando:

```text
localhost
```

Essa configuração é adequada para:

- Desenvolvimento;
- Testes;
- Demonstrações acadêmicas;
- Apresentação do projeto.

Para acesso externo seria necessário realizar o deploy da aplicação.

---

# 34. Tecnologias Utilizadas

## Frontend

```text
React
TypeScript
Vite
Bootstrap
Axios
React Router
Lucide React
```

## Backend

```text
C#
.NET 8
ASP.NET Core
Entity Framework Core
```

## Banco de Dados

```text
SQL Server LocalDB
```

## Controle de versão

```text
Git
GitHub
```

---

# 35. Melhorias Futuras

O projeto pode ser expandido futuramente.

Algumas possíveis melhorias:

- Persistência dos chamados de manutenção no banco;
- Cadastro de usuários no backend;
- Autenticação com JWT;
- Controle de permissões;
- Perfis de administrador, operador e manutenção;
- Histórico completo de manutenções;
- Dashboard com mais indicadores;
- Relatórios;
- Exportação em PDF;
- Exportação em Excel;
- Deploy em servidor;
- Banco de dados em ambiente de produção;
- Controle de estoque mais avançado;
- Indicadores de eficiência industrial.

---

# 36. Considerações Finais

O APS Industrial demonstra a aplicação prática de conceitos estudados durante o desenvolvimento acadêmico.

O projeto integra:

```text
Desenvolvimento Web
+
Banco de Dados
+
Planejamento Industrial
+
Árvores
+
Grafos
+
BFS
+
DFS
+
Dijkstra
```

A utilização de árvores permite representar estruturas de materiais, enquanto os grafos permitem representar as conexões existentes entre máquinas.

Os algoritmos implementados permitem realizar diferentes análises sobre essa estrutura.

Dessa forma, o APS Industrial demonstra como conceitos teóricos de estruturas de dados podem ser aplicados na resolução de problemas relacionados a um ambiente de produção industrial.