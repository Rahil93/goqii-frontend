import { Card, Typography } from 'antd'
import './AuthLayout.css'

const { Title, Text } = Typography

/**
 * Centered card shell shared by the auth pages (register, login, ...).
 */
function AuthLayout({ title, subtitle, footer, children }) {
  return (
    <div className="auth-layout">
      <Card className="auth-layout__card">
        <div className="auth-layout__header">
          <Title level={3} className="auth-layout__title">
            {title}
          </Title>
          {subtitle && <Text type="secondary">{subtitle}</Text>}
        </div>

        {children}

        {footer && <div className="auth-layout__footer">{footer}</div>}
      </Card>
    </div>
  )
}

export default AuthLayout
