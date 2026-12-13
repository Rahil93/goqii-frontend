import { useCallback, useEffect, useMemo, useState } from 'react'
import { tasksApi } from '../api/tasksApi'
import { buildListParams } from '../utils/taskForm'
import { DEFAULT_PAGE_SIZE } from '../constants/tasks'

const INITIAL_QUERY = {
  page: 1,
  limit: DEFAULT_PAGE_SIZE,
  status: undefined,
  ownerId: undefined,
  sort: undefined,
  direction: undefined,
}

/**
 * Paginated, filterable, sortable task list.
 * Stale requests are aborted when the query changes.
 */
export const useTasks = ({ isAdmin = false } = {}) => {
  const [query, setQuery] = useState(INITIAL_QUERY)
  const [reloadKey, setReloadKey] = useState(0)
  const [result, setResult] = useState({ params: null, reloadKey: -1, tasks: [], pagination: null, error: null })

  const params = useMemo(() => buildListParams(query, { isAdmin }), [query, isAdmin])

  useEffect(() => {
    const controller = new AbortController()

    tasksApi
      .list(params, { signal: controller.signal })
      .then((res) => {
        setResult({ params, reloadKey, tasks: res.data ?? [], pagination: res.pagination ?? null, error: null })
      })
      .catch((error) => {
        if (error.canceled) return
        setResult((prev) => ({ ...prev, params, reloadKey, error }))
      })

    return () => controller.abort()
  }, [params, reloadKey])

  // Loading until the latest response matches the current request.
  const loading = result.params !== params || result.reloadKey !== reloadKey

  const setPage = useCallback((page, limit) => {
    setQuery((prev) => ({
      ...prev,
      // Changing the page size starts over from page 1.
      page: limit && limit !== prev.limit ? 1 : page,
      limit: limit ?? prev.limit,
    }))
  }, [])

  const setSort = useCallback((sort, direction) => {
    setQuery((prev) => ({ ...prev, page: 1, sort, direction }))
  }, [])

  const setFilters = useCallback((filters) => {
    setQuery((prev) => ({ ...prev, ...filters, page: 1 }))
  }, [])

  const clearFilters = useCallback(() => {
    setQuery((prev) => ({ ...prev, status: undefined, ownerId: undefined, page: 1 }))
  }, [])

  const refetch = useCallback(() => setReloadKey((key) => key + 1), [])

  /** Patch one task in the current list (optimistic updates). */
  const updateTaskLocally = useCallback((id, patch) => {
    setResult((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) => (task.id === id ? { ...task, ...patch } : task)),
    }))
  }, [])

  return {
    tasks: result.tasks,
    pagination: result.pagination,
    error: loading ? null : result.error,
    loading,
    query,
    setPage,
    setSort,
    setFilters,
    clearFilters,
    refetch,
    updateTaskLocally,
  }
}
