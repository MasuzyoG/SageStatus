export type TransactionType = 'invoice' | 'payment' | 'credit_note';

export type IntegrationStatus = 'integrated' | 'pending' | 'failed';

export interface IntegrationRecord {
  id: string;
  showId: string;
  storeId: string;
  storeName: string;
  transactionType: TransactionType;
  documentNumber: string;
  amount: number;
  currency: string;
  status: IntegrationStatus;
  createdAt: Date;
  integratedAt?: Date;
  errorMessage?: string;
}

export interface StoreBreakdown {
  storeId: string;
  storeName: string;
  invoices: { integrated: number; pending: number; failed: number };
  payments: { integrated: number; pending: number; failed: number };
  creditNotes: { integrated: number; pending: number; failed: number };
}

export interface ShowBreakdown {
  showId: string;
  showName: string;
  total: number;
  integrated: number;
  pending: number;
  failed: number;
  stores: StoreBreakdown[];
}

export interface DashboardStats {
  totalInvoices: number;
  integrated: number;
  pending: number;
  failed: number;
  totalInvoicesCount: number;
  totalCreditNotesCount: number;
  totalPaymentsCount: number;
  pendingInvoices: number;
  pendingCreditNotes: number;
  pendingPayments: number;
  errorTransactionsCount: number;
  lastUpdated: Date;
}

export interface OrderSummaryRow {
  locationId: string;
  locationName: string;
  orderDescription: string;
  orderType: TransactionType;
  total: number;
  notInErp: number;
  errors: number;
}

export interface IntegrationErrorLog {
  TransType: string;
  TransDate: string;
  TransTime: string;
  TransNo: string;
  CustomerNo: string;
  ItemNo: string;
  Message: string;
  lLogNO: number;
}
