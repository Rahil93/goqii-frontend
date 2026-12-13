import { Button, Flex, Select } from 'antd'
import { ClearOutlined } from '@ant-design/icons'
import OwnerSelect from './OwnerSelect'
import { TASK_STATUSES } from '../../constants/tasks'
import { useAuth } from '../../hooks/useAuth'
import { canAssignOwner } from '../../utils/permissions'

/**
 * Status filter for everyone; owner filter for admins only.
 */
function TaskFilters({ status, ownerId, onChange, onClear }) {
  const { user } = useAuth()
  const showOwner = canAssignOwner(user)
  const hasFilters = Boolean(status || ownerId)

  return (
    <Flex wrap gap={12} align="center">
      <Select
        allowClear
        placeholder="All statuses"
        value={status}
        onChange={(value) => onChange({ status: value })}
        options={TASK_STATUSES.map(({ value, label }) => ({ value, label }))}
        style={{ minWidth: 160 }}
        aria-label="Filter by status"
      />

      {showOwner && (
        <OwnerSelect
          value={ownerId}
          onChange={(value) => onChange({ ownerId: value })}
          placeholder="All owners"
          style={{ minWidth: 260 }}
          aria-label="Filter by owner"
        />
      )}

      {hasFilters && (
        <Button icon={<ClearOutlined />} onClick={onClear}>
          Clear filters
        </Button>
      )}
    </Flex>
  )
}

export default TaskFilters
