import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ChevronRight } from 'lucide-react';
import { useInvoices } from '../context/InvoiceContext';
import FilterDropdown from '../components/FilterDropdown';
import StatusBadge from '../components/StatusBadge';
import InvoiceForm from '../components/InvoiceForm';
import emptyStateImage from '../Assets/Email campaign.png';
import { CirclePlus } from 'lucide-react'

function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatCurrency(amount) {
  return `£ ${Number(amount).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 md:py-24 px-4">
      <img 
        src={emptyStateImage} 
        alt="No invoices" 
        className="w-32 md:w-48 h-auto mb-8 md:mb-10"
      />
      <h2 className="text-2xl font-bold text-dark-1 dark:text-white mb-4">There is nothing here</h2>
      <p className="text-light-3 text-center max-w-xs text-sm leading-relaxed">
        Create an invoice by clicking the <br />
        <strong className="text-dark-1 dark:text-white">New Invoice</strong> button and get started
      </p>
    </div>
  );
}

export default function InvoiceList() {
  const navigate = useNavigate();
  const { invoices, loading, filter } = useInvoices();
  const [showForm, setShowForm] = useState(false);

  const count = invoices.length;
  const subtitle = filter === 'all'
    ? (count === 0 ? 'No invoices' : `There are ${count} total invoice${count !== 1 ? 's' : ''}`)
    : (count === 0 ? `No ${filter} invoices` : `${count} ${filter} invoice${count !== 1 ? 's' : ''}`);

  return (
    <main className="main-content min-h-screen py-8 md:py-12 lg:py-14 pt-[88px] md:pt-8">
      {/* Header - Responsive flex layout */}
      <div className="mb-8 md:mb-12 lg:mb-16">
        {/* Mobile: Single row with title, button, filter */}
        <div className="md:hidden flex items-center justify-between gap-2 mb-3">
          <h1 className="text-2xl font-bold text-dark-1 dark:text-white flex-shrink-0">Invoices</h1>
          <button
            onClick={() => setShowForm(true)}
            className="btn-primary flex items-center justify-center gap-2 whitespace-nowrap flex-shrink-0 px-4 h-10"
            aria-label="Create new invoice"
          >
            <Plus size={16} className="flex-shrink-0" />
            <span className="text-xs">New</span>
          </button>
          <div className="flex-shrink-0">
            <FilterDropdown />
          </div>
        </div>
        {/* Mobile: Subtitle below */}
        <p className="md:hidden text-light-3 text-xs mb-4">{subtitle}</p>
        
        {/* Tablet and Desktop layout */}
        <div className="hidden md:flex md:flex-col gap-3 md:gap-6">
          <div className="flex items-baseline justify-between gap-2 sm:gap-4">
            <h1 className="text-3xl lg:text-4xl font-bold text-dark-1 dark:text-white">Invoices</h1>
            <button
              onClick={() => setShowForm(true)}
              className="btn-primary flex items-center justify-center gap-2 sm:gap-3 whitespace-nowrap flex-shrink-0"
              aria-label="Create new invoice"
            >
              <Plus size={20} className="flex-shrink-0" />
              <span className="text-sm md:text-base">New Invoice</span>
            </button>
          </div>
          <div className="flex items-center justify-between gap-4 sm:gap-6">
            <p className="text-light-3 text-xs md:text-sm">{subtitle}</p>
            <FilterDropdown />
          </div>
        </div>
      </div>

      {/* Invoice List */}
      {loading ? (
        <div className="flex justify-center py-24" role="status" aria-label="Loading invoices">
          <div className="w-10 h-10 border-4 border-purple border-t-transparent rounded-full animate-spin" />
        </div>
      ) : invoices.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="flex flex-col gap-3 md:gap-4" aria-label="Invoice list">
          {invoices.map(invoice => (
            <li key={invoice.id}>
              <button
                className="invoice-card w-full text-left"
                onClick={() => navigate(`/invoices/${invoice.id}`)}
                aria-label={`View invoice ${invoice.id} for ${invoice.clientName}`}
              >
                {/* Mobile layout (320px - 767px) */}
                <div className="md:hidden flex flex-col gap-4 w-full">
                  <div className="flex justify-between items-start gap-2">
                    <span className="font-bold text-dark-1 dark:text-white text-xs md:text-sm break-all">
                      <span className="text-light-3">#</span>{invoice.id}
                    </span>
                    <span className="text-dark-1 dark:text-white font-bold text-xs md:text-sm text-right flex-shrink-0">{invoice.clientName}</span>
                  </div>
                  <div className="flex justify-between items-center gap-2">
                    <div className="min-w-0">
                      <p className="text-light-3 text-xs mb-1">Due {formatDate(invoice.paymentDue)}</p>
                      <p className="text-dark-1 dark:text-white font-bold text-sm">{formatCurrency(invoice.total)}</p>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <StatusBadge status={invoice.status} />
                      <ChevronRight size={16} className="text-purple" />
                    </div>
                  </div>
                </div>

                {/* Tablet layout (768px - 1023px) */}
                <div className="hidden md:grid lg:hidden grid-cols-[80px_1fr_120px_100px_auto] items-center gap-3 w-full">
                  <span className="font-bold text-dark-1 dark:text-white text-xs break-all">
                    <span className="text-light-3">#</span>{invoice.id}
                  </span>
                  <span className="text-light-3 text-xs truncate">{invoice.clientName}</span>
                  <span className="text-dark-1 dark:text-white font-bold text-xs justify-self-end">{formatCurrency(invoice.total)}</span>
                  <StatusBadge status={invoice.status} />
                  <ChevronRight size={16} className="text-purple" />
                </div>

                {/* Desktop layout (1024px+) */}
                <div className="hidden lg:grid grid-cols-[100px_140px_1fr_120px_100px_auto] items-center gap-4 w-full">
                  <span className="font-bold text-dark-1 dark:text-white text-sm">
                    <span className="text-light-3">#</span>{invoice.id}
                  </span>
                  <span className="text-light-3 text-sm">Due {formatDate(invoice.paymentDue)}</span>
                  <span className="text-light-3 text-sm">{invoice.clientName}</span>
                  <span className="text-dark-1 dark:text-white font-bold text-sm justify-self-end">
                    {formatCurrency(invoice.total)}
                  </span>
                  <StatusBadge status={invoice.status} />
                  <ChevronRight size={16} className="text-purple ml-2" />
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Invoice Form Drawer */}
      {showForm && (
        <InvoiceForm onClose={() => setShowForm(false)} />
      )}
    </main>
  );
}
