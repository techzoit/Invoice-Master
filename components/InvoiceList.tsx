
import React, { useState } from 'react';
import { Invoice, InvoiceStatus } from '../types';

interface InvoiceListProps {
  invoices: Invoice[];
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

const InvoiceList: React.FC<InvoiceListProps> = ({ invoices, onView, onEdit, onDelete }) => {
  const [filter, setFilter] = useState<'ALL' | InvoiceStatus>('ALL');

  const stats = {
    total: invoices.reduce((acc, inv) => acc + inv.grandTotal, 0),
    collected: invoices.reduce((acc, inv) => acc + inv.amountPaid, 0),
    pending: invoices.reduce((acc, inv) => acc + inv.balanceDue, 0),
    count: invoices.length
  };

  const filteredInvoices = invoices.filter(inv => {
    if (filter === 'ALL') return true;
    return inv.status === filter;
  });

  const getStatusStyles = (status: InvoiceStatus) => {
    switch (status) {
      case 'PAID':
        return 'bg-green-100 text-green-700';
      case 'UNPAID':
        return 'bg-red-100 text-red-700';
      case 'DRAFT':
        return 'bg-slate-100 text-slate-500';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  if (invoices.length === 0) {
    return (
      <div className="bg-white p-20 rounded-2xl shadow-sm border border-slate-100 text-center flex flex-col items-center gap-4">
        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300">
          <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
        </div>
        <div>
          <h3 className="text-xl font-bold text-slate-800">No Invoices Found</h3>
          <p className="text-slate-500 mt-1">Start by creating your first professional invoice.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Dashboard Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Total Invoiced</p>
          <p className="text-2xl font-black text-slate-800">${stats.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
          <div className="mt-2 text-xs text-slate-400">{stats.count} invoices total</div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-xs font-bold text-green-500 uppercase tracking-widest mb-1">Total Collected</p>
          <p className="text-2xl font-black text-green-600">${stats.collected.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
          <div className="mt-2 text-xs text-slate-400">Paid in full</div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-xs font-bold text-blue-500 uppercase tracking-widest mb-1">Pending Balance</p>
          <p className="text-2xl font-black text-blue-600">${stats.pending.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
          <div className="mt-2 text-xs text-slate-400">Waiting for payment</div>
        </div>
      </div>

      <div className="flex justify-between items-center bg-white p-2 px-4 rounded-xl border border-slate-100 shadow-sm">
        <div className="flex gap-2">
          {(['ALL', 'PAID', 'UNPAID', 'DRAFT'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${filter === f ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="text-xs text-slate-400">
          Showing {filteredInvoices.length} of {invoices.length} invoices
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">
              <tr>
                <th className="px-6 py-4">Invoice #</th>
                <th className="px-6 py-4">Client</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4 text-right">Amount</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50 transition group">
                  <td className="px-6 py-4 font-bold text-slate-800">{inv.invoiceNumber}</td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-800">{inv.client.name}</div>
                    <div className="text-xs text-slate-400">{inv.client.email}</div>
                  </td>
                  <td className="px-6 py-4 text-slate-500">{inv.date}</td>
                  <td className="px-6 py-4 font-bold text-slate-800 text-right">{inv.currency} {inv.grandTotal.toLocaleString()}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black tracking-widest inline-block min-w-[70px] ${getStatusStyles(inv.status)}`}>
                      {inv.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 opacity-60 group-hover:opacity-100 transition">
                      <button 
                        onClick={() => onView(inv.id)}
                        className="p-2 text-slate-400 hover:text-blue-600 transition"
                        title="View & Print"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                      </button>
                      <button 
                        onClick={() => onEdit(inv.id)}
                        className="p-2 text-slate-400 hover:text-blue-600 transition"
                        title="Edit"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                      </button>
                      <button 
                        onClick={() => onDelete(inv.id)}
                        className="p-2 text-slate-400 hover:text-red-600 transition"
                        title="Delete"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default InvoiceList;
