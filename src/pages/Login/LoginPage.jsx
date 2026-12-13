import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Alert, App, Button, Form, Input, Typography } from 'antd'
import { LockOutlined, MailOutlined } from '@ant-design/icons'
import AuthLayout from '../../components/AuthLayout/AuthLayout'
import { useAuth } from '../../hooks/useAuth'
import { ROUTES } from '../../constants/routes'
import { toFormFields } from '../../utils/formErrors'
import { getSafeRedirect } from '../../utils/navigation'

const { Text } = Typography

function LoginPage() {
  const [form] = Form.useForm()
  const [submitting, setSubmitting] = useState(false)
  const [authError, setAuthError] = useState(null)
  const { login } = useAuth()
  const { message } = App.useApp()
  const navigate = useNavigate()
  const location = useLocation()

  const redirectTo = getSafeRedirect(location)

  const handleSubmit = async ({ email, password }) => {
    setSubmitting(true)
    setAuthError(null)
    try {
      const res = await login({ email: email.trim(), password })
      message.success(res.message ?? 'Login successful')
      navigate(redirectTo, { replace: true })
    } catch (error) {
      if (error.status === 401) {
        setAuthError(error.message)
      } else if (error.status === 422 && Object.keys(error.errors).length > 0) {
        form.setFields(toFormFields(error.errors))
      } else {
        message.error(error.message)
      }
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to manage your tasks"
      footer={
        <Text type="secondary">
          Don&apos;t have an account? <Link to={ROUTES.REGISTER}>Sign up</Link>
        </Text>
      }
    >
      {authError && (
        <Alert type="error" title={authError} showIcon style={{ marginBottom: 16 }} />
      )}

      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        onFinish={handleSubmit}
        onValuesChange={() => authError && setAuthError(null)}
        disabled={submitting}
      >
        <Form.Item
          label="Email"
          name="email"
          rules={[
            { required: true, whitespace: true, message: 'Please enter your email' },
            { type: 'email', message: 'Please enter a valid email address' },
          ]}
        >
          <Input prefix={<MailOutlined />} placeholder="john@example.com" autoComplete="email" />
        </Form.Item>

        <Form.Item
          label="Password"
          name="password"
          rules={[{ required: true, message: 'Please enter your password' }]}
        >
          <Input.Password
            prefix={<LockOutlined />}
            placeholder="Your password"
            autoComplete="current-password"
          />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" block size="large" loading={submitting}>
            Log in
          </Button>
        </Form.Item>
      </Form>
    </AuthLayout>
  )
}

export default LoginPage
