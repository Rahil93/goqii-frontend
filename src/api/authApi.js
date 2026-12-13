import client from './client'

/**
 * @param {{ firstname: string, lastname: string, email: string, password: string }} payload
 */
export const register = (payload) => client.post('/users/register', payload)

/**
 * @param {{ email: string, password: string }} credentials
 */
export const login = (credentials) => client.post('/users/login', credentials)

export const me = () => client.get('/users/me')

export const logout = () => client.post('/users/logout')

export const authApi = { register, login, me, logout }
