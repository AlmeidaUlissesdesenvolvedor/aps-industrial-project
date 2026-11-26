import {
  useEffect,
  useState,
} from 'react';

import type {
  FormEvent,
} from 'react';

import {
  useNavigate,
} from 'react-router-dom';

import {
  AlertTriangle,
  Eye,
  EyeOff,
  Factory,
  LockKeyhole,
  LogIn,
  ShieldCheck,
  UserRound,
} from 'lucide-react';

import {
  isAuthenticated,
  login,
} from '../services/authService';

import './Login.css';

/*
 * ============================================================
 * CONFIGURAÇÕES DE SEGURANÇA LOCAL
 * ============================================================
 */

const MAX_ATTEMPTS =
  5;

const BLOCK_TIME =
  30;

const ATTEMPTS_KEY =
  'aps-login-attempts';

const BLOCK_KEY =
  'aps-login-block-until';

const Login = () => {
  const navigate =
    useNavigate();

  const [
    username,
    setUsername,
  ] =
    useState('');

  const [
    password,
    setPassword,
  ] =
    useState('');

  const [
    showPassword,
    setShowPassword,
  ] =
    useState(false);

  const [
    error,
    setError,
  ] =
    useState('');

  const [
    loading,
    setLoading,
  ] =
    useState(false);

  const [
    remainingSeconds,
    setRemainingSeconds,
  ] =
    useState(0);

  /*
   * ========================================================
   * USUÁRIO JÁ ESTÁ LOGADO
   * ========================================================
   */
  useEffect(() => {
    if (
      isAuthenticated()
    ) {
      navigate(
        '/',
        {
          replace:
            true,
        }
      );
    }
  }, [
    navigate,
  ]);

  /*
   * ========================================================
   * CONTROLE DO BLOQUEIO TEMPORÁRIO
   * ========================================================
   */
  useEffect(() => {
    const updateTimer =
      () => {
        const blockUntil =
          Number(
            sessionStorage.getItem(
              BLOCK_KEY
            ) ?? 0
          );

        if (
          !blockUntil
        ) {
          setRemainingSeconds(
            0
          );

          return;
        }

        const difference =
          Math.ceil(
            (
              blockUntil -
              Date.now()
            ) /
              1000
          );

        if (
          difference <=
          0
        ) {
          sessionStorage.removeItem(
            BLOCK_KEY
          );

          sessionStorage.removeItem(
            ATTEMPTS_KEY
          );

          setRemainingSeconds(
            0
          );

          return;
        }

        setRemainingSeconds(
          difference
        );
      };

    updateTimer();

    const interval =
      window.setInterval(
        updateTimer,
        1000
      );

    return () =>
      window.clearInterval(
        interval
      );
  }, []);

  /*
   * ========================================================
   * VALIDA O CAMPO USUÁRIO DURANTE A DIGITAÇÃO
   *
   * Remove automaticamente:
   * ç
   * acentos
   * espaços
   * caracteres não permitidos
   * ========================================================
   */
  const handleUsernameChange = (
    value: string
  ) => {
    const sanitized =
      value.replace(
        /[^A-Za-z0-9._-]/g,
        ''
      );

    setUsername(
      sanitized
    );

    if (error) {
      setError('');
    }
  };

  /*
   * ========================================================
   * VALIDA SENHA DURANTE A DIGITAÇÃO
   * ========================================================
   */
  const handlePasswordChange = (
    value: string
  ) => {
    /*
     * Mantém apenas caracteres ASCII
     * visíveis e sem espaços.
     */
    const sanitized =
      value.replace(
        /[^\x21-\x7E]/g,
        ''
      );

    setPassword(
      sanitized
    );

    if (error) {
      setError('');
    }
  };

  /*
   * ========================================================
   * REGISTRA TENTATIVA INCORRETA
   * ========================================================
   */
  const registerFailedAttempt =
    () => {
      const currentAttempts =
        Number(
          sessionStorage.getItem(
            ATTEMPTS_KEY
          ) ?? 0
        ) + 1;

      sessionStorage.setItem(
        ATTEMPTS_KEY,
        String(
          currentAttempts
        )
      );

      if (
        currentAttempts >=
        MAX_ATTEMPTS
      ) {
        const blockUntil =
          Date.now() +
          BLOCK_TIME *
            1000;

        sessionStorage.setItem(
          BLOCK_KEY,
          String(
            blockUntil
          )
        );

        setRemainingSeconds(
          BLOCK_TIME
        );
      }
    };

  /*
   * ========================================================
   * SUBMISSÃO DO LOGIN
   * ========================================================
   */
  const handleSubmit =
    async (
      event:
        FormEvent<HTMLFormElement>
    ) => {
      event.preventDefault();

      setError('');

      /*
       * Impede tentativas durante bloqueio.
       */
      if (
        remainingSeconds >
        0
      ) {
        setError(
          `Muitas tentativas incorretas. Aguarde ${remainingSeconds} segundos.`
        );

        return;
      }

      if (
        !username.trim()
      ) {
        setError(
          'Informe o usuário.'
        );

        return;
      }

      if (
        !password
      ) {
        setError(
          'Informe a senha.'
        );

        return;
      }

      setLoading(
        true
      );

      try {
        const result =
          await login(
            username,
            password
          );

        if (
          !result.success
        ) {
          registerFailedAttempt();

          setError(
            result.message ??
              'Não foi possível entrar no sistema.'
          );

          return;
        }

        /*
         * Login correto:
         * limpa contador de tentativas.
         */
        sessionStorage.removeItem(
          ATTEMPTS_KEY
        );

        sessionStorage.removeItem(
          BLOCK_KEY
        );

        navigate(
          '/',
          {
            replace:
              true,
          }
        );
      } catch (
        loginError
      ) {
        console.error(
          'Erro durante login:',
          loginError
        );

        setError(
          'Não foi possível validar o acesso.'
        );
      } finally {
        setLoading(
          false
        );
      }
    };

  return (
    <div className="aps-login-page">

      {/* PAINEL INSTITUCIONAL */}
      <section className="aps-login-brand">

        <div className="aps-login-brand-content">

          <div className="aps-login-logo">

            <Factory
              size={32}
            />

          </div>

          <span className="aps-login-eyebrow">
            APS INDUSTRIAL
          </span>

          <h1>
            Produção inteligente,
            conectada e eficiente.
          </h1>

          <p>
            Sistema de Planejamento e
            Programação Avançada da Produção.
          </p>

          <div className="aps-login-features">

            <div>

              <ShieldCheck
                size={19}
              />

              <span>
                Acesso controlado ao sistema
              </span>

            </div>

            <div>

              <Factory
                size={19}
              />

              <span>
                Monitoramento industrial
              </span>

            </div>

            <div>

              <LockKeyhole
                size={19}
              />

              <span>
                Sessão protegida
              </span>

            </div>

          </div>

        </div>

        <div className="aps-login-brand-footer">
          APS Industrial • Produção Inteligente
        </div>

      </section>

      {/* ÁREA DO FORMULÁRIO */}
      <section className="aps-login-form-area">

        <div className="aps-login-card">

          <div className="aps-login-card-header">

            <div className="aps-login-mobile-logo">

              <Factory
                size={24}
              />

            </div>

            <h2>
              Acesso ao sistema
            </h2>

            <p>
              Informe suas credenciais para continuar.
            </p>

          </div>

          {error && (

            <div className="aps-login-error">

              <AlertTriangle
                size={18}
              />

              <span>
                {error}
              </span>

            </div>

          )}

          {remainingSeconds >
            0 && (

            <div className="aps-login-blocked">

              Acesso temporariamente bloqueado.

              <strong>
                {' '}
                Tente novamente em
                {' '}
                {remainingSeconds}s.
              </strong>

            </div>

          )}

          <form
            onSubmit={
              handleSubmit
            }
            noValidate
          >

            {/* USUÁRIO */}
            <div className="aps-login-field">

              <label
                htmlFor="username"
              >
                Usuário
              </label>

              <div className="aps-login-input-wrapper">

                <UserRound
                  size={18}
                />

                <input
                  id="username"
                  type="text"
                  value={
                    username
                  }
                  onChange={
                    event =>
                      handleUsernameChange(
                        event.target.value
                      )
                  }
                  placeholder="Digite seu usuário"
                  autoComplete="username"
                  maxLength={30}
                  disabled={
                    loading ||
                    remainingSeconds >
                      0
                  }
                  autoFocus
                />

              </div>

              <small>
                Somente letras, números, ponto, hífen e underline.
              </small>

            </div>

            {/* SENHA */}
            <div className="aps-login-field">

              <label
                htmlFor="password"
              >
                Senha
              </label>

              <div className="aps-login-input-wrapper">

                <LockKeyhole
                  size={18}
                />

                <input
                  id="password"
                  type={
                    showPassword
                      ? 'text'
                      : 'password'
                  }
                  value={
                    password
                  }
                  onChange={
                    event =>
                      handlePasswordChange(
                        event.target.value
                      )
                  }
                  placeholder="Digite sua senha"
                  autoComplete="current-password"
                  maxLength={64}
                  disabled={
                    loading ||
                    remainingSeconds >
                      0
                  }
                />

                <button
                  type="button"
                  className="aps-password-toggle"
                  onClick={() =>
                    setShowPassword(
                      current =>
                        !current
                    )
                  }
                  tabIndex={-1}
                  aria-label={
                    showPassword
                      ? 'Ocultar senha'
                      : 'Mostrar senha'
                  }
                >

                  {showPassword ? (

                    <EyeOff
                      size={18}
                    />

                  ) : (

                    <Eye
                      size={18}
                    />

                  )}

                </button>

              </div>

            </div>

            <button
              type="submit"
              className="aps-login-submit"
              disabled={
                loading ||
                remainingSeconds >
                  0
              }
            >

              {loading ? (

                <>
                  <span
                    className="spinner-border spinner-border-sm"
                    role="status"
                  />

                  Validando...
                </>

              ) : (

                <>
                  <LogIn
                    size={18}
                  />

                  Entrar no sistema
                </>

              )}

            </button>

          </form>

          <div className="aps-login-security">

            <ShieldCheck
              size={16}
            />

            <span>
              Credenciais verificadas utilizando hash SHA-256.
            </span>

          </div>

          <div className="aps-login-version">
            APS Industrial • v1.0
          </div>

        </div>

      </section>

    </div>
  );
};

export default Login;