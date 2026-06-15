import { dev } from '$app/environment';
import { env } from '$env/dynamic/private';
import { SignJWT, jwtVerify } from 'jose';
import type { Cookies } from '@sveltejs/kit';
import type { RoleName, SafeUser } from './types';

const encoder = new TextEncoder();
const secret = encoder.encode(env.JWT_SECRET ?? 'локальный-секрет-для-проверки-типов-и-разработки');
export const TOKEN_COOKIE = 'token';

export async function createToken(user: SafeUser) {
  return new SignJWT({
    role: user.role,
    clientId: user.clientId,
    employeeId: user.employeeId
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(user.id))
    .setIssuedAt()
    .setExpirationTime('1h')
    .sign(secret);
}

export async function verifyToken(token: string) {
  const { payload } = await jwtVerify(token, secret, {
    algorithms: ['HS256']
  });

  return {
    userId: Number(payload.sub),
    role: payload.role as RoleName
  };
}

export function setTokenCookie(cookies: Cookies, token: string) {
  cookies.set(TOKEN_COOKIE, token, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: !dev,
    maxAge: 60 * 60
  });
}

export function clearTokenCookie(cookies: Cookies) {
  cookies.delete(TOKEN_COOKIE, {
    path: '/'
  });
}
