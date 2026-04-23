import { Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { InvoiceProvider } from './context/InvoiceContext';
import Sidebar from './components/Sidebar';
import InvoiceList from './pages/InvoiceList';
import InvoiceDetail from './pages/InvoiceDetail';

export default function App() {
  return (
    <ThemeProvider>
      <InvoiceProvider>
        <div className="flex min-h-screen font-spartan">
          <Sidebar />
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<InvoiceList />} />
              <Route path="/invoices/:id" element={<InvoiceDetail />} />
            </Routes>
          </div>
        </div>
      </InvoiceProvider>
    </ThemeProvider>
  );
}
