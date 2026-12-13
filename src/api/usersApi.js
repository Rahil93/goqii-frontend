import client from './client'

/**
 * Admin only. Returns at most 50 users: { id, firstname, lastname, email }.
 * @param {{ search?: string }} [query]
 * @param {{ signal?: AbortSignal }} [options]
 */
export const list = ({ search } = {}, { signal } = {}) =>
  client.get('/users', { params: search ? { search } : undefined, signal })

export const usersApi = { list }
