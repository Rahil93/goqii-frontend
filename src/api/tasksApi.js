import client from './client'

const encodeId = (id) => encodeURIComponent(String(id))

/**
 * @param {object} params already whitelisted by buildListParams()
 * @param {{ signal?: AbortSignal }} [options]
 */
export const list = (params, { signal } = {}) => client.get('/tasks', { params, signal })

export const get = (id) => client.get(`/tasks/${encodeId(id)}`)

export const create = (data) => client.post('/tasks', data)

/** Partial update: send only the changed fields. */
export const update = (id, data) => client.patch(`/tasks/${encodeId(id)}`, data)

export const updateStatus = (id, status) => client.patch(`/tasks/${encodeId(id)}/status`, { status })

export const remove = (id) => client.delete(`/tasks/${encodeId(id)}`)

export const tasksApi = { list, get, create, update, updateStatus, remove }
