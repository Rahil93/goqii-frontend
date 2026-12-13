import { useNavigate } from 'react-router-dom'
import { Button, Result } from 'antd'
import { DEFAULT_AUTHENTICATED_ROUTE } from '../../constants/routes'

function ForbiddenPage() {
  const navigate = useNavigate()

  return (
    <Result
      status="403"
      title="403"
      subTitle="Sorry, you are not allowed to access this page."
      extra={
        <Button type="primary" onClick={() => navigate(DEFAULT_AUTHENTICATED_ROUTE)}>
          Back to tasks
        </Button>
      }
    />
  )
}

export default ForbiddenPage
