
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: 'invoices' | 'settings' | 'create' | 'view';
  onTabChange: (tab: 'invoices' | 'settings' | 'create') => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange }) => {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      {/* Sidebar - Hidden on print */}
      <aside className="no-print w-full md:w-64 bg-slate-900 text-white p-6 flex flex-col gap-8 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-xl">I</div>
          <h1 className="text-xl font-bold tracking-tight">InvoiceMaster</h1>
        </div>

        <nav className="flex flex-col gap-2">
          <button
            onClick={() => onTabChange('invoices')}
            className={`flex items-center gap-3 p-3 rounded-lg transition ${activeTab === 'invoices' ? 'bg-blue-600' : 'hover:bg-slate-800'}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
            Invoices
          </button>
          <button
            onClick={() => onTabChange('create')}
            className={`flex items-center gap-3 p-3 rounded-lg transition ${activeTab === 'create' ? 'bg-blue-600' : 'hover:bg-slate-800'}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
            Create New
          </button>
          <button
            onClick={() => onTabChange('settings')}
            className={`flex items-center gap-3 p-3 rounded-lg transition ${activeTab === 'settings' ? 'bg-blue-600' : 'hover:bg-slate-800'}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            Company Settings
          </button>
        </nav>

        <div className="mt-auto border-t border-slate-700 pt-6">
          <p className="text-xs text-slate-400">InvoiceMaster Pro v1.0</p>
          <p className="text-xs text-slate-400">Senior Dev Edition</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-10 overflow-auto">
        {children}
      </main>
    </div>
  );
};

export default Layout;
