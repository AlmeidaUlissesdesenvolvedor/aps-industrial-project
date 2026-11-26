# APS Industrial

## Guia do Usuário

### 1. Apresentação

Este guia apresenta o funcionamento básico do sistema **APS Industrial** e orienta o usuário sobre como utilizar os principais módulos disponíveis.

O sistema foi desenvolvido para auxiliar no planejamento, programação e acompanhamento da produção industrial.

---

# 2. Acesso ao Sistema

Para acessar o sistema, abra o navegador e entre no endereço:

```text
http://localhost:5173
```

Caso o usuário não esteja autenticado, o sistema redirecionará automaticamente para a tela de login.

---

# 3. Login

Na tela de login, informe as credenciais de acesso.

Credenciais de demonstração:

```text
Usuário: operador
Senha: Aps@2026
```

Depois clique em:

```text
Entrar no sistema
```

Após a autenticação, o usuário será direcionado para o Dashboard.

---

# 4. Validação de Acesso

O sistema realiza validações básicas no login.

O campo usuário aceita:

- Letras;
- Números;
- Ponto;
- Hífen;
- Underline.

Não são aceitos:

- Espaços;
- Cedilha;
- Caracteres acentuados.

Exemplo válido:

```text
operador
```

Exemplo inválido:

```text
operador ç
```

---

# 5. Segurança da Sessão

Após o login, a sessão do usuário permanece ativa no navegador.

As páginas internas são protegidas.

Caso o usuário tente acessar diretamente uma rota sem estar autenticado, como:

```text
/graph
```

o sistema redirecionará para:

```text
/login
```

---

# 6. Dashboard

O Dashboard é a tela principal do sistema.

Ele apresenta uma visão geral do ambiente industrial.

Entre as informações disponíveis estão:

- Produtos;
- Máquinas;
- Materiais;
- Ordens de Produção;
- Operações;
- Situação da fábrica;
- Mapa industrial.

---

# 7. Mapa da Fábrica

O mapa apresenta visualmente as máquinas e suas conexões.

As cores representam o estado dos equipamentos.

```text
Verde = Disponível
```

```text
Amarelo = Em Produção
```

```text
Vermelho = Falha
```

```text
Azul = Em Manutenção
```

---

# 8. Controles do Mapa

O mapa disponibiliza diferentes ações.

Entre elas:

- Iniciar fluxo;
- Pausar fluxo;
- Simular falha;
- Colocar máquina em manutenção;
- Normalizar;
- Atualizar;
- Abrir o Grafo Industrial.

---

# 9. Simular Falha

Para simular uma falha:

1. Selecione uma máquina;
2. Clique em **Simular falha**.

A máquina será apresentada em vermelho.

O sistema exibirá um alerta indicando a falha detectada.

---

# 10. Abrir Chamado de Manutenção

Após uma falha, clique em:

```text
Abrir chamado
```

Será aberto um formulário.

Preencha as informações solicitadas.

---

# 11. Dados do Chamado

O chamado possui campos como:

- Máquina;
- Tipo de manutenção;
- Classificação;
- Nome de quem abriu;
- Data do problema;
- Hora do problema;
- Tipo do problema;
- Responsável pelo atendimento;
- Tempo previsto;
- Descrição da ocorrência.

---

# 12. Tipo de Manutenção

O sistema possui dois tipos principais.

## Corretiva

Utilizada quando já existe uma falha.

Exemplo:

```text
Falha detectada
      ↓
Manutenção Corretiva
```

## Preventiva

Utilizada para programar uma intervenção antes que ocorra uma falha.

---

# 13. Classificação do Chamado

O usuário pode escolher entre:

```text
Baixo
Médio
Alto
Crítico
Crítico Emergencial
```

A classificação indica o nível de prioridade do atendimento.

---

# 14. Responsável pela Manutenção

No campo:

```text
Responsável pelo atendimento
```

informe o profissional responsável.

Exemplo:

```text
Carlos - Manutenção
```

No sistema, o responsável é representado visualmente pelo avatar:

```text
🧑‍🔧
```

---

# 15. Usuário que Abriu o Chamado

O sistema também registra quem abriu o chamado.

Esse usuário é representado visualmente por:

```text
👷
```

Exemplo:

```text
Aberto por: Usuário APS
```

---

# 16. Submeter Chamado

Depois de preencher os campos, clique em:

```text
Submeter chamado
```

O chamado será armazenado no sistema de demonstração.

---

# 17. Status dos Chamados

Os chamados podem possuir os seguintes status:

```text
Aberto
Programada
Em Manutenção
Concluído
```

---

# 18. Iniciar Manutenção

Quando um chamado estiver:

```text
Aberto
```

ou:

```text
Programada
```

estará disponível o botão:

```text
Iniciar manutenção
```

Ao clicar, o status será alterado para:

```text
Em Manutenção
```

---

# 19. Alteração Visual da Máquina

Quando a manutenção é iniciada, a máquina passa a ser representada em azul.

Fluxo:

```text
Falha
  ↓
Vermelho
  ↓
Iniciar manutenção
  ↓
Azul
```

---

# 20. Concluir Manutenção

Quando o atendimento for finalizado, clique em:

```text
Concluir
```

O chamado será marcado como:

```text
Concluído
```

A máquina voltará a utilizar seu estado operacional normal.

---

# 21. Chamados Concluídos

Chamados concluídos deixam de aparecer na lista principal de chamados ativos.

Eles não são apagados.

Continuam armazenados localmente para fins de histórico.

---

# 22. Produtos

No menu lateral, acesse:

```text
Produtos
```

O módulo permite consultar e gerenciar produtos.

Entre as informações disponíveis estão:

- Código;
- Nome;
- Descrição.

---

# 23. Materiais

Acesse:

```text
Materiais
```

O módulo permite acompanhar materiais utilizados na produção.

As informações podem incluir:

- Código;
- Nome;
- Unidade;
- Estoque.

---

# 24. Máquinas

Acesse:

```text
Máquinas
```

O módulo apresenta os equipamentos cadastrados na fábrica.

Cada máquina pode possuir:

- Código;
- Nome;
- Capacidade;
- Disponibilidade.

---

# 25. Operações

Acesse:

```text
Operações
```

Esse módulo representa as etapas produtivas.

Uma operação pode estar relacionada a determinado produto.

---

# 26. Máquinas x Operações

Acesse:

```text
Máquinas x Operações
```

Esse módulo permite indicar quais máquinas podem executar determinadas operações.

Essa informação é utilizada durante a programação da produção.

---

# 27. BOM

Acesse:

```text
BOM
```

A BOM representa a estrutura de materiais de um produto.

Ela pode ser visualizada como uma árvore.

Exemplo:

```text
Produto
│
├── Material A
├── Material B
└── Material C
```

---

# 28. Planejamento

Acesse:

```text
Planejamento
```

Para realizar um planejamento:

1. Selecione o produto;
2. Informe a quantidade;
3. Informe a data limite;
4. Clique em **Executar Planejamento**.

---

# 29. Ordem de Produção

O planejamento pode gerar uma ordem de produção.

Acesse:

```text
Ordens de Produção
```

para acompanhar as ordens existentes.

---

# 30. Status da Ordem de Produção

Uma ordem pode passar por diferentes estados.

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

---

# 31. Programação

Acesse:

```text
Programação
```

Esse módulo é utilizado para programar a execução das operações.

O usuário poderá selecionar:

- Ordem;
- Operação;
- Máquina;
- Data/hora inicial.

O sistema utiliza a duração da operação para determinar o horário final.

---

# 32. Conexões entre Máquinas

Acesse:

```text
Conexões
```

O módulo apresenta as ligações existentes entre as máquinas da fábrica.

Cada conexão possui:

- Origem;
- Destino;
- Peso.

---

# 33. Grafo Industrial

Acesse:

```text
Grafo Industrial
```

Nesse módulo, as máquinas são representadas como vértices.

As conexões são representadas como arestas.

---

# 34. BFS

O sistema permite executar o algoritmo:

```text
BFS
```

Breadth-First Search.

Esse algoritmo percorre o grafo em largura.

---

# 35. DFS

O sistema também permite executar:

```text
DFS
```

Depth-First Search.

Esse algoritmo percorre o grafo em profundidade.

---

# 36. Dijkstra

O algoritmo de Dijkstra permite calcular o caminho de menor custo entre duas máquinas.

Para utilizar:

1. Selecione a máquina de origem;
2. Selecione a máquina de destino;
3. Execute o algoritmo.

O sistema exibirá:

- Caminho encontrado;
- Sequência de máquinas;
- Peso total.

---

# 37. Exemplo de Dijkstra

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

---

# 38. Busca Global

Na parte superior do sistema existe o campo:

```text
Buscar no sistema...
```

A busca permite encontrar informações relacionadas a:

- Produtos;
- Materiais;
- Máquinas;
- Operações;
- Ordens de produção;
- Módulos.

---

# 39. Notificações

O ícone de sino no Header apresenta notificações.

O sistema pode informar situações como:

- Ordens atrasadas;
- Ordens em produção;
- Programações existentes;
- Nenhuma pendência operacional.

---

# 40. Perfil do Usuário

No canto superior direito existe o avatar do operador:

```text
👷‍♂️
```

Clique nele para visualizar as informações da sessão.

---

# 41. Logout

No menu do perfil existe a opção:

```text
Sair do sistema
```

Ao clicar, o sistema solicita confirmação.

Depois da confirmação:

```text
Sessão encerrada
       ↓
Tela de Login
```

---

# 42. Armazenamento dos Chamados

Os chamados de manutenção são armazenados no navegador por meio do:

```text
localStorage
```

Chave utilizada:

```text
aps-industrial-maintenance-tickets
```

Essa funcionalidade é utilizada na versão acadêmica do sistema.

---

# 43. Dados do Backend

Os principais dados do sistema são obtidos através da API.

Exemplos:

- Produtos;
- Máquinas;
- Materiais;
- Operações;
- Ordens;
- Programações;
- Conexões.

---

# 44. Execução do Sistema

Para utilizar o sistema localmente, o backend e o frontend precisam estar em execução.

## Backend

```powershell
cd IndustrialAPS.API
dotnet run
```

## Frontend

```powershell
cd frontend
npm run dev
```

---

# 45. Endereços Locais

Frontend:

```text
http://localhost:5173
```

Backend:

```text
http://localhost:5237
```

Swagger:

```text
http://localhost:5237/swagger
```

---

# 46. Recomendações de Uso

Durante uma demonstração, recomenda-se seguir esta ordem:

```text
Login
   ↓
Dashboard
   ↓
Mapa da Fábrica
   ↓
Falha
   ↓
Manutenção
   ↓
Produtos
   ↓
BOM
   ↓
Máquinas
   ↓
Operações
   ↓
Conexões
   ↓
Grafo
   ↓
BFS / DFS / Dijkstra
   ↓
Planejamento
   ↓
Ordens de Produção
   ↓
Programação
```

---

# 47. Observações

O APS Industrial é um sistema desenvolvido para fins acadêmicos e demonstrativos.

Algumas funcionalidades foram simplificadas para facilitar a apresentação dos conceitos implementados.

Entre elas:

- Login local;
- Armazenamento de chamados em localStorage;
- Simulação de falhas;
- Simulação visual do fluxo industrial.

---

# 48. Conclusão

O APS Industrial permite ao usuário visualizar e interagir com diferentes aspectos de uma fábrica.

A aplicação integra:

- Gestão de recursos;
- Planejamento;
- Programação;
- Manutenção;
- Estruturas de dados;
- Árvores;
- Grafos;
- Algoritmos.

O sistema foi desenvolvido para demonstrar, de forma prática, como recursos computacionais podem ser aplicados a problemas encontrados em ambientes industriais.