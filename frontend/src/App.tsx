import { BrowserRouter, Route, Routes } from 'react-router-dom';

import MainLayout from './layouts/MainLayout';

import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Materials from './pages/Materials';
import Planning from './pages/Planning';
import ProductionOrders from './pages/ProductionOrders';
import BOM from './pages/BOM';
import Machines from './pages/Machines';
import Schedules from './pages/Schedules';

// Página responsável pelo CRUD das operações industriais.
import Operations from './pages/Operations';

// Página responsável por associar máquinas às operações produtivas.
import MachineOperations from './pages/MachineOperations';

// Página responsável pelas conexões entre máquinas.
import Connections from './pages/Connections';

// Página responsável pelo Grafo Industrial.
import Graph from './pages/Graph';

import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/*
          Todas as páginas abaixo utilizam o MainLayout.

          Isso mantém Sidebar, conteúdo principal
          e estrutura visual iguais em todo o sistema.
        */}
        <Route element={<MainLayout />}>

          {/* ==============================
              VISÃO GERAL
              ============================== */}
          <Route
            path="/"
            element={<Dashboard />}
          />

          {/* ==============================
              PRODUTOS
              ============================== */}
          <Route
            path="/products"
            element={<Products />}
          />

          {/* ==============================
              MATERIAIS
              ============================== */}
          <Route
            path="/materials"
            element={<Materials />}
          />

          {/* ==============================
              BOM
              ============================== */}
          <Route
            path="/bom"
            element={<BOM />}
          />

          {/* ==============================
              PLANEJAMENTO
              ============================== */}
          {/* Planejamento integrado da produção */}
          <Route
            path="/planning"
            element={<Planning />}
          />
            
          {/* ==============================
              PROGRAMAÇÃO
              ============================== */}
          {/* Programação das Ordens de Produção */}
          <Route
            path="/schedules"
            element={<Schedules />}
          />

          {/* ==============================
              MÁQUINAS
              ============================== */}
          <Route
            path="/machines"
            element={<Machines />}
          />

          {/* ==============================
              OPERAÇÕES
              ============================== */}
          <Route
            path="/operations"
            element={<Operations />}
          />

          {/* ==============================
              MÁQUINAS X OPERAÇÕES
              ============================== */}
          <Route
            path="/machine-operations"
            element={<MachineOperations />}
          />

          {/* ==============================
              ORDENS DE PRODUÇÃO
              ============================== */}
          {/* Ordens geradas pelo Planejamento */}
          <Route
            path="/production-orders"
            element={<ProductionOrders />}
          />

          {/* ==============================
              CONEXÕES ENTRE MÁQUINAS
              ============================== */}
          <Route
            path="/connections"
            element={<Connections />}
          />

          {/* ==============================
              GRAFO INDUSTRIAL
              ============================== */}
          <Route
            path="/graph"
            element={<Graph />}
          />

        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;