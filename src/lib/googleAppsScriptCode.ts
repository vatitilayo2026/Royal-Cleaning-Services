/**
 * Royal Cleaning Services - Google Apps Script Integration
 * Contains the complete, copy-paste-ready script for Google Sheets (Code.gs)
 * and client-side webhook dispatcher utilities.
 */

export const GOOGLE_APPS_SCRIPT_CODE = `/**
 * =========================================================================
 * Royal Cleaning Services - Operational Google Sheet Webhook (Code.gs)
 * Abuja, Nigeria
 * =========================================================================
 * 
 * FEATURES:
 * 1. Synchronizes 5 Structured Operational Sheets:
 *    - Sheet 1: Service Requests (All bookings, statuses, balances, Abuja properties)
 *    - Sheet 2: Services & Pricing (Terrace, Duplex, Bungalow, BQ, Commercial)
 *    - Sheet 3: Customers (Contact directory)
 *    - Sheet 4: Payments (Financial logs & transaction records)
 *    - Sheet 5: Dashboard Metrics (Real-time financial & job KPIs)
 * 2. Formatted with Royal Cleaning Charcoal (#1C1E22) frozen headers & auto-fit columns
 * 3. Handles both Live Webhook POSTs and Direct Manual In-Sheet Execution
 */

// Webhook GET Handler (Connection Health Check)
function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({
    status: "ok",
    service: "Royal Cleaning Services Operational Sync",
    location: "Abuja, Nigeria",
    connectedAt: new Date().toISOString(),
    message: "Google Apps Script Webhook is active and connected!"
  })).setMimeType(ContentService.MimeType.JSON);
}

// Webhook POST Handler (Receives JSON data from Royal Cleaning Web App)
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000); // Wait up to 15 seconds to prevent race conditions

    if (!e || !e.postData || !e.postData.contents) {
      return ContentService.createTextOutput(JSON.stringify({
        status: "error",
        message: "No data payload received"
      })).setMimeType(ContentService.MimeType.JSON);
    }

    var payload = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();

    if (payload.requests && Array.isArray(payload.requests)) {
      syncServiceRequestsSheet(ss, payload.requests);
    }

    if (payload.services && Array.isArray(payload.services)) {
      syncServicesSheet(ss, payload.services);
    }

    if (payload.customers && Array.isArray(payload.customers)) {
      syncCustomersSheet(ss, payload.customers);
    }

    if (payload.payments && Array.isArray(payload.payments)) {
      syncPaymentsSheet(ss, payload.payments);
    }

    syncDashboardSheet(ss, payload);

    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      message: "Royal Cleaning Google Sheet updated successfully",
      syncedAt: new Date().toISOString(),
      counts: {
        requests: payload.requests ? payload.requests.length : 0,
        services: payload.services ? payload.services.length : 0,
        customers: payload.customers ? payload.customers.length : 0,
        payments: payload.payments ? payload.payments.length : 0
      }
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

// --- SHEET 1: SERVICE REQUESTS ---
function syncServiceRequestsSheet(ss, requests) {
  var sheet = getOrCreateSheet(ss, "Service Requests");
  sheet.clear();

  var headers = [
    "Request ID", "Customer Name", "Phone", "Service", "Property Type", 
    "Property Address", "Date Requested", "Preferred Date", "Scheduled Date", 
    "Amount Due (NGN)", "Amount Paid (NGN)", "Balance (NGN)", 
    "Payment Status", "Job Status", "Completion Date", "Last Updated"
  ];

  var rows = requests.map(function(r) {
    var amountDue = Number(r.amountDue || 0);
    var amountPaid = Number(r.amountPaid || 0);
    var balance = Number(r.balance !== undefined ? r.balance : (amountDue - amountPaid));

    return [
      r.requestId || "",
      r.customerName || "",
      r.customerPhone || "",
      r.serviceName || "",
      r.propertyType || "",
      r.address || "",
      r.createdAt ? formatDate(r.createdAt) : "",
      r.preferredDate || "",
      r.assignedDate || "—",
      amountDue,
      amountPaid,
      balance,
      r.paymentStatus || "Pending",
      r.requestStatus || "REQUESTED",
      r.completedDate ? formatDate(r.completedDate) : "—",
      r.updatedAt ? formatDateTime(r.updatedAt) : formatDateTime(new Date())
    ];
  });

  formatSheet(sheet, headers, rows);
  
  // Format currency columns J, K, L (Columns 10, 11, 12)
  if (rows.length > 0) {
    sheet.getRange(2, 10, rows.length, 3).setNumberFormat("₦#,##0");
  }
}

// --- SHEET 2: SERVICES & PRICING ---
function syncServicesSheet(ss, services) {
  var sheet = getOrCreateSheet(ss, "Services & Pricing");
  sheet.clear();

  var headers = [
    "Service ID", "Service Name", "Category", "Base Price (NGN)", 
    "Estimated Duration", "Active Status", "Description"
  ];

  var rows = services.map(function(s) {
    return [
      s.serviceId || "",
      s.serviceName || "",
      s.category || "",
      Number(s.basePrice || 0),
      s.duration || "",
      s.active ? "Active" : "Inactive",
      s.description || ""
    ];
  });

  formatSheet(sheet, headers, rows);
  if (rows.length > 0) {
    sheet.getRange(2, 4, rows.length, 1).setNumberFormat("₦#,##0");
  }
}

// --- SHEET 3: CUSTOMERS ---
function syncCustomersSheet(ss, customers) {
  var sheet = getOrCreateSheet(ss, "Customers");
  sheet.clear();

  var headers = [
    "Customer ID", "Full Name", "Email Address", "Phone Number", "Role", "Member Since"
  ];

  var rows = customers.map(function(c) {
    return [
      c.userId || "",
      c.fullName || "",
      c.email || "",
      c.phoneNumber || "",
      c.role || "customer",
      c.createdAt ? formatDate(c.createdAt) : ""
    ];
  });

  formatSheet(sheet, headers, rows);
}

// --- SHEET 4: PAYMENTS ---
function syncPaymentsSheet(ss, payments) {
  var sheet = getOrCreateSheet(ss, "Payments");
  sheet.clear();

  var headers = [
    "Payment ID", "Request ID", "Customer Name", "Amount (NGN)", 
    "Method", "Transaction Reference", "Payment Date", "Status"
  ];

  var rows = payments.map(function(p) {
    return [
      p.paymentId || "",
      p.requestId || "",
      p.customerName || "",
      Number(p.amount || 0),
      p.method || "Bank Transfer",
      p.reference || "",
      p.createdAt ? formatDateTime(p.createdAt) : "",
      p.status || "Completed"
    ];
  });

  formatSheet(sheet, headers, rows);
  if (rows.length > 0) {
    sheet.getRange(2, 4, rows.length, 1).setNumberFormat("₦#,##0");
  }
}

// --- SHEET 5: DASHBOARD METRICS ---
function syncDashboardSheet(ss, data) {
  var sheet = getOrCreateSheet(ss, "Dashboard Metrics");
  sheet.clear();

  var requests = data.requests || [];
  var totalRevenue = requests.reduce(function(acc, r) { return acc + Number(r.amountPaid || 0); }, 0);
  var totalOutstanding = requests.reduce(function(acc, r) { 
    return acc + Number(r.balance !== undefined ? r.balance : (Number(r.amountDue || 0) - Number(r.amountPaid || 0))); 
  }, 0);
  var completedCount = requests.filter(function(r) { return r.requestStatus === "COMPLETED"; }).length;
  var inProgressCount = requests.filter(function(r) { return r.requestStatus === "IN PROGRESS"; }).length;
  var pendingCount = requests.filter(function(r) { return r.requestStatus === "REQUESTED" || r.requestStatus === "CONFIRMED"; }).length;

  var titleRange = sheet.getRange(1, 1, 1, 4);
  titleRange.merge();
  titleRange.setValue("ROYAL CLEANING SERVICES — OPERATIONAL DASHBOARD (ABUJA)");
  titleRange.setBackground("#1C1E22").setFontColor("#FFD500").setFontWeight("bold").setFontSize(12).setHorizontalAlignment("center");

  var metricHeaders = ["Metric / KPI", "Value", "Notes / Details"];
  sheet.getRange(3, 1, 1, 3).setValues([metricHeaders])
    .setBackground("#FFF4B2").setFontColor("#1C1E22").setFontWeight("bold");

  var metricData = [
    ["Total Bookings Received", requests.length, "Total requests submitted across all residential & commercial categories"],
    ["Jobs Completed", completedCount, "Jobs inspected & marked completed"],
    ["Jobs In Progress", inProgressCount, "Cleaners currently actively executing on site"],
    ["Pending Action", pendingCount, "Awaiting confirmation or scheduling"],
    ["Total Revenue Collected (NGN)", totalRevenue, "Confirmed payments received to date"],
    ["Total Outstanding Balance (NGN)", totalOutstanding, "Accounts receivable balance to be settled"],
    ["Active Cleaners / Fleet Staff", 6, "Abuja Operations Team"],
    ["Last Synchronized Timestamp", new Date().toLocaleString(), "Updated via Royal Cleaning Live Webhook"]
  ];

  sheet.getRange(4, 1, metricData.length, 3).setValues(metricData);
  sheet.getRange(8, 2, 2, 1).setNumberFormat("₦#,##0"); // Format revenue & balance as currency

  sheet.setColumnWidth(1, 280);
  sheet.setColumnWidth(2, 180);
  sheet.setColumnWidth(3, 420);
  sheet.setRowHeight(1, 40);
}

// --- UTILITY FORMATTING HELPERS ---
function getOrCreateSheet(ss, name) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  return sheet;
}

function formatSheet(sheet, headers, rows) {
  // Set headers
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  
  // Style header row (Royal Cleaning Charcoal & White text)
  var headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setBackground("#1C1E22");
  headerRange.setFontColor("#FFFFFF");
  headerRange.setFontWeight("bold");
  headerRange.setFontSize(10);
  headerRange.setHorizontalAlignment("center");
  sheet.setRowHeight(1, 35);
  sheet.setFrozenRows(1);

  // Set rows
  if (rows && rows.length > 0) {
    sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
    sheet.getRange(2, 1, rows.length, headers.length).setFontSize(9);
    
    // Zebra striping
    for (var i = 2; i <= rows.length + 1; i++) {
      if (i % 2 === 0) {
        sheet.getRange(i, 1, 1, headers.length).setBackground("#FFFFFF");
      } else {
        sheet.getRange(i, 1, 1, headers.length).setBackground("#FAF9F5");
      }
    }
  }

  // Auto-fit column widths
  for (var col = 1; col <= headers.length; col++) {
    sheet.autoResizeColumn(col);
  }
}

function formatDate(isoStr) {
  if (!isoStr) return "";
  try {
    var d = new Date(isoStr);
    return Utilities.formatDate(d, Session.getScriptTimeZone() || "GMT+1", "yyyy-MM-dd");
  } catch (e) {
    return isoStr;
  }
}

function formatDateTime(isoStr) {
  if (!isoStr) return "";
  try {
    var d = new Date(isoStr);
    return Utilities.formatDate(d, Session.getScriptTimeZone() || "GMT+1", "yyyy-MM-dd HH:mm:ss");
  } catch (e) {
    return isoStr;
  }
}

/**
 * Run this test function in the Apps Script Editor to verify setup instantly!
 */
function testSetup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  syncDashboardSheet(ss, { requests: [] });
  Logger.log("Test execution successful! Your Google Sheet is formatted and ready for Royal Cleaning webhook data.");
}
`;

export const STORAGE_WEBHOOK_KEY = 'cleanroyal_google_sheet_webhook_url';

export function getStoredWebhookUrl(): string {
  try {
    return localStorage.getItem(STORAGE_WEBHOOK_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredWebhookUrl(url: string): void {
  try {
    localStorage.setItem(STORAGE_WEBHOOK_KEY, url.trim());
  } catch {
    // ignore
  }
}

export interface SyncPayload {
  requests: any[];
  services: any[];
  customers: any[];
  payments: any[];
}

export async function sendSyncToGoogleSheet(
  webhookUrl: string,
  payload: SyncPayload
): Promise<{ success: boolean; message: string; details?: any }> {
  if (!webhookUrl || !webhookUrl.startsWith('http')) {
    return {
      success: false,
      message: 'Please provide a valid Google Apps Script Web App URL (starts with https://script.google.com/macros/s/...)',
    };
  }

  try {
    // Use text/plain to avoid CORS preflight rejection by Google Apps Script
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });

    // In CORS mode, Google Apps Script redirects to script.googleusercontent.com
    if (response.ok) {
      try {
        const data = await response.json();
        return {
          success: data.status === 'success' || data.status === 'ok',
          message: data.message || 'Data successfully sent to Google Sheet!',
          details: data,
        };
      } catch {
        return {
          success: true,
          message: 'Data successfully transmitted to Google Sheet!',
        };
      }
    } else {
      return {
        success: false,
        message: `Google Sheets responded with HTTP status ${response.status}`,
      };
    }
  } catch (err: any) {
    // If standard fetch failed due to opaque redirect or CORS, attempt no-cors mode
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(payload),
      });

      return {
        success: true,
        message: 'Payload sent to Google Sheet (no-cors mode completed successfully). Check your Google Sheet to verify updated rows!',
      };
    } catch (fallbackErr: any) {
      return {
        success: false,
        message: fallbackErr?.message || err?.message || 'Failed to connect to Google Apps Script Web App',
      };
    }
  }
}
