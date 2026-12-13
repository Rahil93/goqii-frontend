import { Tag } from 'antd'
import { TASK_PRIORITIES } from '../../constants/tasks'

function TaskPriorityTag({ priority }) {
  const meta = TASK_PRIORITIES.find((p) => p.value === priority)
  return <Tag color={meta?.color}>{meta?.label ?? priority}</Tag>
}

export default TaskPriorityTag
