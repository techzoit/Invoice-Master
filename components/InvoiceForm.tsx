
import React, { useState, useEffect, useCallback } from 'react';
import { Invoice, LineItem, CompanySettings, InvoiceStatus, Transaction } from '../types';
import { GoogleGenAI } from "@google/genai";

interface InvoiceFormProps {
  initialData?: Invoice;
  settings: CompanySettings;
  onSave: (invoice: Invoice) => void;
  onCancel: () => void;
}

const InvoiceForm: React.FC<InvoiceFormProps> = ({ initialData, settings, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Invoice>(initialData || {
    id: crypto.randomUUID(),
    invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
    date: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    currency: settings.defaultCurrency || 'USD',
    status: 'DRAFT',
    client: { name: '', address: '', phone: '', email: '' },
    items: [{ id: crypto.randomUUID(), description: '', quantity: 1, rate: 0, total: 0 }],
    transactions: [],
    subtotal: 0,
    discount: 0,
    taxRate: 0,
    taxAmount: 0,
    additionalCharges: 0,
    grandTotal: 0,
    amountPaid: 0,
    balanceDue: 0,
    paymentInfo: { 
      payeeName: settings.name, 
      bankName: '', 
      accountName: '',
      accountNumber: '', 
      branchName: '', 
      notes: '' 
    },
    notes: '',
    terms: 'Payment is due within 30 days. Late payments may be subject to a 1.5% monthly fee.',
    referenceNumber: '',
    createdAt: new Date().toISOString()
  });

  const [aiGenerating, setAiGenerating] = useState(false);
  const [newTransaction, setNewTransaction] = useState({ date: new Date().toISOString().split('T')[0], amount: 0, note: '' });

  const calculateTotals = useCallback((items: LineItem[], transactions: Transaction[], discount: number, taxRate: number, charges: number) => {
    const subtotal = items.reduce((acc, item) => acc + item.total, 0);
    const taxAmount = (subtotal - discount) * (taxRate / 100);
    const grandTotal = subtotal - discount + taxAmount + charges;
    const amountPaid = transactions.reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
    const balanceDue = grandTotal - amountPaid;
    return { subtotal, taxAmount, grandTotal, amountPaid, balanceDue };
  }, []);

  useEffect(() => {
    const { subtotal, taxAmount, grandTotal, amountPaid, balanceDue } = calculateTotals(
      formData.items, 
      formData.transactions,
      formData.discount, 
      formData.taxRate, 
      formData.additionalCharges
    );
    
    setFormData(prev => {
      let newStatus: InvoiceStatus = prev.status;
      if (prev.status !== 'DRAFT') {
        newStatus = balanceDue <= 0 ? 'PAID' : 'UNPAID';
      }

      return {
        ...prev,
        subtotal,
        taxAmount,
        grandTotal,
        amountPaid,
        balanceDue,
        status: newStatus
      };
    });
  }, [formData.items, formData.transactions, formData.discount, formData.taxRate, formData.additionalCharges, calculateTotals]);

  const handleItemChange = (id: string, field: keyof LineItem, value: any) => {
    const newItems = formData.items.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        if (field === 'quantity' || field === 'rate') {
          updated.total = (Number(updated.quantity) || 0) * (Number(updated.rate) || 0);
        }
        return updated;
      }
      return item;
    });
    setFormData({ ...formData, items: newItems });
  };

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { id: crypto.randomUUID(), description: '', quantity: 1, rate: 0, total: 0 }]
    });
  };

  const removeItem = (id: string) => {
    if (formData.items.length > 1) {
      setFormData({
        ...formData,
        items: formData.items.filter(item => item.id !== id)
      });
    }
  };

  const addTransaction = () => {
    if (newTransaction.amount <= 0) return;
    setFormData({
      ...formData,
      transactions: [...formData.transactions, { id: crypto.randomUUID(), ...newTransaction }]
    });
    setNewTransaction({ date: new Date().toISOString().split('T')[0], amount: 0, note: '' });
  };

  const removeTransaction = (id: string) => {
    setFormData({
      ...formData,
      transactions: formData.transactions.filter(t => t.id !== id)
    });
  };

  const handleSave = (finalStatus?: InvoiceStatus) => {
    let updatedInvoice = { ...formData };
    if (finalStatus) {
      updatedInvoice.status = finalStatus;
    } else {
      updatedInvoice.status = formData.balanceDue <= 0 ? 'PAID' : 'UNPAID';
    }
    onSave(updatedInvoice);
  };

  const generateAITerms = async () => {
    setAiGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Generate professional and concise invoice terms and conditions for a ${formData.currency} invoice. Mention a 30-day payment cycle. Ensure it is written as a list of points.`,
      });
      if (response.text) {
        setFormData(prev => ({ ...prev, terms: response.text! }));
      }
    } catch (error) {
      console.error("AI Generation failed", error);
    } finally {
      setAiGenerating(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">{initialData ? 'Edit' : 'Create'} Invoice</h2>
        <div className="flex gap-3">
          <button onClick={onCancel} className="px-4 py-2 text-slate-600 hover:text-slate-800 font-medium transition">Cancel</button>
          <button 
            onClick={() => handleSave('DRAFT')}
            className="px-6 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg font-bold transition active:scale-95"
          >
            Save Draft
          </button>
          <button 
            onClick={() => handleSave()}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow-lg shadow-blue-200 transition active:scale-95"
          >
            Save Invoice
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-100 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Invoice Number</label>
              <input 
                type="text" 
                value={formData.invoiceNumber}
                onChange={e => setFormData({ ...formData, invoiceNumber: e.target.value })}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Reference (Optional)</label>
              <input 
                type="text" 
                value={formData.referenceNumber}
                onChange={e => setFormData({ ...formData, referenceNumber: e.target.value })}
                placeholder="PO-9922"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Date</label>
              <input 
                type="date" 
                value={formData.date}
                onChange={e => setFormData({ ...formData, date: e.target.value })}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Due Date</label>
              <input 
                type="date" 
                value={formData.dueDate}
                onChange={e => setFormData({ ...formData, dueDate: e.target.value })}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Currency</label>
              <select 
                value={formData.currency}
                onChange={e => setFormData({ ...formData, currency: e.target.value })}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="BDT">BDT (৳)</option>
                <option value="JPY">JPY (¥)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Client Details</h3>
          <input 
            type="text" 
            placeholder="Client Name"
            value={formData.client.name}
            onChange={e => setFormData({ ...formData, client: { ...formData.client, name: e.target.value } })}
            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <textarea 
            placeholder="Address"
            rows={3}
            value={formData.client.address}
            onChange={e => setFormData({ ...formData, client: { ...formData.client, address: e.target.value } })}
            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none text-sm"
          ></textarea>
          <input 
            type="email" 
            placeholder="Email"
            value={formData.client.email}
            onChange={e => setFormData({ ...formData, client: { ...formData.client, email: e.target.value } })}
            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Line Items</h3>
          <button onClick={addItem} className="text-sm font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 transition">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
            Add Item
          </button>
        </div>
        <div className="space-y-4">
          <div className="hidden md:grid grid-cols-12 gap-4 text-xs font-bold text-slate-400 uppercase px-2">
            <div className="col-span-6">Description</div>
            <div className="col-span-2 text-right">Qty</div>
            <div className="col-span-2 text-right">Rate</div>
            <div className="col-span-2 text-right">Total</div>
          </div>
          {formData.items.map((item) => (
            <div key={item.id} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-slate-50 md:bg-transparent p-4 md:p-0 rounded-lg">
              <div className="col-span-6">
                <input type="text" placeholder="Item description..." value={item.description} onChange={e => handleItemChange(item.id, 'description', e.target.value)} className="w-full p-2 border border-slate-200 rounded-lg outline-none"/>
              </div>
              <div className="col-span-2">
                <input type="number" value={item.quantity} onChange={e => handleItemChange(item.id, 'quantity', parseFloat(e.target.value))} className="w-full p-2 border border-slate-200 rounded-lg text-right"/>
              </div>
              <div className="col-span-2">
                <input type="number" value={item.rate} onChange={e => handleItemChange(item.id, 'rate', parseFloat(e.target.value))} className="w-full p-2 border border-slate-200 rounded-lg text-right"/>
              </div>
              <div className="col-span-2 flex items-center justify-between gap-4">
                <span className="font-bold text-slate-700">{formData.currency} {item.total.toFixed(2)}</span>
                <button onClick={() => removeItem(item.id)} className="text-red-400 hover:text-red-600 p-1"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Transaction History Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Transaction History / Partial Payments</h3>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-6 items-end bg-slate-50 p-4 rounded-xl border border-slate-100">
           <div className="md:col-span-3">
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Payment Date</label>
              <input type="date" value={newTransaction.date} onChange={e => setNewTransaction({...newTransaction, date: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg text-sm" />
           </div>
           <div className="md:col-span-3">
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Amount ({formData.currency})</label>
              <input type="number" value={newTransaction.amount} onChange={e => setNewTransaction({...newTransaction, amount: parseFloat(e.target.value) || 0})} className="w-full p-2 border border-slate-200 rounded-lg text-sm" />
           </div>
           <div className="md:col-span-4">
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Note (Optional)</label>
              <input type="text" value={newTransaction.note} onChange={e => setNewTransaction({...newTransaction, note: e.target.value})} placeholder="e.g. Bank Transfer" className="w-full p-2 border border-slate-200 rounded-lg text-sm" />
           </div>
           <div className="md:col-span-2">
              <button onClick={addTransaction} className="w-full bg-slate-900 text-white p-2 rounded-lg text-sm font-bold hover:bg-slate-800 transition">Add Payment</button>
           </div>
        </div>

        {formData.transactions.length > 0 && (
          <div className="space-y-2">
            {formData.transactions.map((t) => (
              <div key={t.id} className="flex justify-between items-center p-3 border border-slate-100 rounded-lg text-sm group">
                <div className="flex gap-4">
                  <span className="text-slate-400 font-mono">{t.date}</span>
                  <span className="font-bold text-slate-700">{formData.currency} {t.amount.toFixed(2)}</span>
                  {t.note && <span className="text-slate-400 italic">({t.note})</span>}
                </div>
                <button onClick={() => removeTransaction(t.id)} className="text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition">Remove</button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Invoice Notes (One point per line)</label>
        <textarea 
          placeholder="Add any specific notes or instructions. Each line will become a bullet point..."
          rows={3}
          value={formData.notes}
          onChange={e => setFormData({ ...formData, notes: e.target.value })}
          className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm text-slate-600 resize-none"
        ></textarea>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Payment Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <input type="text" placeholder="Bank Name" value={formData.paymentInfo.bankName} onChange={e => setFormData({ ...formData, paymentInfo: { ...formData.paymentInfo, bankName: e.target.value } })} className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"/>
            <input type="text" placeholder="Account Name" value={formData.paymentInfo.accountName} onChange={e => setFormData({ ...formData, paymentInfo: { ...formData.paymentInfo, accountName: e.target.value } })} className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"/>
            <input type="text" placeholder="Account Number" value={formData.paymentInfo.accountNumber} onChange={e => setFormData({ ...formData, paymentInfo: { ...formData.paymentInfo, accountNumber: e.target.value } })} className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"/>
            <input type="text" placeholder="Branch Name" value={formData.paymentInfo.branchName} onChange={e => setFormData({ ...formData, paymentInfo: { ...formData.paymentInfo, branchName: e.target.value } })} className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"/>
          </div>
          <div className="flex justify-between items-center mt-6">
             <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Terms & Conditions</h3>
             <button onClick={generateAITerms} disabled={aiGenerating} className="text-[10px] font-bold text-blue-600 hover:text-blue-800 uppercase tracking-tighter">{aiGenerating ? 'Writing...' : '✨ Magic Write (AI)'}</button>
          </div>
          <textarea rows={4} value={formData.terms} onChange={e => setFormData({ ...formData, terms: e.target.value })} placeholder="Terms and conditions..." className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 resize-none"></textarea>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 space-y-4">
          <div className="space-y-3">
            <div className="flex justify-between items-center text-slate-500">
              <span>Subtotal</span>
              <span className="font-bold text-slate-800">{formData.currency} {formData.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-slate-500">
              <span>Discount</span>
              <input type="number" value={formData.discount} onChange={e => setFormData({ ...formData, discount: parseFloat(e.target.value) || 0 })} className="w-24 p-1 text-right border border-slate-200 rounded bg-slate-50"/>
            </div>
            <div className="flex justify-between items-center text-slate-500">
              <span>Tax Rate (%)</span>
              <input type="number" value={formData.taxRate} onChange={e => setFormData({ ...formData, taxRate: parseFloat(e.target.value) || 0 })} className="w-24 p-1 text-right border border-slate-200 rounded bg-slate-50"/>
            </div>
            <div className="flex justify-between items-center text-slate-500 pt-3 border-t border-slate-100">
              <span className="text-xl font-black text-slate-800">Grand Total</span>
              <span className="text-xl font-black text-blue-600">{formData.currency} {formData.grandTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-slate-500 pt-2">
              <span>Amount Paid (Calculated)</span>
              <span className="font-bold text-green-700">{formData.currency} {formData.amountPaid.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center pt-2">
              <span className="font-bold text-slate-800">Balance Due</span>
              <span className={`text-lg font-black ${formData.balanceDue <= 0 ? 'text-green-600' : 'text-red-500'}`}>
                {formData.currency} {formData.balanceDue.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceForm;
