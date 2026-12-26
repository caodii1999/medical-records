import { BrowserRouter } from 'react-router';
import { AuthProvider } from './features/auth/AuthProvider';
import { AppRoutes } from './routes/AppRoutes';

export function App() {
  return (
    <BrowserRouter basename="/app">
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
