import {
  Navigate,
  Outlet,
} from 'react-router-dom';

import {
  isAuthenticated,
} from '../services/authService';

/*
 * ============================================================
 * ROTA PROTEGIDA
 * ============================================================
 *
 * Qualquer página colocada dentro deste componente
 * exige uma sessão válida.
 *
 * Sem login:
 * usuário é redirecionado para /login.
 */

const ProtectedRoute =
  () => {
    if (
      !isAuthenticated()
    ) {
      return (
        <Navigate
          to="/login"
          replace
        />
      );
    }

    return <Outlet />;
  };

export default ProtectedRoute;