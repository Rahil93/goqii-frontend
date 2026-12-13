import { Flex, Spin } from 'antd'

function FullPageLoader() {
  return (
    <Flex align="center" justify="center" style={{ minHeight: '100vh' }}>
      <Spin size="large" />
    </Flex>
  )
}

export default FullPageLoader
