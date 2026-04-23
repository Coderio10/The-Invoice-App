import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { useInvoices } from '../context/InvoiceContext';
import StatusBadge from '../components/StatusBadge';
import DeleteModal from '../components/DeleteModal';
import InvoiceForm from '../components/InvoiceForm';

function formatDate(dateStr) {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatCurrency(amount) {
  return `£ ${Number(amount).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function InvoiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getInvoice, deleteInvoice, markAsPaid } = useInvoices();

  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDelete, setShowDelete] = useState(false);
  const [showEdit, setShowEdit] = useState(false);

  const loadInvoice = async () => {
    try {
      const data = await getInvoice(id);
      setInvoice(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInvoice();
  }, [id]);

  const handleDelete = async () => {
    await deleteInvoice(id);
    navigate('/');
  };

  const handleMarkPaid = async () => {
    await markAsPaid(id);
    loadInvoice();
  };

  const handleEditClose = () => {
    setShowEdit(false);
    loadInvoice();
  };

  if (loading) {
    return (
      <main className="main-content flex items-center justify-center min-h-screen pt-[88px] md:pt-0">
        <div className="w-10 h-10 border-4 border-purple border-t-transparent rounded-full animate-spin" role="status" aria-label="Loading" />
      </main>
    );
  }

  if (!invoice) {
    return (
      <main className="main-content flex items-center justify-center min-h-screen pt-[88px] md:pt-0">
        <div className="text-center">
          <p className="text-light-3 mb-4">Invoice not found</p>
          <button onClick={() => navigate('/')} className="btn-primary">Go Back</button>
        </div>
      </main>
    );
  }

  return (
    <main className="main-content py-6 md:py-8 lg:py-12 pt-[88px] md:pt-6">
      <div className="flex flex-col gap-6">
        {/* Back link */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 md:gap-4 font-bold text-dark-1 dark:text-white hover:text-light-3 transition-colors w-fit"
          aria-label="Go back to invoice list"
        >
          <ChevronLeft size={18} md:size={20} className="text-purple flex-shrink-0" />
          <span className="text-sm md:text-base">Go back</span>
        </button>

        {/* Status Bar */}
        <div className="bg-white dark:bg-dark-3 rounded-lg p-4 md:p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <span className="text-light-3 text-xs md:text-sm">Status</span>
            <StatusBadge status={invoice.status} />
          </div>
        </div>

        {/* Desktop actions - hidden on mobile */}
        <div className="hidden md:flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowEdit(true)}
            className="btn-secondary text-xs md:text-base px-4 md:px-6"
            aria-label="Edit invoice"
          >
            Edit
          </button>
          <button
            onClick={() => setShowDelete(true)}
            className="btn-danger text-xs md:text-base px-4 md:px-6"
            aria-label="Delete invoice"
          >
            Delete
          </button>
          {invoice.status !== 'paid' && invoice.status !== 'draft' && (
            <button
              onClick={handleMarkPaid}
              className="btn-primary text-xs md:text-base px-4 md:px-6"
              aria-label="Mark invoice as paid"
            >
              Mark as Paid
            </button>
          )}
          {invoice.status === 'draft' && (
            <button
              onClick={() => setShowEdit(true)}
              className="btn-primary text-xs md:text-base px-4 md:px-6"
              aria-label="Edit and send draft invoice"
            >
              Edit &amp; Send
            </button>
          )}
        </div>

        {/* Invoice Body */}
        <div className="bg-white dark:bg-dark-3 rounded-lg p-4 md:p-8 lg:p-12 shadow-sm">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between mb-6 md:mb-8 gap-4">
            <div className="min-w-0">
              <p className="font-bold text-dark-1 dark:text-white text-sm md:text-base mb-1 break-all">
                <span className="text-light-3">#</span>{invoice.id}
              </p>
              <p className="text-light-3 text-sm truncate">{invoice.description}</p>
            </div>
            <div className="text-light-3 text-sm text-left md:text-right flex-shrink-0">
            {invoice.senderAddress?.street && <p>{invoice.senderAddress.street}</p>}
            {invoice.senderAddress?.city && <p>{invoice.senderAddress.city}</p>}
            {invoice.senderAddress?.postCode && <p>{invoice.senderAddress.postCode}</p>}
            {invoice.senderAddress?.country && <p>{invoice.senderAddress.country}</p>}
          </div>
        </div>

        {/* Meta Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-8 mb-8 md:mb-10">
          <div className="min-w-0">
            <p className="text-light-3 text-xs md:text-sm mb-2 md:mb-3">Invoice Date</p>
            <p className="font-bold text-dark-1 dark:text-white text-sm md:text-base">{formatDate(invoice.createdAt)}</p>
            <p className="text-light-3 text-xs md:text-sm mt-4 md:mt-6 mb-2 md:mb-3">Payment Due</p>
            <p className="font-bold text-dark-1 dark:text-white text-sm md:text-base">{formatDate(invoice.paymentDue)}</p>
          </div>
          <div className="min-w-0">
            <p className="text-light-3 text-xs md:text-sm mb-2 md:mb-3">Bill To</p>
            <p className="font-bold text-dark-1 dark:text-white text-sm md:text-base mb-1 md:mb-2 truncate">{invoice.clientName}</p>
            {invoice.clientAddress && (
              <div className="text-light-3 text-xs md:text-sm">
                {invoice.clientAddress.street && <p className="truncate">{invoice.clientAddress.street}</p>}
                {invoice.clientAddress.city && <p className="truncate">{invoice.clientAddress.city}</p>}
                {invoice.clientAddress.postCode && <p className="truncate">{invoice.clientAddress.postCode}</p>}
                {invoice.clientAddress.country && <p className="truncate">{invoice.clientAddress.country}</p>}
              </div>
            )}
          </div>
          <div className="col-span-2 md:col-span-1 min-w-0">
            <p className="text-light-3 text-xs md:text-sm mb-2 md:mb-3">Sent to</p>
            <p className="font-bold text-dark-1 dark:text-white text-sm md:text-base break-all">{invoice.clientEmail}</p>
          </div>
        </div>

        {/* Items Table */}
        <div className="bg-light-1 dark:bg-dark-4 rounded-t-lg p-4 md:p-6 lg:p-8 overflow-x-auto">
          <div className="hidden md:grid grid-cols-[minmax(0,1fr)_60px_120px_120px] gap-4 mb-6 text-xs md:text-sm">
            <span className="text-light-3 font-bold">Item Name</span>
            <span className="text-light-3 font-bold text-center">QTY.</span>
            <span className="text-light-3 font-bold text-right">Price</span>
            <span className="text-light-3 font-bold text-right">Total</span>
          </div>

          {invoice.items?.map((item, idx) => (
            <div key={idx} className="flex md:grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_60px_120px_120px] gap-2 md:gap-4 mb-4 md:mb-6 last:mb-0 justify-between md:justify-normal">
              <div className="md:contents">
                <p className="font-bold text-dark-1 dark:text-white text-xs md:text-sm break-words">{item.name}</p>
                <p className="md:hidden text-light-3 text-xs">{item.quantity} x {formatCurrency(item.price)}</p>
              </div>
              <span className="hidden md:block text-light-3 font-bold text-xs md:text-sm text-center">{item.quantity}</span>
              <span className="hidden md:block text-light-3 font-bold text-xs md:text-sm text-right">{formatCurrency(item.price)}</span>
              <span className="font-bold text-dark-1 dark:text-white text-xs md:text-sm md:text-right">{formatCurrency(item.total)}</span>
            </div>
          ))}
        </div>

        {/* Total */}
        <div className="bg-dark-5 dark:bg-dark-1 rounded-b-lg p-4 md:p-6 lg:p-8 flex items-center justify-between">
          <span className="text-white text-xs md:text-sm">Amount Due</span>
          <span className="text-white font-bold text-xl md:text-2xl lg:text-3xl">{formatCurrency(invoice.total)}</span>
        </div>
        </div>
      </div>

      {/* Mobile action buttons - fixed at bottom */}
      <div className="fixed md:hidden bottom-0 left-0 right-0 bg-dark-2 dark:bg-dark-2 border-t border-dark-3 p-4 flex gap-2 justify-center z-40">
        <button
          onClick={() => setShowEdit(true)}
          className="btn-secondary flex-1 text-xs px-4 py-3"
          aria-label="Edit invoice"
        >
          Edit
        </button>
        <button
          onClick={() => setShowDelete(true)}
          className="btn-danger flex-1 text-xs px-4 py-3"
          aria-label="Delete invoice"
        >
          Delete
        </button>
        {invoice.status !== 'paid' && invoice.status !== 'draft' && (
          <button
            onClick={handleMarkPaid}
            className="btn-primary flex-1 text-xs px-4 py-3"
            aria-label="Mark invoice as paid"
          >
            Mark as Paid
          </button>
        )}
        {invoice.status === 'draft' && (
          <button
            onClick={() => setShowEdit(true)}
            className="btn-primary flex-1 text-xs px-4 py-3"
            aria-label="Edit and send draft invoice"
          >
            Edit &amp; Send
          </button>
        )}
      </div>
      {/* Add padding to prevent content overlap with fixed buttons on mobile */}
      <div className="md:hidden h-24" />

      {showDelete && (
        <DeleteModal
          invoiceId={invoice.id}
          onConfirm={handleDelete}
          onCancel={() => setShowDelete(false)}
        />
      )}
      {showEdit && (
        <InvoiceForm invoice={invoice} onClose={handleEditClose} />
      )}
    </main>
  );
}
