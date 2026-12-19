export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: {
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers,
    },
    credentials: 'same-origin',
  });
  if (res.status === 204) return undefined as T;

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    let message: string = data?.message ?? 'Ocurrió un error';
    if (res.status === 400) message = 'Revisa los datos ingresados';
    if (res.status === 429) message = 'Demasiados intentos, espera un minuto';
    if (res.status >= 502 && res.status <= 504) {
      message = 'El servidor está despertando. Espera unos segundos e inténtalo de nuevo';
    }
    throw new ApiError(res.status, message);
  }
  return data as T;
}