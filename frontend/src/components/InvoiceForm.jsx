import { useState, useEffect, useRef } from 'react';
import { ChevronDown, Trash2 } from 'lucide-react';
import { useInvoices } from '../context/InvoiceContext';

const PAYMENT_TERMS = ['Net 1 Day', 'Net 7 Days', 'Net 14 Days', 'Net 30 Days'];

const emptyItem = () => ({ name: '', quantity: 1, price: 0, total: 0 });

const defaultForm = {
  senderAddress: { street: '', city: '', postCode: '', country: '' },
  clientName: '',
  clientEmail: '',
  clientAddress: { street: '', city: '', postCode: '', country: '' },
  createdAt: new Date().toISOString().split('T')[0],
  paymentTerms: 'Net 30 Days',
  description: '',
  items: [emptyItem()],
};

function formatDateForInput(dateStr) {
  if (!dateStr) return '';
  return dateStr.split('T')[0];
}

export default function InvoiceForm({ invoice, onClose }) {
  const { createInvoice, updateInvoice } = useInvoices();
  const isEdit = !!invoice;
  const [form, setForm] = useState(defaultForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const firstInputRef = useRef(null);

  useEffect(() => {
    if (invoice) {
      setForm({
        senderAddress: invoice.senderAddress || { street: '', city: '', postCode: '', country: '' },
        clientName: invoice.clientName || '',
        clientEmail: invoice.clientEmail || '',
        clientAddress: invoice.clientAddress || { street: '', city: '', postCode: '', country: '' },
        createdAt: formatDateForInput(invoice.createdAt) || '',
        paymentTerms: invoice.paymentTerms || 'Net 30 Days',
        description: invoice.description || '',
        items: invoice.items?.length ? invoice.items.map(i => ({ ...i })) : [emptyItem()],
      });
    }
    firstInputRef.current?.focus();
  }, [invoice]);

  const updateField = (field, value) => {
    setForm(f => ({ ...f, [field]: value }));
    if (errors[field]) setErrors(e => ({ ...e, [field]: '' }));
  };

  const updateAddress = (type, field, value) => {
    setForm(f => ({ ...f, [type]: { ...f[type], [field]: value } }));
    if (errors[`${type}.${field}`]) setErrors(e => ({ ...e, [`${type}.${field}`]: '' }));
  };

  const updateItem = (idx, field, value) => {
    setForm(f => {
      const items = [...f.items];
      items[idx] = { ...items[idx], [field]: value };
      if (field === 'quantity' || field === 'price') {
        items[idx].total = (parseFloat(items[idx].quantity) || 0) * (parseFloat(items[idx].price) || 0);
      }
      return { ...f, items };
    });
    if (errors[`item_${idx}_${field}`]) setErrors(e => ({ ...e, [`item_${idx}_${field}`]: '' }));
  };

  const addItem = () => setForm(f => ({ ...f, items: [...f.items, emptyItem()] }));

  const removeItem = (idx) => {
    setForm(f => ({ ...f, items: f.items.filter((_, i) => i !== idx) }));
  };

  const validate = () => {
    const errs = {};
    if (!form.senderAddress.street.trim()) errs['senderAddress.street'] = 'Required';
    if (!form.senderAddress.city.trim()) errs['senderAddress.city'] = 'Required';
    if (!form.senderAddress.postCode.trim()) errs['senderAddress.postCode'] = 'Required';
    if (!form.senderAddress.country.trim()) errs['senderAddress.country'] = 'Required';
    if (!form.clientName.trim()) errs.clientName = "Client's name required";
    if (!form.clientEmail.trim()) {
      errs.clientEmail = "Client's email required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.clientEmail)) {
      errs.clientEmail = 'Invalid email format';
    }
    if (!form.clientAddress.street.trim()) errs['clientAddress.street'] = 'Required';
    if (!form.clientAddress.city.trim()) errs['clientAddress.city'] = 'Required';
    if (!form.clientAddress.postCode.trim()) errs['clientAddress.postCode'] = 'Required';
    if (!form.clientAddress.country.trim()) errs['clientAddress.country'] = 'Required';
    if (!form.createdAt) errs.createdAt = 'Required';
    if (!form.description.trim()) errs.description = 'Required';
    if (form.items.length === 0) errs.items = 'Add at least one item';
    form.items.forEach((item, idx) => {
      if (!item.name.trim()) errs[`item_${idx}_name`] = 'Required';
      if (!item.quantity || item.quantity <= 0) errs[`item_${idx}_quantity`] = 'Must be > 0';
      if (item.price < 0) errs[`item_${idx}_price`] = 'Must be ≥ 0';
    });
    return errs;
  };

  const handleSubmit = async (status = 'pending') => {
    if (status !== 'draft') {
      const errs = validate();
      if (Object.keys(errs).length > 0) {
        setErrors(errs);
        return;
      }
    }
    try {
      setSubmitting(true);
      const payload = { ...form, status };
      if (isEdit) {
        await updateInvoice(invoice.id, payload);
      } else {
        await createInvoice(payload);
      }
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') onClose();
  };

  return (
    <>
      <div className="overlay" onClick={onClose} aria-hidden="true" />
      <div
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-label={isEdit ? `Edit #${invoice.id}` : 'New Invoice'}
        onKeyDown={handleKeyDown}
      >
        <h2 className="text-2xl font-bold text-dark-1 dark:text-white mb-8">
          {isEdit ? <><span className="text-light-3">Edit </span><span className="text-dark-1 dark:text-white">#</span><span className="text-dark-1 dark:text-white">{invoice.id}</span></> : 'New Invoice'}
        </h2>

        {/* Bill From */}
        <section aria-label="Bill From" className="mb-8">
          <h3 className="text-purple text-sm font-bold mb-6">Bill From</h3>
          <div className="mb-5">
            <label className="form-label" htmlFor="sender-street">Street Address</label>
            <input
              ref={firstInputRef}
              id="sender-street"
              type="text"
              className={`form-input ${errors['senderAddress.street'] ? 'form-input-error' : ''}`}
              value={form.senderAddress.street}
              onChange={e => updateAddress('senderAddress', 'street', e.target.value)}
            />
            {errors['senderAddress.street'] && <p className="text-[#EC5757] text-xs mt-1">{errors['senderAddress.street']}</p>}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="form-label" htmlFor="sender-city">City</label>
              <input
                id="sender-city"
                type="text"
                className={`form-input ${errors['senderAddress.city'] ? 'form-input-error' : ''}`}
                value={form.senderAddress.city}
                onChange={e => updateAddress('senderAddress', 'city', e.target.value)}
              />
              {errors['senderAddress.city'] && <p className="text-[#EC5757] text-xs mt-1">{errors['senderAddress.city']}</p>}
            </div>
            <div>
              <label className="form-label" htmlFor="sender-postcode">Post Code</label>
              <input
                id="sender-postcode"
                type="text"
                className={`form-input ${errors['senderAddress.postCode'] ? 'form-input-error' : ''}`}
                value={form.senderAddress.postCode}
                onChange={e => updateAddress('senderAddress', 'postCode', e.target.value)}
              />
              {errors['senderAddress.postCode'] && <p className="text-[#EC5757] text-xs mt-1">{errors['senderAddress.postCode']}</p>}
            </div>
            <div>
              <label className="form-label" htmlFor="sender-country">Country</label>
              <input
                id="sender-country"
                type="text"
                className={`form-input ${errors['senderAddress.country'] ? 'form-input-error' : ''}`}
                value={form.senderAddress.country}
                onChange={e => updateAddress('senderAddress', 'country', e.target.value)}
              />
              {errors['senderAddress.country'] && <p className="text-[#EC5757] text-xs mt-1">{errors['senderAddress.country']}</p>}
            </div>
          </div>
        </section>

        {/* Bill To */}
        <section aria-label="Bill To" className="mb-8">
          <h3 className="text-purple text-sm font-bold mb-6">Bill To</h3>
          <div className="mb-5">
            <label className="form-label" htmlFor="client-name">Client's Name</label>
            <input
              id="client-name"
              type="text"
              className={`form-input ${errors.clientName ? 'form-input-error' : ''}`}
              value={form.clientName}
              onChange={e => updateField('clientName', e.target.value)}
            />
            {errors.clientName && <p className="text-[#EC5757] text-xs mt-1">{errors.clientName}</p>}
          </div>
          <div className="mb-5">
            <label className="form-label" htmlFor="client-email">Client's Email</label>
            <input
              id="client-email"
              type="email"
              placeholder="e.g. email@example.com"
              className={`form-input ${errors.clientEmail ? 'form-input-error' : ''}`}
              value={form.clientEmail}
              onChange={e => updateField('clientEmail', e.target.value)}
            />
            {errors.clientEmail && <p className="text-[#EC5757] text-xs mt-1">{errors.clientEmail}</p>}
          </div>
          <div className="mb-5">
            <label className="form-label" htmlFor="client-street">Street Address</label>
            <input
              id="client-street"
              type="text"
              className={`form-input ${errors['clientAddress.street'] ? 'form-input-error' : ''}`}
              value={form.clientAddress.street}
              onChange={e => updateAddress('clientAddress', 'street', e.target.value)}
            />
            {errors['clientAddress.street'] && <p className="text-[#EC5757] text-xs mt-1">{errors['clientAddress.street']}</p>}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="form-label" htmlFor="client-city">City</label>
              <input
                id="client-city"
                type="text"
                className={`form-input ${errors['clientAddress.city'] ? 'form-input-error' : ''}`}
                value={form.clientAddress.city}
                onChange={e => updateAddress('clientAddress', 'city', e.target.value)}
              />
              {errors['clientAddress.city'] && <p className="text-[#EC5757] text-xs mt-1">{errors['clientAddress.city']}</p>}
            </div>
            <div>
              <label className="form-label" htmlFor="client-postcode">Post Code</label>
              <input
                id="client-postcode"
                type="text"
                className={`form-input ${errors['clientAddress.postCode'] ? 'form-input-error' : ''}`}
                value={form.clientAddress.postCode}
                onChange={e => updateAddress('clientAddress', 'postCode', e.target.value)}
              />
              {errors['clientAddress.postCode'] && <p className="text-[#EC5757] text-xs mt-1">{errors['clientAddress.postCode']}</p>}
            </div>
            <div>
              <label className="form-label" htmlFor="client-country">Country</label>
              <input
                id="client-country"
                type="text"
                className={`form-input ${errors['clientAddress.country'] ? 'form-input-error' : ''}`}
                value={form.clientAddress.country}
                onChange={e => updateAddress('clientAddress', 'country', e.target.value)}
              />
              {errors['clientAddress.country'] && <p className="text-[#EC5757] text-xs mt-1">{errors['clientAddress.country']}</p>}
            </div>
          </div>
        </section>

        {/* Invoice Meta */}
        <section aria-label="Invoice Details" className="mb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
            <div>
              <label className="form-label" htmlFor="invoice-date">
                {isEdit ? 'Invoice Date' : 'Issue Date'}
              </label>
              <input
                id="invoice-date"
                type="date"
                className={`form-input ${errors.createdAt ? 'form-input-error' : ''}`}
                value={form.createdAt}
                onChange={e => updateField('createdAt', e.target.value)}
              />
              {errors.createdAt && <p className="text-[#EC5757] text-xs mt-1">{errors.createdAt}</p>}
            </div>
            <div>
              <label className="form-label" htmlFor="payment-terms">Payment Terms</label>
              <div className="relative">
                <select
                  id="payment-terms"
                  className="form-input appearance-none pr-10 cursor-pointer hover:border-purple"
                  value={form.paymentTerms}
                  onChange={e => updateField('paymentTerms', e.target.value)}
                >
                  {PAYMENT_TERMS.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-purple">
                  <ChevronDown size={18} />
                </div>
              </div>
            </div>
          </div>
          <div>
            <label className="form-label" htmlFor="description">Project Description</label>
            <input
              id="description"
              type="text"
              placeholder="e.g. Graphic Design Service"
              className={`form-input ${errors.description ? 'form-input-error' : ''}`}
              value={form.description}
              onChange={e => updateField('description', e.target.value)}
            />
            {errors.description && <p className="text-[#EC5757] text-xs mt-1">{errors.description}</p>}
          </div>
        </section>

        {/* Item List */}
        <section aria-label="Item List" className="mb-8">
          <h3 className="text-[#777F98] text-lg font-bold mb-6">Item List</h3>
          {errors.items && <p className="text-[#EC5757] text-xs mb-3">{errors.items}</p>}

          <div className="hidden sm:grid grid-cols-[minmax(0,1fr)_60px_100px_80px_24px] gap-4 mb-3">
            <span className="form-label">Item Name</span>
            <span className="form-label">Qty.</span>
            <span className="form-label">Price</span>
            <span className="form-label">Total</span>
            <span />
          </div>

          {form.items.map((item, idx) => (
            <div key={idx} className="mb-4 sm:mb-0">
              {/* Mobile layout */}
              <div className="sm:hidden">
                <label className="form-label">Item Name</label>
                <input
                  type="text"
                  aria-label="Item name"
                  className={`form-input mb-3 ${errors[`item_${idx}_name`] ? 'form-input-error' : ''}`}
                  value={item.name}
                  onChange={e => updateItem(idx, 'name', e.target.value)}
                />
                {errors[`item_${idx}_name`] && <p className="text-[#EC5757] text-xs mb-3">{errors[`item_${idx}_name`]}</p>}
                
                {/* Qty, Price, Total, Delete on one line for mobile */}
                <div className="flex gap-2 items-end">
                  <div className="flex-1">
                    <label className="form-label text-xs">Qty.</label>
                    <input
                      type="number"
                      min="1"
                      aria-label="Quantity"
                      className={`form-input text-center text-sm ${errors[`item_${idx}_quantity`] ? 'form-input-error' : ''}`}
                      value={item.quantity}
                      onChange={e => updateItem(idx, 'quantity', parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div className="flex-1">
                    <label className="form-label text-xs">Price</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      aria-label="Price"
                      className={`form-input text-sm ${errors[`item_${idx}_price`] ? 'form-input-error' : ''}`}
                      value={item.price}
                      onChange={e => updateItem(idx, 'price', parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div className="flex-1">
                    <label className="form-label text-xs">Total</label>
                    <span className="text-light-3 dark:text-light-3 font-bold text-sm flex items-center h-[44px] px-2 rounded border border-transparent">
                      {((item.quantity || 0) * (item.price || 0)).toFixed(2)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    className="flex items-center justify-center hover:opacity-70 transition-opacity text-light-3 dark:text-light-2 pb-0.5"
                    aria-label={`Remove item ${item.name || idx + 1}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              {/* Desktop layout */}
              <div className="hidden sm:grid grid-cols-[minmax(0,1fr)_60px_100px_80px_24px] gap-4 items-center">
                <div>
                  <input
                    type="text"
                    aria-label="Item name"
                    className={`form-input ${errors[`item_${idx}_name`] ? 'form-input-error' : ''}`}
                    value={item.name}
                    onChange={e => updateItem(idx, 'name', e.target.value)}
                  />
                </div>
                <div>
                  <input
                    type="number"
                    min="1"
                    aria-label="Quantity"
                    className={`form-input text-center ${errors[`item_${idx}_quantity`] ? 'form-input-error' : ''}`}
                    value={item.quantity}
                    onChange={e => updateItem(idx, 'quantity', parseFloat(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    aria-label="Price"
                    className={`form-input ${errors[`item_${idx}_price`] ? 'form-input-error' : ''}`}
                    value={item.price}
                    onChange={e => updateItem(idx, 'price', parseFloat(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <span className="text-light-3 dark:text-light-3 font-bold text-sm flex items-center h-[56px]">
                    {((item.quantity || 0) * (item.price || 0)).toFixed(2)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(idx)}
                  className="flex items-center justify-center hover:opacity-70 transition-opacity text-light-3 dark:text-light-2"
                  aria-label={`Remove item ${item.name || idx + 1}`}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addItem}
            className="w-full py-4 rounded-full bg-light-2 dark:bg-dark-4 hover:bg-light-2/70 dark:hover:bg-dark-5
                       text-light-4 dark:text-light-2 font-bold text-sm transition-colors mt-4"
          >
            + Add New Item
          </button>
        </section>

        {/* Footer Actions - Desktop layout */}
        <div className={`hidden md:flex gap-2 pt-4 ${isEdit ? 'justify-end' : 'justify-between'}`}>
          {!isEdit && (
            <button type="button" onClick={onClose} className="btn-secondary">
              Discard
            </button>
          )}
          <div className={`flex gap-2 ${isEdit ? '' : ''}`}>
            {!isEdit && (
              <button
                type="button"
                onClick={() => handleSubmit('draft')}
                disabled={submitting}
                className="btn-dark"
              >
                Save as Draft
              </button>
            )}
            {isEdit && (
              <button type="button" onClick={onClose} className="btn-secondary">
                Cancel
              </button>
            )}
            <button
              type="button"
              onClick={() => handleSubmit(isEdit ? (invoice.status === 'draft' ? 'pending' : invoice.status) : 'pending')}
              disabled={submitting}
              className="btn-primary"
            >
              {isEdit ? 'Save Changes' : 'Save & Send'}
            </button>
          </div>
        </div>

        {/* Mobile spacer to avoid fixed footer overlap */}
        <div className="md:hidden h-24" />
      </div>

      {/* Mobile Fixed Footer */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-dark-2 dark:bg-dark-2 border-t border-dark-3 p-4 flex gap-2 z-40">
        {!isEdit && (
          <button type="button" onClick={onClose} className="btn-secondary flex-1 text-xs py-3">
            Discard
          </button>
        )}
        <div className={`flex gap-2 ${isEdit ? 'w-full' : 'flex-1'}`}>
          {!isEdit && (
            <button
              type="button"
              onClick={() => handleSubmit('draft')}
              disabled={submitting}
              className="btn-dark flex-1 text-xs py-3"
            >
              Save as Draft
            </button>
          )}
          {isEdit && (
            <button type="button" onClick={onClose} className="btn-secondary flex-1 text-xs py-3">
              Cancel
            </button>
          )}
          <button
            type="button"
            onClick={() => handleSubmit(isEdit ? (invoice.status === 'draft' ? 'pending' : invoice.status) : 'pending')}
            disabled={submitting}
            className="btn-primary flex-1 text-xs py-3"
          >
            {isEdit ? 'Save Changes' : 'Save & Send'}
          </button>
        </div>
      </div>
    </>
  );
}
