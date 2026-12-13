import { useState } from 'react'
import {
  Alert,
  App,
  Button,
  Card,
  Empty,
  Flex,
  Layout,
  Popconfirm,
  Select,
  Space,
  Table,
  Tooltip,
  Typography,
} from 'antd'
import { DeleteOutlined, EditOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons'
import AppHeader from '../../components/AppHeader/AppHeader'
import TaskFilters from '../../components/tasks/TaskFilters'
import TaskFormModal from '../../components/tasks/TaskFormModal'
import TaskPriorityTag from '../../components/tasks/TaskPriorityTag'
import { tasksApi } from '../../api/tasksApi'
import { useAuth } from '../../hooks/useAuth'
import { useTasks } from '../../hooks/useTasks'
import { canAssignOwner, canManageTask } from '../../utils/permissions'
import { formatDateTime, parseApiDate, startOfToday } from '../../utils/date'
import { PAGE_SIZE_OPTIONS, TASK_STATUSES } from '../../constants/tasks'

const { Title, Text, Paragraph } = Typography

const STATUS_OPTIONS = TASK_STATUSES.map(({ value, label }) => ({ value, label }))

const toAntOrder = (sort, direction, field) => {
  if (sort !== field) return null
  return direction === 'desc' ? 'descend' : 'ascend'
}

function TasksPage() {
  const { user } = useAuth()
  const { message } = App.useApp()
  const isAdmin = canAssignOwner(user)
  const {
    tasks,
    pagination,
    loading,
    error,
    query,
    setPage,
    setSort,
    setFilters,
    clearFilters,
    refetch,
    updateTaskLocally,
  } = useTasks({ isAdmin })

  const [modal, setModal] = useState({ open: false, task: null })
  const [busyIds, setBusyIds] = useState(() => new Set())
  const [today] = useState(startOfToday)

  const setBusy = (id, busy) =>
    setBusyIds((prev) => {
      const next = new Set(prev)
      if (busy) next.add(id)
      else next.delete(id)
      return next
    })

  const handleActionError = (error) => {
    if (error.status === 404) {
      message.error('Task not found or you no longer have access to it.')
      refetch()
    } else if (error.status === 403) {
      message.error("You don't have permission to do that.")
    } else {
      message.error(error.message)
    }
  }

  const handleStatusChange = async (task, status) => {
    const previous = task.status
    updateTaskLocally(task.id, { status }) // optimistic
    setBusy(task.id, true)
    try {
      await tasksApi.updateStatus(task.id, status)
      message.success('Status updated')
    } catch (error) {
      updateTaskLocally(task.id, { status: previous })
      handleActionError(error)
    } finally {
      setBusy(task.id, false)
    }
  }

  const handleDelete = async (task) => {
    setBusy(task.id, true)
    try {
      const res = await tasksApi.remove(task.id)
      message.success(res.message ?? 'Task deleted')
      // Deleting the last row of a page moves back one page.
      if (tasks.length === 1 && query.page > 1) setPage(query.page - 1)
      else refetch()
    } catch (error) {
      handleActionError(error)
    } finally {
      setBusy(task.id, false)
    }
  }

  const handleTableChange = (pager, _filters, sorter) => {
    const order = Array.isArray(sorter) ? sorter[0] : sorter
    const sort = order?.order ? order.field : undefined
    const direction = order?.order === 'descend' ? 'desc' : order?.order ? 'asc' : undefined

    if (sort !== query.sort || direction !== query.direction) {
      setSort(sort, direction)
    } else {
      setPage(pager.current, pager.pageSize)
    }
  }

  const closeModal = () => setModal({ open: false, task: null })
  const handleSaved = () => {
    closeModal()
    refetch()
  }

  const buildColumns = () => {
    const cols = [
      {
        title: 'Title',
        dataIndex: 'title',
        sorter: true,
        sortOrder: toAntOrder(query.sort, query.direction, 'title'),
        render: (title, task) => (
          <div style={{ minWidth: 180 }}>
            <Text strong>{title}</Text>
            {task.description && (
              <Paragraph type="secondary" ellipsis={{ rows: 1, tooltip: task.description }} style={{ margin: 0 }}>
                {task.description}
              </Paragraph>
            )}
          </div>
        ),
      },
      {
        title: 'Status',
        dataIndex: 'status',
        width: 160,
        sorter: true,
        sortOrder: toAntOrder(query.sort, query.direction, 'status'),
        render: (status, task) => (
          <Select
            size="small"
            value={status}
            options={STATUS_OPTIONS}
            onChange={(value) => handleStatusChange(task, value)}
            disabled={!canManageTask(user, task) || busyIds.has(task.id)}
            style={{ width: 130 }}
            aria-label={`Status of ${task.title}`}
          />
        ),
      },
      {
        title: 'Priority',
        dataIndex: 'priority',
        width: 110,
        sorter: true,
        sortOrder: toAntOrder(query.sort, query.direction, 'priority'),
        render: (priority) => <TaskPriorityTag priority={priority} />,
      },
      {
        title: 'Due date',
        dataIndex: 'due_date',
        width: 120,
        sorter: true,
        sortOrder: toAntOrder(query.sort, query.direction, 'due_date'),
        render: (dueDate, task) => {
          if (!dueDate) return <Text type="secondary">—</Text>
          const overdue = task.status !== 'done' && parseApiDate(dueDate)?.isBefore(today)
          return overdue ? (
            <Tooltip title="Overdue">
              <Text type="danger">{dueDate}</Text>
            </Tooltip>
          ) : (
            dueDate
          )
        },
      },
    ]

    if (isAdmin) {
      cols.push({
        title: 'Owner',
        dataIndex: 'owner',
        width: 180,
        render: (owner) =>
          owner ? (
            <Tooltip title={owner.email}>
              {owner.firstname} {owner.lastname}
            </Tooltip>
          ) : (
            <Text type="secondary">Unassigned</Text>
          ),
      })
    }

    cols.push(
      {
        title: 'Created',
        dataIndex: 'created',
        width: 150,
        sorter: true,
        sortOrder: toAntOrder(query.sort, query.direction, 'created'),
        render: (created) => <Text type="secondary">{formatDateTime(created)}</Text>,
      },
      {
        title: 'Actions',
        key: 'actions',
        width: 110,
        fixed: 'right',
        render: (_, task) =>
          canManageTask(user, task) ? (
            <Space>
              <Tooltip title="Edit">
                <Button
                  type="text"
                  icon={<EditOutlined />}
                  onClick={() => setModal({ open: true, task })}
                  disabled={busyIds.has(task.id)}
                  aria-label={`Edit ${task.title}`}
                />
              </Tooltip>
              <Popconfirm
                title="Delete this task?"
                description="This cannot be undone."
                okText="Delete"
                okButtonProps={{ danger: true }}
                onConfirm={() => handleDelete(task)}
              >
                <Tooltip title="Delete">
                  <Button
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    loading={busyIds.has(task.id)}
                    aria-label={`Delete ${task.title}`}
                  />
                </Tooltip>
              </Popconfirm>
            </Space>
          ) : null,
      },
    )

    return cols
  }

  const columns = buildColumns()

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <AppHeader />
      <Layout.Content style={{ padding: 24 }}>
        <Card>
          <Flex justify="space-between" align="center" wrap gap={12} style={{ marginBottom: 16 }}>
            <div>
              <Title level={3} style={{ margin: 0 }}>
                {isAdmin ? 'All tasks' : 'My tasks'}
              </Title>
              <Text type="secondary">
                {isAdmin ? 'You can see and manage every user’s tasks.' : 'Tasks you own.'}
              </Text>
            </div>
            <Space>
              <Tooltip title="Refresh">
                <Button icon={<ReloadOutlined />} onClick={refetch} aria-label="Refresh" />
              </Tooltip>
              <Button type="primary" icon={<PlusOutlined />} onClick={() => setModal({ open: true, task: null })}>
                New task
              </Button>
            </Space>
          </Flex>

          <div style={{ marginBottom: 16 }}>
            <TaskFilters
              status={query.status}
              ownerId={query.ownerId}
              onChange={setFilters}
              onClear={clearFilters}
            />
          </div>

          {error && (
            <Alert
              type="error"
              showIcon
              title={error.message}
              action={<Button onClick={refetch}>Retry</Button>}
              style={{ marginBottom: 16 }}
            />
          )}

          <Table
            rowKey="id"
            columns={columns}
            dataSource={tasks}
            loading={loading}
            onChange={handleTableChange}
            scroll={{ x: 'max-content' }}
            locale={{ emptyText: <Empty description="No tasks yet" /> }}
            pagination={{
              current: pagination?.page ?? query.page,
              pageSize: pagination?.limit ?? query.limit,
              total: pagination?.total ?? 0,
              showSizeChanger: true,
              pageSizeOptions: PAGE_SIZE_OPTIONS,
              showTotal: (total, [from, to]) => `${from}-${to} of ${total} tasks`,
            }}
          />
        </Card>
      </Layout.Content>

      <TaskFormModal
        key={modal.task?.id ?? 'new'}
        open={modal.open}
        task={modal.task}
        onCancel={closeModal}
        onSaved={handleSaved}
      />
    </Layout>
  )
}

export default TasksPage
