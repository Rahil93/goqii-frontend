import { useState } from 'react'
import { App, Col, DatePicker, Form, Input, Modal, Row, Select } from 'antd'
import OwnerSelect from './OwnerSelect'
import { tasksApi } from '../../api/tasksApi'
import { useAuth } from '../../hooks/useAuth'
import { canAssignOwner } from '../../utils/permissions'
import { sanitizeText } from '../../utils/sanitize'
import { diffPayload, toFormValues, toTaskPayload } from '../../utils/taskForm'
import { toFormFields } from '../../utils/formErrors'
import { startOfToday } from '../../utils/date'
import {
  DATE_FORMAT,
  DESCRIPTION_MAX,
  TASK_PRIORITIES,
  TASK_STATUSES,
  TITLE_MAX,
} from '../../constants/tasks'

const STATUS_OPTIONS = TASK_STATUSES.map(({ value, label }) => ({ value, label }))
const PRIORITY_OPTIONS = TASK_PRIORITIES.map(({ value, label }) => ({ value, label }))

// Mirrors TasksTable::validationDefault() in the backend.
const titleRules = [
  { required: true, message: 'Please enter a title' },
  { max: TITLE_MAX, message: `Title must be at most ${TITLE_MAX} characters` },
  {
    validator: (_, value) =>
      value && !sanitizeText(value) ? Promise.reject(new Error('Title cannot be blank')) : Promise.resolve(),
  },
]

/**
 * Create (task = null) or edit a task.
 * onSaved() is called whenever the list should be refreshed.
 */
function TaskFormModal({ open, task, onCancel, onSaved }) {
  const [form] = Form.useForm()
  const [saving, setSaving] = useState(false)
  const { user } = useAuth()
  const { message } = App.useApp()
  const isEdit = Boolean(task)
  const isAdmin = canAssignOwner(user)

  const handleFinish = async (values) => {
    const payload = toTaskPayload(values, { isAdmin })

    let data = payload
    if (isEdit) {
      data = diffPayload(toTaskPayload(toFormValues(task), { isAdmin }), payload)
      if (Object.keys(data).length === 0) {
        message.info('No changes to save')
        onCancel()
        return
      }
    }

    setSaving(true)
    try {
      const res = isEdit ? await tasksApi.update(task.id, data) : await tasksApi.create(data)
      message.success(res.message ?? (isEdit ? 'Task updated' : 'Task created'))
      onSaved()
    } catch (error) {
      if (error.status === 422 && Object.keys(error.errors).length > 0) {
        form.setFields(toFormFields(error.errors))
      } else if (error.status === 404) {
        message.error('Task not found or you no longer have access to it.')
        onSaved()
      } else if (error.status === 403) {
        message.error("You don't have permission to do that.")
      } else {
        message.error(error.message)
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      title={isEdit ? 'Edit task' : 'New task'}
      okText={isEdit ? 'Save changes' : 'Create task'}
      onOk={() => form.submit()}
      onCancel={onCancel}
      confirmLoading={saving}
      destroyOnHidden
      maskClosable={!saving}
      width={600}
    >
      <Form
        form={form}
        layout="vertical"
        requiredMark="optional"
        initialValues={toFormValues(task)}
        onFinish={handleFinish}
        disabled={saving}
        preserve={false}
      >
        <Form.Item label="Title" name="title" rules={titleRules} required>
          <Input placeholder="What needs to be done?" maxLength={TITLE_MAX} showCount autoFocus />
        </Form.Item>

        <Form.Item
          label="Description"
          name="description"
          rules={[{ max: DESCRIPTION_MAX, message: `Description must be at most ${DESCRIPTION_MAX} characters` }]}
        >
          <Input.TextArea
            placeholder="Add more details (optional)"
            maxLength={DESCRIPTION_MAX}
            showCount
            autoSize={{ minRows: 3, maxRows: 8 }}
          />
        </Form.Item>

        <Row gutter={16}>
          <Col xs={24} sm={8}>
            <Form.Item label="Status" name="status" rules={[{ required: true, message: 'Please select a status' }]}>
              <Select options={STATUS_OPTIONS} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={8}>
            <Form.Item
              label="Priority"
              name="priority"
              rules={[{ required: true, message: 'Please select a priority' }]}
            >
              <Select options={PRIORITY_OPTIONS} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={8}>
            <Form.Item label="Due date" name="due_date">
              <DatePicker
                format={DATE_FORMAT}
                style={{ width: '100%' }}
                // Past dates can't be picked for new tasks; existing ones may already be overdue.
                disabledDate={isEdit ? undefined : (current) => current && current < startOfToday()}
              />
            </Form.Item>
          </Col>
        </Row>

        {isAdmin && (
          <Form.Item
            label="Owner"
            name="owner_id"
            extra={isEdit ? undefined : 'Leave empty to assign the task to yourself.'}
            rules={isEdit ? [{ required: true, message: 'Please select an owner' }] : []}
          >
            <OwnerSelect initialOwner={task?.owner} />
          </Form.Item>
        )}
      </Form>
    </Modal>
  )
}

export default TaskFormModal
