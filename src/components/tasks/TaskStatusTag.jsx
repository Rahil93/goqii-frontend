import { Tag } from 'antd'
import { TASK_STATUSES } from '../../constants/tasks'

function TaskStatusTag({ status }) {
  const meta = TASK_STATUSES.find((s) => s.value === status)
  return <Tag color={meta?.color}>{meta?.label ?? status}</Tag>
}

export default TaskStatusTag
