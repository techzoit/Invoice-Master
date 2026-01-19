
import { Invoice, CompanySettings, DEFAULT_COMPANY_SETTINGS } from './types';

const STORAGE_KEY_INVOICES = 'invoice_master_invoices';
const STORAGE_KEY_SETTINGS = 'invoice_master_settings';

export const db = {
  getInvoices: (): Invoice[] => {
    const data = localStorage.getItem(STORAGE_KEY_INVOICES);
    return data ? JSON.parse(data) : [];
  },

  getInvoice: (id: string): Invoice | undefined => {
    return db.getInvoices().find(inv => inv.id === id);
  },

  saveInvoice: (invoice: Invoice) => {
    const invoices = db.getInvoices();
    const index = invoices.findIndex(inv => inv.id === invoice.id);
    if (index > -1) {
      invoices[index] = invoice;
    } else {
      invoices.push(invoice);
    }
    localStorage.setItem(STORAGE_KEY_INVOICES, JSON.stringify(invoices));
  },

  deleteInvoice: (id: string) => {
    const invoices = db.getInvoices().filter(inv => inv.id !== id);
    localStorage.setItem(STORAGE_KEY_INVOICES, JSON.stringify(invoices));
  },

  getSettings: (): CompanySettings => {
    const data = localStorage.getItem(STORAGE_KEY_SETTINGS);
    return data ? JSON.parse(data) : DEFAULT_COMPANY_SETTINGS;
  },

  saveSettings: (settings: CompanySettings) => {
    localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
  }
};
