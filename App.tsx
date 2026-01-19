
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import InvoiceList from './components/InvoiceList';
import InvoiceForm from './components/InvoiceForm';
import InvoicePreview from './components/InvoicePreview';
import Settings from './components/Settings';
import { Invoice, CompanySettings } from './types';
import { db } from './storage';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'invoices' | 'settings' | 'create' | 'view'>('invoices');
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [settings, setSettings] = useState<CompanySettings>(db.getSettings());
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null);

  useEffect(() => {
    setInvoices(db.getInvoices());
  }, []);

  const handleSaveInvoice = (invoice: Invoice) => {
    db.saveInvoice(invoice);
    setInvoices(db.getInvoices());
    setEditingInvoice(null);
    setActiveTab('invoices');
  };

  const handleDeleteInvoice = (id: string) => {
    if (confirm('Are you sure you want to delete this invoice?')) {
      db.deleteInvoice(id);
      setInvoices(db.getInvoices());
    }
  };

  const handleEditInvoice = (id: string) => {
    const inv = db.getInvoice(id);
    if (inv) {
      setEditingInvoice(inv);
      setActiveTab('create');
    }
  };

  const handleViewInvoice = (id: string) => {
    const inv = db.getInvoice(id);
    if (inv) {
      setViewingInvoice(inv);
      setActiveTab('view');
    }
  };

  const handleSaveSettings = (newSettings: CompanySettings) => {
    db.saveSettings(newSettings);
    setSettings(newSettings);
    setActiveTab('invoices');
    alert('Settings saved successfully!');
  };

  return (
    <Layout activeTab={activeTab} onTabChange={(tab) => {
      setActiveTab(tab);
      if (tab === 'create') setEditingInvoice(null);
    }}>
      {activeTab === 'invoices' && (
        <div className="space-y-8">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-3xl font-bold text-slate-800">Invoices</h2>
              <p className="text-slate-500">Manage and track your business billing.</p>
            </div>
            <button 
              onClick={() => { setEditingInvoice(null); setActiveTab('create'); }}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-blue-100 transition"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
              New Invoice
            </button>
          </div>
          <InvoiceList 
            invoices={invoices} 
            onView={handleViewInvoice} 
            onEdit={handleEditInvoice} 
            onDelete={handleDeleteInvoice} 
          />
        </div>
      )}

      {activeTab === 'create' && (
        <InvoiceForm 
          settings={settings}
          initialData={editingInvoice || undefined}
          onSave={handleSaveInvoice}
          onCancel={() => setActiveTab('invoices')}
        />
      )}

      {activeTab === 'view' && viewingInvoice && (
        <div className="space-y-8 pb-20">
          <div className="no-print flex justify-between items-center">
             <button 
               onClick={() => setActiveTab('invoices')}
               className="flex items-center gap-2 text-slate-500 hover:text-slate-800 font-medium"
             >
               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
               Back to list
             </button>
             <div className="flex gap-4">
                <button 
                  onClick={() => window.print()}
                  className="px-6 py-3 bg-slate-900 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-slate-800 transition shadow-lg"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                  Download PDF / Print
                </button>
             </div>
          </div>
          <InvoicePreview invoice={viewingInvoice} settings={settings} />
        </div>
      )}

      {activeTab === 'settings' && (
        <Settings 
          initialSettings={settings}
          onSave={handleSaveSettings}
        />
      )}
    </Layout>
  );
};

export default App;
