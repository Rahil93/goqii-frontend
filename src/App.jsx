import { BrowserRouter } from 'react-router-dom'
import { App as AntApp, ConfigProvider } from 'antd'
import AuthProvider from './context/AuthProvider'
import AppRoutes from './routes/AppRoutes'

const theme = {
  token: {
    colorPrimary: '#1677ff',
    borderRadius: 8,
  },
}

function App() {
  return (
    <ConfigProvider theme={theme}>
      {/* antd <App> provides context-aware message/notification/modal via App.useApp() */}
      <AntApp>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AuthProvider>
      </AntApp>
    </ConfigProvider>
  )
}

export default App
