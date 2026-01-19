
import React from 'react';
import { Invoice, CompanySettings, InvoiceStatus } from '../types';

interface InvoicePreviewProps {
  invoice: Invoice;
  settings: CompanySettings;
}

const InvoicePreview: React.FC<InvoicePreviewProps> = ({ invoice, settings }) => {
  const isPaid = invoice.status === 'PAID';
  const isDraft = invoice.status === 'DRAFT';

  const getWatermarkStyles = () => {
    if (isDraft) return 'border-slate-400 text-slate-400';
    if (isPaid) return 'border-green-600 text-green-600';
    return 'border-red-600 text-red-600';
  };

  const formatText = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="font-bold text-slate-900">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  const renderBulletPoints = (text: string) => {
    if (!text) return null;
    return (
      <ul className="list-disc list-inside space-y-1">
        {text.split('\n').filter(line => line.trim() !== '').map((line, i) => (
          <li key={i} className="text-left">{formatText(line.trim())}</li>
        ))}
      </ul>
    );
  };

  return (
    <div className="relative bg-white shadow-xl p-8 md:p-12 mx-auto max-w-4xl min-h-[1050px] border border-slate-200 rounded-sm">
      <div 
        className={`absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.05] select-none overflow-hidden`}
        style={{ zIndex: 0 }}
      >
        <span className={`text-[12rem] font-black border-[1rem] ${getWatermarkStyles()} rounded-3xl p-10 -rotate-45 uppercase`}>
          {invoice.status}
        </span>
      </div>

      <div className="relative z-10">
        <div className="flex justify-between items-start mb-12">
          <div>
            {settings.logo && <img src={settings.logo} alt="Logo" className="h-16 object-contain mb-4" />}
            <h1 className="text-3xl font-bold text-slate-800">{settings.name}</h1>
            <div className="text-slate-500 whitespace-pre-wrap mt-2">{settings.address}</div>
            <div className="text-slate-500 mt-1">{settings.email} • {settings.phone}</div>
            {settings.taxId && <div className="text-slate-500 mt-1">Tax ID: {settings.taxId}</div>}
          </div>
          <div className="text-right">
            <h2 className="text-5xl font-light text-slate-300 uppercase tracking-widest mb-4">Invoice</h2>
            <div className="text-slate-700 font-semibold">#{invoice.invoiceNumber}</div>
            <div className="text-slate-500">Date: {invoice.date}</div>
            <div className="text-slate-500">Due: {invoice.dueDate}</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 mb-12">
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Bill To</h3>
            <div className="font-bold text-lg text-slate-800">{invoice.client.name}</div>
            <div className="text-slate-500 whitespace-pre-wrap">{invoice.client.address}</div>
            <div className="text-slate-500 mt-1">{invoice.client.phone}</div>
            <div className="text-slate-500">{invoice.client.email}</div>
          </div>
          <div className="text-right flex flex-col items-end">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Amount Due</h3>
            <div className={`text-4xl font-bold ${isPaid ? 'text-green-600' : 'text-slate-800'}`}>
              {invoice.currency} {invoice.balanceDue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        <table className="w-full mb-8 border-collapse">
          <thead>
            <tr className="border-b-2 border-slate-800 text-left">
              <th className="py-4 font-bold text-slate-700">Description</th>
              <th className="py-4 px-4 font-bold text-slate-700 text-right">Qty</th>
              <th className="py-4 px-4 font-bold text-slate-700 text-right">Rate</th>
              <th className="py-4 font-bold text-slate-700 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item) => (
              <tr key={item.id} className="border-b border-slate-100 text-sm">
                <td className="py-4 text-slate-700">{item.description}</td>
                <td className="py-4 px-4 text-slate-600 text-right">{item.quantity}</td>
                <td className="py-4 px-4 text-slate-600 text-right">{invoice.currency} {item.rate.toFixed(2)}</td>
                <td className="py-4 font-semibold text-slate-800 text-right">{invoice.currency} {item.total.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Transaction History in Preview */}
        {invoice.transactions.length > 0 && (
          <div className="mb-12">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Transaction History</h3>
            <table className="w-full text-xs text-slate-500">
              <thead>
                <tr className="border-b border-slate-100 text-left">
                  <th className="pb-2 font-semibold">Payment Date</th>
                  <th className="pb-2 font-semibold">Note</th>
                  <th className="pb-2 font-semibold text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {invoice.transactions.map((t) => (
                  <tr key={t.id}>
                    <td className="py-2">{t.date}</td>
                    <td className="py-2 italic">{t.note || '-'}</td>
                    <td className="py-2 text-right font-medium text-slate-700">{invoice.currency} {t.amount.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex justify-between items-start gap-12">
          <div className="flex-1">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Banking Details</h3>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-slate-600 max-w-sm">
              <span className="font-medium text-slate-800">Bank Name:</span> <span>{invoice.paymentInfo.bankName || 'N/A'}</span>
              <span className="font-medium text-slate-800">Account Name:</span> <span>{invoice.paymentInfo.accountName || 'N/A'}</span>
              <span className="font-medium text-slate-800">Acc#:</span> <span>{invoice.paymentInfo.accountNumber || 'N/A'}</span>
              <span className="font-medium text-slate-800">Branch:</span> <span>{invoice.paymentInfo.branchName || 'N/A'}</span>
            </div>
            {invoice.notes && (
              <div className="mt-8">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Notes</h3>
                <div className="text-sm text-slate-500">{renderBulletPoints(invoice.notes)}</div>
              </div>
            )}
          </div>
          <div className="w-64">
            <div className="flex justify-between py-2 border-b border-slate-100 text-slate-600">
              <span>Subtotal</span>
              <span>{invoice.currency} {invoice.subtotal.toFixed(2)}</span>
            </div>
            {invoice.discount > 0 && (
              <div className="flex justify-between py-2 border-b border-slate-100 text-slate-600">
                <span>Discount</span>
                <span>-{invoice.currency} {invoice.discount.toFixed(2)}</span>
              </div>
            )}
            {invoice.taxAmount > 0 && (
              <div className="flex justify-between py-2 border-b border-slate-100 text-slate-600">
                <span>Tax ({invoice.taxRate}%)</span>
                <span>{invoice.currency} {invoice.taxAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between py-4 text-xl font-bold text-slate-900 border-b-2 border-slate-900">
              <span>Total</span>
              <span>{invoice.currency} {invoice.grandTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between py-2 text-slate-500">
              <span>Total Paid</span>
              <span>{invoice.currency} {invoice.amountPaid.toFixed(2)}</span>
            </div>
            <div className={`flex justify-between py-3 font-bold ${isPaid ? 'text-green-600' : 'text-blue-600'}`}>
              <span>Balance Due</span>
              <span>{invoice.currency} {invoice.balanceDue.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {invoice.terms && (
          <div className="mt-12 pt-8 border-t border-slate-100">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 text-center">Terms & Conditions</h3>
            <div className="text-[10px] text-slate-400 max-w-2xl mx-auto">{renderBulletPoints(invoice.terms)}</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InvoicePreview;
