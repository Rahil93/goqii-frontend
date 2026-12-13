import { useEffect, useMemo, useState } from 'react'
import { Select, Spin } from 'antd'
import { usersApi } from '../../api/usersApi'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { sanitizeText } from '../../utils/sanitize'

const SEARCH_MAX = 100

const formatUser = (user) => `${user.firstname} ${user.lastname} (${user.email})`

/**
 * Admin-only user picker with debounced server-side search.
 * Works as a controlled antd form control (value / onChange).
 *
 * @param {object} [initialOwner] { id, firstname, lastname, email } so the current
 *   owner has a label before any search results load.
 */
function OwnerSelect({ value, onChange, initialOwner, placeholder = 'Select an owner', ...rest }) {
  const [search, setSearch] = useState('')
  const term = useDebouncedValue(sanitizeText(search).slice(0, SEARCH_MAX), 300)
  const [result, setResult] = useState({ term: null, users: [] })
  const [selected, setSelected] = useState(initialOwner ?? null)

  useEffect(() => {
    const controller = new AbortController()

    usersApi
      .list({ search: term }, { signal: controller.signal })
      .then((res) => setResult({ term, users: res.data ?? [] }))
      .catch((error) => {
        if (!error.canceled) setResult({ term, users: [] })
      })

    return () => controller.abort()
  }, [term])

  const loading = result.term !== term

  const options = useMemo(() => {
    const users = [...result.users]
    for (const known of [selected, initialOwner]) {
      if (known && !users.some((u) => u.id === known.id)) users.unshift(known)
    }
    return users.map((user) => ({ value: user.id, label: formatUser(user), user }))
  }, [result.users, selected, initialOwner])

  const handleChange = (nextValue, option) => {
    setSelected(option?.user ?? null)
    setSearch('')
    onChange?.(nextValue)
  }

  return (
    <Select
      {...rest}
      value={value}
      onChange={handleChange}
      placeholder={placeholder}
      options={options}
      allowClear
      showSearch={{ filterOption: false, onSearch: setSearch }}
      notFoundContent={loading ? <Spin size="small" /> : 'No users found'}
    />
  )
}

export default OwnerSelect
