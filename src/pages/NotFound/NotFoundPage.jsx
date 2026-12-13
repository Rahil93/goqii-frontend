import { useNavigate } from 'react-router-dom'
import { Button, Result } from 'antd'
import { ROUTES } from '../../constants/routes'

function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <Result
      status="404"
      title="404"
      subTitle="Sorry, the page you visited does not exist."
      extra={
        <Button type="primary" onClick={() => navigate(ROUTES.HOME)}>
          Back home
        </Button>
      }
    />
  )
}

export default NotFoundPage
