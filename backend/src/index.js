const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const DB_FILE = path.join(__dirname, '../data/invoices.json');

// Middleware
app.use(app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type'],
})););
app.use(express.json());

// Ensure data directory exists
const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

// Load/Save helpers
function loadInvoices() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(seedData(), null, 2));
  }
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}

function saveInvoices(invoices) {
  fs.writeFileSync(DB_FILE, JSON.stringify(invoices, null, 2));
}

function generateId() {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const digits = '0123456789';
  const l1 = letters[Math.floor(Math.random() * letters.length)];
  const l2 = letters[Math.floor(Math.random() * letters.length)];
  const nums = Array.from({ length: 4 }, () => digits[Math.floor(Math.random() * digits.length)]).join('');
  return `${l1}${l2}${nums}`;
}

function calcPaymentDue(invoiceDate, paymentTerms) {
  if (!invoiceDate) return '';
  const date = new Date(invoiceDate);
  const days = parseInt(paymentTerms?.replace(/\D/g, '') || '30', 10);
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}

function seedData() {
  return [
    {
      id: 'RT3080',
      createdAt: '2021-08-18',
      paymentDue: '2021-08-19',
      description: 'Re-branding',
      paymentTerms: 'Net 1 Day',
      clientName: 'Jensen Huang',
      clientEmail: 'jensenh@mail.com',
      status: 'paid',
      senderAddress: { street: '19 Union Terrace', city: 'London', postCode: 'E1 3EZ', country: 'United Kingdom' },
      clientAddress: { street: '106 Kendell Street', city: 'Sharrington', postCode: 'NR24 5WQ', country: 'United Kingdom' },
      items: [{ name: 'Brand Guidelines', quantity: 1, price: 1800.90, total: 1800.90 }],
      total: 1800.90
    },
    {
      id: 'XM9141',
      createdAt: '2021-08-21',
      paymentDue: '2021-09-20',
      description: 'Graphic Design',
      paymentTerms: 'Net 30 Days',
      clientName: 'Alex Grim',
      clientEmail: 'alexgrim@mail.com',
      status: 'pending',
      senderAddress: { street: '19 Union Terrace', city: 'London', postCode: 'E1 3EZ', country: 'United Kingdom' },
      clientAddress: { street: '84 Church Way', city: 'Bradford', postCode: 'BD1 9PB', country: 'United Kingdom' },
      items: [
        { name: 'Banner Design', quantity: 1, price: 156.00, total: 156.00 },
        { name: 'Email Design', quantity: 2, price: 200.00, total: 400.00 }
      ],
      total: 556.00
    },
    {
      id: 'RG0314',
      createdAt: '2021-09-01',
      paymentDue: '2021-10-01',
      description: 'Website Redesign',
      paymentTerms: 'Net 30 Days',
      clientName: 'John Morrison',
      clientEmail: 'jm@myco.com',
      status: 'paid',
      senderAddress: { street: '19 Union Terrace', city: 'London', postCode: 'E1 3EZ', country: 'United Kingdom' },
      clientAddress: { street: '79 Dover Road', city: 'Westhall', postCode: 'IP19 3PF', country: 'United Kingdom' },
      items: [
        { name: 'Project Design', quantity: 1, price: 14002.33, total: 14002.33 }
      ],
      total: 14002.33
    },
    {
      id: 'RT2080',
      createdAt: '2021-09-12',
      paymentDue: '2021-10-12',
      description: 'Logo Concept',
      paymentTerms: 'Net 30 Days',
      clientName: 'Alysa Werner',
      clientEmail: 'alysa@email.co.uk',
      status: 'pending',
      senderAddress: { street: '19 Union Terrace', city: 'London', postCode: 'E1 3EZ', country: 'United Kingdom' },
      clientAddress: { street: '63 Warwick Road', city: 'Carlisle', postCode: 'CA20 2TG', country: 'United Kingdom' },
      items: [{ name: 'Logo Redesign', quantity: 1, price: 102.04, total: 102.04 }],
      total: 102.04
    },
    {
      id: 'AA1449',
      createdAt: '2021-09-14',
      paymentDue: '2021-10-14',
      description: 'Re-branding',
      paymentTerms: 'Net 30 Days',
      clientName: 'Mellisa Clarke',
      clientEmail: 'mellisa.clarke@example.com',
      status: 'pending',
      senderAddress: { street: '19 Union Terrace', city: 'London', postCode: 'E1 3EZ', country: 'United Kingdom' },
      clientAddress: { street: '46 Abbey Row', city: 'Cambridge', postCode: 'CB5 6EG', country: 'United Kingdom' },
      items: [
        { name: 'New Logo', quantity: 1, price: 1532.33, total: 1532.33 },
        { name: 'Brand Guidelines', quantity: 1, price: 2500.00, total: 2500.00 }
      ],
      total: 4032.33
    },
    {
      id: 'TY9141',
      createdAt: '2021-10-01',
      paymentDue: '2021-10-31',
      description: 'Landing Page Design',
      paymentTerms: 'Net 30 Days',
      clientName: 'Thomas Wayne',
      clientEmail: 'thomas.wayne@example.com',
      status: 'pending',
      senderAddress: { street: '19 Union Terrace', city: 'London', postCode: 'E1 3EZ', country: 'United Kingdom' },
      clientAddress: { street: '3 Ravenswick Heights', city: 'Huddersfield', postCode: 'HD1 6PF', country: 'United Kingdom' },
      items: [
        { name: 'Design', quantity: 1, price: 6155.91, total: 6155.91 }
      ],
      total: 6155.91
    },
    {
      id: 'V2353',
      createdAt: '2021-11-12',
      paymentDue: '2021-11-12',
      description: 'Logo Re-design',
      paymentTerms: 'Net 1 Day',
      clientName: 'Anita Wainwright',
      clientEmail: 'anita.w@example.com',
      status: 'draft',
      senderAddress: { street: '', city: '', postCode: '', country: '' },
      clientAddress: { street: '', city: '', postCode: '', country: '' },
      items: [{ name: 'Logo Re-design', quantity: 1, price: 3102.04, total: 3102.04 }],
      total: 3102.04
    }
  ];
}

// Routes
app.get('/api/invoices', (req, res) => {
  const invoices = loadInvoices();
  const { status } = req.query;
  if (status && status !== 'all') {
    return res.json(invoices.filter(inv => inv.status === status));
  }
  res.json(invoices);
});

app.get('/api/invoices/:id', (req, res) => {
  const invoices = loadInvoices();
  const invoice = invoices.find(inv => inv.id === req.params.id);
  if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
  res.json(invoice);
});

app.post('/api/invoices', (req, res) => {
  const invoices = loadInvoices();
  const { status = 'pending', items = [], senderAddress, clientAddress, createdAt, paymentTerms, ...rest } = req.body;

  const total = items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
  const processedItems = items.map(item => ({
    ...item,
    total: item.quantity * item.price
  }));

  const newInvoice = {
    id: generateId(),
    createdAt: createdAt || new Date().toISOString().split('T')[0],
    paymentDue: calcPaymentDue(createdAt || new Date().toISOString().split('T')[0], paymentTerms),
    paymentTerms: paymentTerms || 'Net 30 Days',
    status,
    senderAddress: senderAddress || { street: '', city: '', postCode: '', country: '' },
    clientAddress: clientAddress || { street: '', city: '', postCode: '', country: '' },
    items: processedItems,
    total,
    ...rest
  };

  invoices.push(newInvoice);
  saveInvoices(invoices);
  res.status(201).json(newInvoice);
});

app.put('/api/invoices/:id', (req, res) => {
  const invoices = loadInvoices();
  const idx = invoices.findIndex(inv => inv.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Invoice not found' });

  const { items = [], paymentTerms, createdAt, ...rest } = req.body;
  const processedItems = items.map(item => ({
    ...item,
    total: item.quantity * item.price
  }));
  const total = processedItems.reduce((sum, item) => sum + item.total, 0);

  invoices[idx] = {
    ...invoices[idx],
    ...rest,
    paymentTerms,
    createdAt,
    paymentDue: calcPaymentDue(createdAt, paymentTerms),
    items: processedItems,
    total
  };

  saveInvoices(invoices);
  res.json(invoices[idx]);
});

app.patch('/api/invoices/:id/status', (req, res) => {
  const invoices = loadInvoices();
  const idx = invoices.findIndex(inv => inv.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Invoice not found' });

  invoices[idx].status = req.body.status;
  saveInvoices(invoices);
  res.json(invoices[idx]);
});

app.delete('/api/invoices/:id', (req, res) => {
  let invoices = loadInvoices();
  const idx = invoices.findIndex(inv => inv.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Invoice not found' });

  invoices.splice(idx, 1);
  saveInvoices(invoices);
  res.json({ message: 'Invoice deleted' });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
