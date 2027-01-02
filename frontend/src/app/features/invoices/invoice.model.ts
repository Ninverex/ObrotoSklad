export type InvoiceStatus = 'Issued' | 'Paid' | 'Overdue' | 'Cancelled';

export interface InvoiceItem {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  vatRate: number;
  netAmount: number;
  grossAmount: number;
}

export interface Invoice {
  id: number;
  invoiceNumber: string;
  orderId: number;
  orderNumber: string;
  customerName: string;
  customerNip: string;
  customerAddress: string;
  issueDate: string;
  dueDate: string;
  status: InvoiceStatus;
  totalNet: number;
  totalVat: number;
  totalGross: number;
  items: InvoiceItem[];
}
