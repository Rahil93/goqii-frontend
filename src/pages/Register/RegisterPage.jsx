import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { App, Button, Col, Form, Input, Row, Typography } from 'antd'
import { LockOutlined, MailOutlined, UserOutlined } from '@ant-design/icons'
import AuthLayout from '../../components/AuthLayout/AuthLayout'
import { authApi } from '../../api/authApi'
import { ROUTES } from '../../constants/routes'
import { toFormFields } from '../../utils/formErrors'

const { Text } = Typography

// Mirrors the backend rules in UsersTable::validationDefault().
const nameRules = (label) => [
  { required: true, whitespace: true, message: `Please enter your ${label}` },
  { max: 255, message: `${label} must be at most 255 characters` },
]

function RegisterPage() {
  const [form] = Form.useForm()
  const [submitting, setSubmitting] = useState(false)
  const { message } = App.useApp()
  const navigate = useNavigate()

  const handleSubmit = async ({ firstname, lastname, email, password }) => {
    setSubmitting(true)
    try {
      const res = await authApi.register({
        firstname: firstname.trim(),
        lastname: lastname.trim(),
        email: email.trim(),
        password,
      })
      message.success(res.message ?? 'Registration successful. Please log in.')
      navigate(ROUTES.LOGIN)
    } catch (error) {
      if (error.status === 422 && Object.keys(error.errors).length > 0) {
        form.setFields(toFormFields(error.errors))
      } else {
        message.error(error.message)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Sign up to start managing your tasks"
      footer={
        <Text type="secondary">
          Already have an account? <Link to={ROUTES.LOGIN}>Log in</Link>
        </Text>
      }
    >
      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        onFinish={handleSubmit}
        disabled={submitting}
        autoComplete="on"
      >
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item label="First name" name="firstname" rules={nameRules('first name')}>
              <Input prefix={<UserOutlined />} placeholder="John" autoComplete="given-name" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item label="Last name" name="lastname" rules={nameRules('last name')}>
              <Input prefix={<UserOutlined />} placeholder="Doe" autoComplete="family-name" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          label="Email"
          name="email"
          rules={[
            { required: true, whitespace: true, message: 'Please enter your email' },
            { type: 'email', message: 'Please enter a valid email address' },
            { max: 255, message: 'Email must be at most 255 characters' },
          ]}
        >
          <Input prefix={<MailOutlined />} placeholder="john@example.com" autoComplete="email" />
        </Form.Item>

        <Form.Item
          label="Password"
          name="password"
          hasFeedback
          rules={[
            { required: true, message: 'Please enter a password' },
            { min: 8, message: 'Password must be at least 8 characters long' },
          ]}
        >
          <Input.Password
            prefix={<LockOutlined />}
            placeholder="At least 8 characters"
            autoComplete="new-password"
          />
        </Form.Item>

        <Form.Item
          label="Confirm password"
          name="confirmPassword"
          dependencies={['password']}
          hasFeedback
          rules={[
            { required: true, message: 'Please confirm your password' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('password') === value) {
                  return Promise.resolve()
                }
                return Promise.reject(new Error('Passwords do not match'))
              },
            }),
          ]}
        >
          <Input.Password
            prefix={<LockOutlined />}
            placeholder="Re-enter your password"
            autoComplete="new-password"
          />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" block size="large" loading={submitting}>
            Create account
          </Button>
        </Form.Item>
      </Form>
    </AuthLayout>
  )
}

export default RegisterPage
