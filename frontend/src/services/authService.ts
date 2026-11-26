/*
 * ============================================================
 * AUTENTICAÇÃO LOCAL - APS INDUSTRIAL
 * ============================================================
 *
 * Esta autenticação é utilizada para demonstração acadêmica.
 *
 * IMPORTANTE:
 * - A senha NÃO é armazenada em texto puro.
 * - A comparação é feita utilizando SHA-256.
 * - A sessão é armazenada no sessionStorage.
 *
 * Em ambiente de produção, o ideal seria:
 * Backend + Banco de Dados + Hash seguro + JWT.
 */

export interface AuthUser {
  username: string;
  name: string;
  role: string;
  loginAt: string;
}

const SESSION_KEY =
  'aps-industrial-auth-session';

/*
 * Usuário de demonstração.
 */
const DEMO_USERNAME =
  'operador';

/*
 * SHA-256 da senha:
 *
 * Aps@2026
 *
 * A senha em texto puro NÃO fica armazenada
 * no código de autenticação.
 */
const DEMO_PASSWORD_HASH =
  'd14581ed3deb5f1b10cd3a2c3192f772cb236350c88264166eb2635813089326';

/*
 * ============================================================
 * GERA HASH SHA-256
 * ============================================================
 */
const sha256 = async (
  value: string
): Promise<string> => {
  const encoder =
    new TextEncoder();

  const data =
    encoder.encode(
      value
    );

  const hashBuffer =
    await crypto.subtle.digest(
      'SHA-256',
      data
    );

  const hashArray =
    Array.from(
      new Uint8Array(
        hashBuffer
      )
    );

  return hashArray
    .map(
      byte =>
        byte
          .toString(16)
          .padStart(
            2,
            '0'
          )
    )
    .join('');
};

/*
 * ============================================================
 * VALIDAÇÃO DO NOME DE USUÁRIO
 * ============================================================
 *
 * Permitido:
 * letras A-Z
 * números 0-9
 * ponto
 * hífen
 * underline
 *
 * Não permite:
 * espaço
 * ç
 * acentos
 * caracteres especiais
 */
export const isValidUsername = (
  username: string
) => {
  const regex =
    /^[A-Za-z0-9._-]{3,30}$/;

  return regex.test(
    username
  );
};

/*
 * ============================================================
 * VALIDAÇÃO DA SENHA
 * ============================================================
 *
 * Entre 8 e 64 caracteres.
 *
 * Aceita caracteres ASCII visíveis.
 * Não aceita espaço, ç ou caracteres acentuados.
 */
export const isValidPassword = (
  password: string
) => {
  const regex =
    /^[\x21-\x7E]{8,64}$/;

  return regex.test(
    password
  );
};

/*
 * ============================================================
 * LOGIN
 * ============================================================
 */
export const login = async (
  username: string,
  password: string
): Promise<
  {
    success: boolean;
    message?: string;
  }
> => {
  const normalizedUsername =
    username
      .trim()
      .toLowerCase();

  if (
    !isValidUsername(
      normalizedUsername
    )
  ) {
    return {
      success:
        false,

      message:
        'Usuário inválido. Utilize apenas letras, números, ponto, hífen ou underline.',
    };
  }

  if (
    !isValidPassword(
      password
    )
  ) {
    return {
      success:
        false,

      message:
        'Senha inválida. Utilize no mínimo 8 caracteres, sem espaços ou acentos.',
    };
  }

  /*
   * Calcula o hash apenas no momento
   * da validação.
   */
  const passwordHash =
    await sha256(
      password
    );

  const usernameMatches =
    normalizedUsername ===
    DEMO_USERNAME;

  const passwordMatches =
    passwordHash ===
    DEMO_PASSWORD_HASH;

  if (
    !usernameMatches ||
    !passwordMatches
  ) {
    return {
      success:
        false,

      /*
       * Não informamos se foi usuário ou senha
       * que estava incorreto.
       *
       * Isso segue uma prática comum de segurança.
       */
      message:
        'Usuário ou senha inválidos.',
    };
  }

  const user:
    AuthUser =
    {
      username:
        DEMO_USERNAME,

      name:
        'Usuário APS',

      role:
        'Operador',

      loginAt:
        new Date()
          .toISOString(),
    };

  /*
   * sessionStorage:
   *
   * A sessão permanece enquanto a aba
   * do navegador estiver aberta.
   */
  sessionStorage.setItem(
    SESSION_KEY,
    JSON.stringify(
      user
    )
  );

  return {
    success:
      true,
  };
};

/*
 * ============================================================
 * VERIFICA SE EXISTE SESSÃO
 * ============================================================
 */
export const isAuthenticated =
  (): boolean => {
    try {
      const session =
        sessionStorage.getItem(
          SESSION_KEY
        );

      if (!session) {
        return false;
      }

      const parsed =
        JSON.parse(
          session
        ) as AuthUser;

      return Boolean(
        parsed.username &&
        parsed.name &&
        parsed.role
      );
    } catch {
      sessionStorage.removeItem(
        SESSION_KEY
      );

      return false;
    }
  };

/*
 * ============================================================
 * RECUPERA USUÁRIO LOGADO
 * ============================================================
 */
export const getCurrentUser =
  (): AuthUser | null => {
    try {
      const session =
        sessionStorage.getItem(
          SESSION_KEY
        );

      if (!session) {
        return null;
      }

      return JSON.parse(
        session
      ) as AuthUser;
    } catch {
      return null;
    }
  };

/*
 * ============================================================
 * LOGOUT
 * ============================================================
 */
export const logout =
  () => {
    sessionStorage.removeItem(
      SESSION_KEY
    );
  };