import { useState } from 'react'
import { Avatar, Button, Flex, Layout, Tag, Typography } from 'antd'
import { LogoutOutlined, UserOutlined } from '@ant-design/icons'
import { useAuth } from '../../hooks/useAuth'
import './AppHeader.css'

const { Text } = Typography

/**
 * App top bar. Reads the user from AuthContext, so it needs no props.
 */
function AppHeader() {
  const { user, isAdmin, logout } = useAuth()
  const [loggingOut, setLoggingOut] = useState(false)

  const handleLogout = async () => {
    setLoggingOut(true)
    await logout()
  }

  return (
    <Layout.Header className="app-header">
      <Text strong className="app-header__brand">
        GOQII
      </Text>

      <Flex align="center" gap={12}>
        <Avatar icon={<UserOutlined />} />
        <Text className="app-header__name">
          {user?.firstname} {user?.lastname}
        </Text>
        <Tag color={isAdmin ? 'gold' : 'blue'}>{user?.role}</Tag>
        <Button icon={<LogoutOutlined />} onClick={handleLogout} loading={loggingOut}>
          Logout
        </Button>
      </Flex>
    </Layout.Header>
  )
}

export default AppHeader
