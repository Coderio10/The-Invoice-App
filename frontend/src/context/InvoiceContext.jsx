import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const InvoiceContext = createContext();

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export function InvoiceProvider({ children }) {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetchInvoices = useCallback(async () => {
    try {
      setLoading(true);
      const url = filter === 'all' ? `${API_BASE}/invoices` : `${API_BASE}/invoices?status=${filter}`;
      const res = await fetch(url);
      const data = await res.json();
      setInvoices(data);
    } catch (err) {
      console.error('Failed to fetch invoices:', err);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const createInvoice = async (data) => {
    const res = await fetch(`${API_BASE}/invoices`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const newInvoice = await res.json();
    await fetchInvoices();
    return newInvoice;
  };

  const updateInvoice = async (id, data) => {
    const res = await fetch(`${API_BASE}/invoices/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const updated = await res.json();
    await fetchInvoices();
    return updated;
  };

  const deleteInvoice = async (id) => {
    await fetch(`${API_BASE}/invoices/${id}`, { method: 'DELETE' });
    await fetchInvoices();
  };

  const markAsPaid = async (id) => {
    const res = await fetch(`${API_BASE}/invoices/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'paid' }),
    });
    const updated = await res.json();
    await fetchInvoices();
    return updated;
  };

  const getInvoice = async (id) => {
    const res = await fetch(`${API_BASE}/invoices/${id}`);
    return res.json();
  };

  return (
    <InvoiceContext.Provider value={{
      invoices, loading, filter, setFilter,
      createInvoice, updateInvoice, deleteInvoice, markAsPaid, getInvoice, fetchInvoices
    }}>
      {children}
    </InvoiceContext.Provider>
  );
}

export function useInvoices() {
  return useContext(InvoiceContext);
}
