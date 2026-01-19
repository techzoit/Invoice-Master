
export type InvoiceStatus = 'PAID' | 'UNPAID' | 'DRAFT';

export interface Transaction {
  id: string;
  date: string;
  amount: number;
  note: string;
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
  total: number;
}

export interface CompanySettings {
  name: string;
  logo: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  taxId: string;
  defaultCurrency: string;
}

export interface ClientInfo {
  name: string;
  address: string;
  phone: string;
  email: string;
}

export interface PaymentInfo {
  payeeName: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  branchName: string;
  notes: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  date: string;
  dueDate: string;
  currency: string;
  status: InvoiceStatus;
  client: ClientInfo;
  items: LineItem[];
  transactions: Transaction[];
  subtotal: number;
  discount: number;
  taxRate: number;
  taxAmount: number;
  additionalCharges: number;
  grandTotal: number;
  amountPaid: number;
  balanceDue: number;
  paymentInfo: PaymentInfo;
  notes: string;
  terms: string;
  referenceNumber: string;
  createdAt: string;
}

export const DEFAULT_COMPANY_SETTINGS: CompanySettings = {
  name: "Your Company Name",
  logo: "https://picsum.photos/200/100?random=1",
  address: "123 Business Avenue, Suite 100\nCity, State 12345",
  phone: "+1 (555) 000-0000",
  email: "billing@yourcompany.com",
  website: "www.yourcompany.com",
  taxId: "VAT-12345678",
  defaultCurrency: "USD"
};
