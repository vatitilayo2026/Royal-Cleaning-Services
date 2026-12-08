import * as XLSX from 'xlsx';
import { ServiceRequest, CleaningService, PaymentRecord, UserProfile } from '../types';

export interface ReportData {
  requests: ServiceRequest[];
  services: CleaningService[];
  customers: UserProfile[];
  payments: PaymentRecord[];
}

/**
 * Builds the 5-sheet Operational Workbook adhering strictly to Section 17
 */
export function generateOperationalWorkbook(data: ReportData): XLSX.WorkBook {
  const wb = XLSX.utils.book_new();

  // ----------------------------------------------------
  // Sheet 1 — Service Requests
  // ----------------------------------------------------
  const requestsHeader = [
    'Request ID',
    'Customer Name',
    'Phone',
    'Service',
    'Property Type',
    'Address',
    'Date Requested',
    'Preferred Date',
    'Scheduled Date',
    'Amount Due',
    'Amount Paid',
    'Balance',
    'Payment Status',
    'Request Status',
    'Completion Date',
    'Last Updated',
  ];

  const requestsRows = data.requests.map((req) => [
    req.requestId,
    req.customerName,
    req.customerPhone,
    req.serviceName,
    req.propertyType,
    req.address,
    req.createdAt ? new Date(req.createdAt).toLocaleDateString() : '',
    req.preferredDate,
    req.assignedDate || '—',
    req.amountDue || 0,
    req.amountPaid || 0,
    req.balance || 0,
    req.paymentStatus,
    req.requestStatus,
    req.completedDate ? new Date(req.completedDate).toLocaleDateString() : '—',
    req.updatedAt ? new Date(req.updatedAt).toLocaleString() : '',
  ]);

  const wsRequests = XLSX.utils.aoa_to_sheet([requestsHeader, ...requestsRows]);
  wsRequests['!cols'] = [
    { wch: 14 },
    { wch: 22 },
    { wch: 18 },
    { wch: 20 },
    { wch: 16 },
    { wch: 32 },
    { wch: 16 },
    { wch: 16 },
    { wch: 16 },
    { wch: 14 },
    { wch: 14 },
    { wch: 14 },
    { wch: 16 },
    { wch: 16 },
    { wch: 16 },
    { wch: 20 },
  ];
  XLSX.utils.book_append_sheet(wb, wsRequests, 'Service Requests');

  // ----------------------------------------------------
  // Sheet 2 — Services & Pricing
  // ----------------------------------------------------
  const servicesHeader = [
    'Service ID',
    'Service',
    'Category',
    'Description',
    'Price',
    'Duration',
    'Active',
  ];

  const servicesRows = data.services.map((srv) => [
    srv.serviceId,
    srv.serviceName,
    srv.category,
    srv.description,
    srv.basePrice,
    srv.duration,
    srv.active ? 'Yes' : 'No',
  ]);

  const wsServices = XLSX.utils.aoa_to_sheet([servicesHeader, ...servicesRows]);
  wsServices['!cols'] = [
    { wch: 20 },
    { wch: 24 },
    { wch: 16 },
    { wch: 45 },
    { wch: 14 },
    { wch: 16 },
    { wch: 10 },
  ];
  XLSX.utils.book_append_sheet(wb, wsServices, 'Services & Pricing');

  // ----------------------------------------------------
  // Sheet 3 — Customers
  // ----------------------------------------------------
  const customersHeader = [
    'Customer ID',
    'Customer Name',
    'Email',
    'Phone',
    'Registration Date',
  ];

  const customersRows = data.customers.map((c) => [
    c.uid,
    c.fullName,
    c.email,
    c.phone,
    c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '',
  ]);

  const wsCustomers = XLSX.utils.aoa_to_sheet([customersHeader, ...customersRows]);
  wsCustomers['!cols'] = [
    { wch: 28 },
    { wch: 24 },
    { wch: 28 },
    { wch: 18 },
    { wch: 18 },
  ];
  XLSX.utils.book_append_sheet(wb, wsCustomers, 'Customers');

  // ----------------------------------------------------
  // Sheet 4 — Payments
  // ----------------------------------------------------
  const paymentsHeader = [
    'Payment ID',
    'Request ID',
    'Customer',
    'Amount',
    'Payment Status',
    'Payment Reference',
    'Paid Date',
  ];

  const paymentsRows = data.payments.map((p) => [
    p.paymentId,
    p.requestId,
    p.customerName || p.customerId,
    p.amount,
    p.paymentStatus,
    p.paymentReference,
    p.paidAt ? new Date(p.paidAt).toLocaleString() : '',
  ]);

  const wsPayments = XLSX.utils.aoa_to_sheet([paymentsHeader, ...paymentsRows]);
  wsPayments['!cols'] = [
    { wch: 18 },
    { wch: 16 },
    { wch: 24 },
    { wch: 14 },
    { wch: 16 },
    { wch: 24 },
    { wch: 20 },
  ];
  XLSX.utils.book_append_sheet(wb, wsPayments, 'Payments');

  // ----------------------------------------------------
  // Sheet 5 — Dashboard (Executive Summary)
  // ----------------------------------------------------
  const totalRequests = data.requests.length;
  const totalCompleted = data.requests.filter((r) => r.requestStatus === 'COMPLETED').length;
  const totalPending = data.requests.filter((r) => r.requestStatus === 'REQUESTED' || r.requestStatus === 'CONFIRMED').length;
  const totalPaid = data.requests.filter((r) => r.paymentStatus === 'Paid').length;
  const totalOutstanding = data.requests
    .reduce((acc, r) => acc + (r.balance || (r.amountDue - r.amountPaid) || 0), 0);
  const totalRevenue = data.requests
    .reduce((acc, r) => acc + (r.amountPaid || 0), 0);

  // Group by service
  const serviceCounts: Record<string, number> = {};
  data.requests.forEach((r) => {
    serviceCounts[r.serviceName] = (serviceCounts[r.serviceName] || 0) + 1;
  });

  const dashboardRows: any[][] = [
    ['ROYAL CLEANING SERVICES - OPERATIONAL REPORT DASHBOARD'],
    ['Generated On:', new Date().toLocaleString()],
    [''],
    ['KEY PERFORMANCE METRICS', 'VALUE'],
    ['Total Requests', totalRequests],
    ['Total Completed Jobs', totalCompleted],
    ['Total Pending Requests', totalPending],
    ['Total Paid Requests', totalPaid],
    ['Total Outstanding Balance (NGN)', totalOutstanding],
    ['Total Collected Revenue (NGN)', totalRevenue],
    [''],
    ['REQUESTS BY SERVICE BREAKDOWN', 'COUNT'],
    ...Object.entries(serviceCounts).map(([name, count]) => [name, count]),
    [''],
    ['PAID VS UNPAID BREAKDOWN', 'COUNT'],
    ['Paid in Full', totalPaid],
    ['Pending / Partially Paid', totalRequests - totalPaid],
    [''],
    ['JOB STATUS BREAKDOWN', 'COUNT'],
    ['Requested', data.requests.filter((r) => r.requestStatus === 'REQUESTED').length],
    ['Confirmed', data.requests.filter((r) => r.requestStatus === 'CONFIRMED').length],
    ['Scheduled', data.requests.filter((r) => r.requestStatus === 'SCHEDULED').length],
    ['In Progress', data.requests.filter((r) => r.requestStatus === 'IN PROGRESS').length],
    ['Completed', totalCompleted],
    ['Cancelled', data.requests.filter((r) => r.requestStatus === 'CANCELLED').length],
  ];

  const wsDashboard = XLSX.utils.aoa_to_sheet(dashboardRows);
  wsDashboard['!cols'] = [{ wch: 38 }, { wch: 22 }];
  XLSX.utils.book_append_sheet(wb, wsDashboard, 'Dashboard');

  return wb;
}

/**
 * Downloads the complete operational report as Microsoft Excel (.xlsx) file
 */
export function exportToExcel(data: ReportData, filename = 'Royal_Cleaning_Operations_Report.xlsx') {
  const wb = generateOperationalWorkbook(data);
  XLSX.writeFile(wb, filename);
}
