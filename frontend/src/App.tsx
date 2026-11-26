import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom';

import MainLayout from './layouts/MainLayout';

import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';

import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Materials from './pages/Materials';
import Planning from './pages/Planning';
import ProductionOrders from './pages/ProductionOrders';
import BOM from './pages/BOM';
import Machines from './pages/Machines';
import Schedules from './pages/Schedules';

import Operations from './pages/Operations';

import MachineOperations from './pages/MachineOperations';

import Connections from './pages/Connections';

import Graph from './pages/Graph';

import 'bootstrap/dist/css/bootstrap.min.css';

import './App.css';

function App() {
  return (
    <BrowserRouter>

      <Routes>

        {/* ==================================================
            LOGIN

            Esta é a única página pública do sistema.
           ================================================== */}
        <Route
          path="/login"
          element={
            <Login />
          }
        />

        {/* ==================================================
            ROTAS PROTEGIDAS

            Sem sessão válida, ProtectedRoute
            envia o usuário automaticamente para /login.
           ================================================== */}
        <Route
          element={
            <ProtectedRoute />
          }
        >

          {/*
            Todas as páginas internas utilizam
            o MainLayout.

            Assim continuamos utilizando:
            Sidebar + Header + conteúdo.
          */}
          <Route
            element={
              <MainLayout />
            }
          >

            {/* ==============================
                VISÃO GERAL
                ============================== */}
            <Route
              path="/"
              element={
                <Dashboard />
              }
            />

            {/* ==============================
                PRODUTOS
                ============================== */}
            <Route
              path="/products"
              element={
                <Products />
              }
            />

            {/* ==============================
                MATERIAIS
                ============================== */}
            <Route
              path="/materials"
              element={
                <Materials />
              }
            />

            {/* ==============================
                BOM
                ============================== */}
            <Route
              path="/bom"
              element={
                <BOM />
              }
            />

            {/* ==============================
                PLANEJAMENTO
                ============================== */}
            <Route
              path="/planning"
              element={
                <Planning />
              }
            />

            {/* ==============================
                PROGRAMAÇÃO
                ============================== */}
            <Route
              path="/schedules"
              element={
                <Schedules />
              }
            />

            {/* ==============================
                MÁQUINAS
                ============================== */}
            <Route
              path="/machines"
              element={
                <Machines />
              }
            />

            {/* ==============================
                OPERAÇÕES
                ============================== */}
            <Route
              path="/operations"
              element={
                <Operations />
              }
            />

            {/* ==============================
                MÁQUINAS X OPERAÇÕES
                ============================== */}
            <Route
              path="/machine-operations"
              element={
                <MachineOperations />
              }
            />

            {/* ==============================
                ORDENS DE PRODUÇÃO
                ============================== */}
            <Route
              path="/production-orders"
              element={
                <ProductionOrders />
              }
            />

            {/* ==============================
                CONEXÕES ENTRE MÁQUINAS
                ============================== */}
            <Route
              path="/connections"
              element={
                <Connections />
              }
            />

            {/* ==============================
                GRAFO INDUSTRIAL
                ============================== */}
            <Route
              path="/graph"
              element={
                <Graph />
              }
            />

            {/* ==================================================
                ROTA NÃO ENCONTRADA

                Qualquer endereço interno inexistente
                retorna para o Dashboard.
               ================================================== */}
            <Route
              path="*"
              element={
                <Navigate
                  to="/"
                  replace
                />
              }
            />

          </Route>

        </Route>

      </Routes>

    </BrowserRouter>
  );
}

export default App;