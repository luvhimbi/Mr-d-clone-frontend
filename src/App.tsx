import { BrowserRouter } from 'react-router-dom';
import { ToastProvider } from './components/feedback/Toast';
import { ThemeProvider } from './app/providers/ThemeProvider';
import { AppRoutes } from './app/routes/AppRoutes';

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <ToastProvider>
          <AppRoutes />
        </ToastProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
