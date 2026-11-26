import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  Bell,
  Boxes,
  CalendarClock,
  CheckCircle2,
  CircleUserRound,
  ClipboardList,
  Factory,
  GitBranch,
  LayoutDashboard,
  Package,
  Search,
  Settings,
  TriangleAlert,
  UserRound,
  Wrench,
  X,
} from 'lucide-react';

import { useNavigate } from 'react-router-dom';

import api from '../services/api';

/*
 * ============================================================
 * HEADER GLOBAL DO APS
 * ============================================================
 *
 * Este componente controla:
 *
 * 1. Busca global
 * 2. Notificações
 * 3. Perfil do usuário
 */

interface SearchItem {
  id: string;
  title: string;
  subtitle: string;
  route: string;
  keywords: string;
}

interface SimpleEntity {
  id: number;
  code?: string;
  name?: string;
}

interface ProductionOrder {
  id: number;
  status: number | string;
  dueDate: string;

  product?: {
    id: number;
    code?: string;
    name?: string;
  };
}

interface ProductionSchedule {
  id: number;
  orderId: number;

  operation?: {
    name?: string;
  };

  machine?: {
    code?: string;
    name?: string;
  };
}

interface NotificationItem {
  id: string;
  title: string;
  description: string;
  route: string;
  type:
    | 'danger'
    | 'warning'
    | 'success'
    | 'info';
}

const Header = () => {
  const navigate = useNavigate();

  /*
   * ========================================================
   * BUSCA
   * ========================================================
   */
  const [
    search,
    setSearch,
  ] = useState('');

  const [
    searchOpen,
    setSearchOpen,
  ] = useState(false);

  const [
    dynamicSearchItems,
    setDynamicSearchItems,
  ] = useState<SearchItem[]>([]);

  /*
   * ========================================================
   * NOTIFICAÇÕES
   * ========================================================
   */
  const [
    notificationsOpen,
    setNotificationsOpen,
  ] = useState(false);

  const [
    notifications,
    setNotifications,
  ] = useState<NotificationItem[]>([]);

  /*
   * ========================================================
   * PERFIL
   * ========================================================
   */
  const [
    profileOpen,
    setProfileOpen,
  ] = useState(false);

  /*
   * ========================================================
   * MÓDULOS FIXOS DO SISTEMA
   * ========================================================
   */
  const moduleItems: SearchItem[] = [
    {
      id: 'dashboard',
      title: 'Dashboard',
      subtitle: 'Visão geral do sistema',
      route: '/',
      keywords:
        'dashboard painel inicio visão geral',
    },
    {
      id: 'planning',
      title: 'Planejamento',
      subtitle: 'Planejamento integrado da produção',
      route: '/planning',
      keywords:
        'planejamento aps produção planejar',
    },
    {
      id: 'schedules',
      title: 'Programação',
      subtitle: 'Programação das operações',
      route: '/schedules',
      keywords:
        'programação agenda schedule horário',
    },
    {
      id: 'products',
      title: 'Produtos',
      subtitle: 'Cadastro de produtos',
      route: '/products',
      keywords:
        'produto produtos cadastro',
    },
    {
      id: 'materials',
      title: 'Materiais',
      subtitle: 'Cadastro e estoque de materiais',
      route: '/materials',
      keywords:
        'material materiais estoque',
    },
    {
      id: 'machines',
      title: 'Máquinas',
      subtitle: 'Máquinas industriais',
      route: '/machines',
      keywords:
        'máquina maquinas máquinas equipamento',
    },
    {
      id: 'operations',
      title: 'Operações',
      subtitle: 'Operações produtivas',
      route: '/operations',
      keywords:
        'operação operações processo',
    },
    {
      id: 'machine-operations',
      title: 'Máquinas × Operações',
      subtitle: 'Compatibilidade produtiva',
      route: '/machine-operations',
      keywords:
        'máquina operação associação compatibilidade',
    },
    {
      id: 'orders',
      title: 'Ordens de Produção',
      subtitle: 'Acompanhamento das ordens',
      route: '/production-orders',
      keywords:
        'ordem ordens produção status',
    },
    {
      id: 'bom',
      title: 'Estrutura BOM',
      subtitle: 'Árvore de materiais dos produtos',
      route: '/bom',
      keywords:
        'bom árvore arvore estrutura materiais',
    },
    {
      id: 'connections',
      title: 'Conexões',
      subtitle: 'Conexões entre máquinas',
      route: '/connections',
      keywords:
        'conexão conexões máquinas arestas',
    },
    {
      id: 'graph',
      title: 'Grafo Industrial',
      subtitle: 'BFS, DFS e Dijkstra',
      route: '/graph',
      keywords:
        'grafo bfs dfs dijkstra caminho algoritmo',
    },
  ];

  /*
   * ========================================================
   * CARREGAR DADOS PARA BUSCA + NOTIFICAÇÕES
   * ========================================================
   */
  useEffect(() => {
    const loadHeaderData =
      async () => {
        try {
          const results =
            await Promise.allSettled([
              api.get('/products'),
              api.get('/materials'),
              api.get('/machines'),
              api.get('/operations'),
              api.get(
                '/productionorders'
              ),
              api.get('/schedules'),
            ]);

          /*
           * Helper para recuperar os dados
           * apenas quando a requisição funcionou.
           */
          const getData = (
            index: number
          ): unknown[] => {
            const result =
              results[index];

            if (
              result.status ===
              'fulfilled'
            ) {
              return Array.isArray(
                result.value.data
              )
                ? result.value.data
                : [];
            }

            return [];
          };

          const products =
            getData(
              0
            ) as SimpleEntity[];

          const materials =
            getData(
              1
            ) as SimpleEntity[];

          const machines =
            getData(
              2
            ) as SimpleEntity[];

          const operations =
            getData(
              3
            ) as SimpleEntity[];

          const orders =
            getData(
              4
            ) as ProductionOrder[];

          const schedules =
            getData(
              5
            ) as ProductionSchedule[];

          /*
           * ==================================================
           * OBJETOS PESQUISÁVEIS
           * ==================================================
           */
          const searchableItems:
            SearchItem[] = [];

          products.forEach(
            product => {
              searchableItems.push({
                id:
                  `product-${product.id}`,

                title:
                  product.name ??
                  `Produto #${product.id}`,

                subtitle:
                  `Produto • ${
                    product.code ??
                    `ID ${product.id}`
                  }`,

                route:
                  '/products',

                keywords:
                  `${
                    product.name ?? ''
                  } ${
                    product.code ?? ''
                  } produto`,
              });
            }
          );

          materials.forEach(
            material => {
              searchableItems.push({
                id:
                  `material-${material.id}`,

                title:
                  material.name ??
                  `Material #${material.id}`,

                subtitle:
                  `Material • ${
                    material.code ??
                    `ID ${material.id}`
                  }`,

                route:
                  '/materials',

                keywords:
                  `${
                    material.name ?? ''
                  } ${
                    material.code ?? ''
                  } material`,
              });
            }
          );

          machines.forEach(
            machine => {
              searchableItems.push({
                id:
                  `machine-${machine.id}`,

                title:
                  machine.name ??
                  `Máquina #${machine.id}`,

                subtitle:
                  `Máquina • ${
                    machine.code ??
                    `ID ${machine.id}`
                  }`,

                route:
                  '/machines',

                keywords:
                  `${
                    machine.name ?? ''
                  } ${
                    machine.code ?? ''
                  } máquina maquina`,
              });
            }
          );

          operations.forEach(
            operation => {
              searchableItems.push({
                id:
                  `operation-${operation.id}`,

                title:
                  operation.name ??
                  `Operação #${operation.id}`,

                subtitle:
                  'Operação industrial',

                route:
                  '/operations',

                keywords:
                  `${
                    operation.name ?? ''
                  } operação operacao`,
              });
            }
          );

          orders.forEach(
            order => {
              searchableItems.push({
                id:
                  `order-${order.id}`,

                title:
                  `Ordem #${order.id}`,

                subtitle:
                  order.product?.name
                    ? `Produção • ${order.product.name}`
                    : 'Ordem de Produção',

                route:
                  '/production-orders',

                keywords:
                  `ordem ${
                    order.id
                  } ${
                    order.product
                      ?.name ?? ''
                  } ${
                    order.product
                      ?.code ?? ''
                  }`,
              });
            }
          );

          setDynamicSearchItems(
            searchableItems
          );

          /*
           * ==================================================
           * NOTIFICAÇÕES
           * ==================================================
           */
          const newNotifications:
            NotificationItem[] = [];

          orders.forEach(
            order => {
              const status =
                normalizeStatus(
                  order.status
                );

              /*
               * Ordem atrasada.
               */
              if (
                status !== 3 &&
                new Date(
                  order.dueDate
                ).getTime() <
                  Date.now()
              ) {
                newNotifications.push({
                  id:
                    `delayed-${order.id}`,

                  title:
                    `Ordem #${order.id} atrasada`,

                  description:
                    order.product
                      ?.name ??
                    'Prazo da ordem vencido.',

                  route:
                    '/production-orders',

                  type:
                    'danger',
                });
              }

              /*
               * Ordem em produção.
               */
              if (status === 2) {
                newNotifications.push({
                  id:
                    `production-${order.id}`,

                  title:
                    `Ordem #${order.id} em produção`,

                  description:
                    order.product
                      ?.name ??
                    'Produção em andamento.',

                  route:
                    '/production-orders',

                  type:
                    'warning',
                });
              }
            }
          );

          /*
           * Programações existentes.
           */
          if (
            schedules.length > 0
          ) {
            newNotifications.push({
              id:
                'schedule-summary',

              title:
                'Programação ativa',

              description:
                `${schedules.length} operação(ões) programada(s).`,

              route:
                '/schedules',

              type:
                'info',
            });
          }

          /*
           * Se não houver pendências,
           * mostramos uma mensagem positiva.
           */
          if (
            newNotifications.length ===
            0
          ) {
            newNotifications.push({
              id:
                'system-ok',

              title:
                'Sistema em ordem',

              description:
                'Nenhuma pendência operacional encontrada.',

              route:
                '/',

              type:
                'success',
            });
          }

          setNotifications(
            newNotifications
          );
        } catch (error) {
          console.error(
            'Erro ao carregar dados do Header:',
            error
          );
        }
      };

    loadHeaderData();
  }, []);

  /*
   * ========================================================
   * NORMALIZA STATUS
   * ========================================================
   */
  const normalizeStatus = (
    status: number | string
  ) => {
    if (
      typeof status ===
      'number'
    ) {
      return status;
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

  /*
   * ========================================================
   * RESULTADOS DA BUSCA
   * ========================================================
   */
  const searchResults =
    useMemo(() => {
      const term =
        search
          .trim()
          .toLowerCase();

      if (!term) {
        return [];
      }

      const allItems = [
        ...moduleItems,
        ...dynamicSearchItems,
      ];

      return allItems
        .filter(
          item =>
            item.title
              .toLowerCase()
              .includes(term) ||

            item.subtitle
              .toLowerCase()
              .includes(term) ||

            item.keywords
              .toLowerCase()
              .includes(term)
        )
        .slice(
          0,
          8
        );
    }, [
      search,
      dynamicSearchItems,
    ]);

  /*
   * Navega para um resultado.
   */
  const openSearchItem = (
    item: SearchItem
  ) => {
    navigate(
      item.route
    );

    setSearch('');
    setSearchOpen(false);
  };

  /*
   * Enter abre o primeiro resultado.
   */
  const handleSearchKeyDown = (
    event:
      React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (
      event.key ===
        'Enter' &&
      searchResults.length > 0
    ) {
      openSearchItem(
        searchResults[0]
      );
    }

    if (
      event.key ===
      'Escape'
    ) {
      setSearch('');
      setSearchOpen(false);
    }
  };

  /*
   * ========================================================
   * ÍCONE DOS RESULTADOS
   * ========================================================
   */
  const getSearchIcon = (
    route: string
  ) => {
    switch (route) {
      case '/':
        return (
          <LayoutDashboard
            size={17}
          />
        );

      case '/products':
        return (
          <Package size={17} />
        );

      case '/materials':
        return (
          <Boxes size={17} />
        );

      case '/machines':
        return (
          <Settings size={17} />
        );

      case '/operations':
        return (
          <Wrench size={17} />
        );

      case '/production-orders':
        return (
          <ClipboardList
            size={17}
          />
        );

      case '/schedules':
        return (
          <CalendarClock
            size={17}
          />
        );

      case '/graph':
        return (
          <GitBranch size={17} />
        );

      default:
        return (
          <Factory size={17} />
        );
    }
  };

  /*
   * ========================================================
   * NOTIFICAÇÃO VISUAL
   * ========================================================
   */
  const getNotificationIcon = (
    type:
      NotificationItem['type']
  ) => {
    if (type === 'danger') {
      return (
        <TriangleAlert
          size={18}
          className="text-danger"
        />
      );
    }

    if (type === 'warning') {
      return (
        <Factory
          size={18}
          className="text-warning"
        />
      );
    }

    if (type === 'success') {
      return (
        <CheckCircle2
          size={18}
          className="text-success"
        />
      );
    }

    return (
      <CalendarClock
        size={18}
        className="text-primary"
      />
    );
  };

  /*
   * Não contamos a mensagem
   * "Sistema em ordem" como pendência.
   */
  const pendingNotifications =
    notifications.filter(
      notification =>
        notification.id !==
        'system-ok'
    ).length;

  return (
    <header className="topbar">

      {/* ==================================================
          BUSCA GLOBAL
         ================================================== */}
      <div
        className="topbar-search"
        style={{
          position:
            'relative',
        }}
      >

        <Search size={18} />

        <input
          type="text"
          value={search}
          placeholder="Buscar no sistema..."
          aria-label="Buscar no sistema"
          autoComplete="off"
          onFocus={() =>
            setSearchOpen(
              true
            )
          }
          onChange={
            event => {
              setSearch(
                event.target.value
              );

              setSearchOpen(
                true
              );
            }
          }
          onKeyDown={
            handleSearchKeyDown
          }
        />

        {search && (
          <button
            type="button"
            aria-label="Limpar busca"
            onClick={() =>
              setSearch('')
            }
            style={{
              border: 0,
              background:
                'transparent',
              display:
                'flex',
              alignItems:
                'center',
              padding: 0,
            }}
          >
            <X size={15} />
          </button>
        )}

        {/* RESULTADOS */}
        {searchOpen &&
          search.trim() && (

          <div
            className="shadow-sm"
            style={{
              position:
                'absolute',

              top:
                'calc(100% + 10px)',

              left: 0,

              width:
                '390px',

              maxWidth:
                '80vw',

              background:
                '#ffffff',

              border:
                '1px solid #e5e7eb',

              borderRadius:
                '10px',

              zIndex:
                2000,

              overflow:
                'hidden',
            }}
          >

            {searchResults.length >
            0 ? (

              searchResults.map(
                item => (

                  <button
                    type="button"
                    key={
                      item.id
                    }
                    onMouseDown={
                      event => {
                        event.preventDefault();

                        openSearchItem(
                          item
                        );
                      }
                    }
                    style={{
                      width:
                        '100%',

                      border: 0,

                      borderBottom:
                        '1px solid #f1f5f9',

                      background:
                        '#ffffff',

                      display:
                        'flex',

                      alignItems:
                        'center',

                      gap:
                        '12px',

                      padding:
                        '12px 14px',

                      textAlign:
                        'left',
                    }}
                  >

                    <div className="text-primary">
                      {getSearchIcon(
                        item.route
                      )}
                    </div>

                    <div>

                      <div
                        style={{
                          fontWeight:
                            600,
                          fontSize:
                            '14px',
                        }}
                      >
                        {
                          item.title
                        }
                      </div>

                      <div
                        className="text-muted"
                        style={{
                          fontSize:
                            '12px',
                        }}
                      >
                        {
                          item.subtitle
                        }
                      </div>

                    </div>

                  </button>

                )
              )

            ) : (

              <div className="p-3 text-muted small">
                Nenhum resultado encontrado.
              </div>

            )}

          </div>

        )}

      </div>

      {/* ==================================================
          AÇÕES DO HEADER
         ================================================== */}
      <div className="topbar-actions">

        {/* ==================================================
            NOTIFICAÇÕES
           ================================================== */}
        <div
          style={{
            position:
              'relative',
          }}
        >

          <button
            className="notification-button"
            type="button"
            title="Notificações"
            onClick={() => {
              setNotificationsOpen(
                current =>
                  !current
              );

              setProfileOpen(
                false
              );
            }}
          >

            <Bell size={20} />

            {pendingNotifications >
              0 && (
              <span className="notification-dot" />
            )}

          </button>

          {notificationsOpen && (

            <div
              className="shadow-sm"
              style={{
                position:
                  'absolute',

                right: 0,

                top:
                  'calc(100% + 12px)',

                width:
                  '340px',

                maxWidth:
                  '85vw',

                background:
                  '#ffffff',

                border:
                  '1px solid #e5e7eb',

                borderRadius:
                  '10px',

                zIndex:
                  2000,

                overflow:
                  'hidden',
              }}
            >

              <div className="p-3 border-bottom">

                <div className="fw-bold">
                  Notificações
                </div>

                <small className="text-muted">

                  {pendingNotifications >
                  0
                    ? `${pendingNotifications} pendência(s)`
                    : 'Nenhuma pendência'}

                </small>

              </div>

              {notifications.map(
                notification => (

                  <button
                    key={
                      notification.id
                    }
                    type="button"
                    onClick={() => {
                      navigate(
                        notification.route
                      );

                      setNotificationsOpen(
                        false
                      );
                    }}
                    style={{
                      width:
                        '100%',

                      border: 0,

                      borderBottom:
                        '1px solid #f1f5f9',

                      background:
                        '#ffffff',

                      textAlign:
                        'left',

                      padding:
                        '13px 14px',

                      display:
                        'flex',

                      gap:
                        '11px',
                    }}
                  >

                    <div>
                      {getNotificationIcon(
                        notification.type
                      )}
                    </div>

                    <div>

                      <div
                        style={{
                          fontWeight:
                            600,
                          fontSize:
                            '13px',
                        }}
                      >
                        {
                          notification.title
                        }
                      </div>

                      <div
                        className="text-muted"
                        style={{
                          fontSize:
                            '12px',
                        }}
                      >
                        {
                          notification.description
                        }
                      </div>

                    </div>

                  </button>

                )
              )}

            </div>

          )}

        </div>

        {/* ==================================================
            PERFIL
           ================================================== */}
        <div
          style={{
            position:
              'relative',
          }}
        >

          <button
            type="button"
            className="user-area"
            onClick={() => {
              setProfileOpen(
                current =>
                  !current
              );

              setNotificationsOpen(
                false
              );
            }}
            style={{
              border: 0,
              background:
                'transparent',
              cursor:
                'pointer',
            }}
          >

            <div className="user-avatar">
              UA
            </div>

            <div className="user-info">

              <strong>
                Usuário APS
              </strong>

              <span>
                Operador
              </span>

            </div>

          </button>

          {profileOpen && (

            <div
              className="shadow-sm"
              style={{
                position:
                  'absolute',

                right: 0,

                top:
                  'calc(100% + 12px)',

                width:
                  '260px',

                background:
                  '#ffffff',

                border:
                  '1px solid #e5e7eb',

                borderRadius:
                  '10px',

                zIndex:
                  2000,

                overflow:
                  'hidden',
              }}
            >

              <div className="p-3 border-bottom text-center">

                <div
                  className="user-avatar mx-auto mb-2"
                  style={{
                    width:
                      '46px',
                    height:
                      '46px',
                  }}
                >
                  UA
                </div>

                <strong>
                  Usuário APS
                </strong>

                <div className="text-muted small">
                  Operador do Sistema
                </div>

              </div>

              <div className="p-2">

                <div className="d-flex align-items-center gap-2 p-2">

                  <UserRound
                    size={17}
                    className="text-primary"
                  />

                  <div>

                    <div className="small fw-semibold">
                      Perfil
                    </div>

                    <div className="text-muted small">
                      Operador
                    </div>

                  </div>

                </div>

                <div className="d-flex align-items-center gap-2 p-2">

                  <Factory
                    size={17}
                    className="text-success"
                  />

                  <div>

                    <div className="small fw-semibold">
                      Sistema
                    </div>

                    <div className="text-muted small">
                      APS Industrial
                    </div>

                  </div>

                </div>

                <div className="d-flex align-items-center gap-2 p-2">

                  <CircleUserRound
                    size={17}
                  />

                  <div>

                    <div className="small fw-semibold">
                      Sessão
                    </div>

                    <div className="text-muted small">
                      Usuário local
                    </div>

                  </div>

                </div>

              </div>

            </div>

          )}

        </div>

      </div>

    </header>
  );
};

export default Header;