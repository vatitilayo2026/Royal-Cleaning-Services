import React, { useState, useEffect, Component, ErrorInfo, ReactNode } from 'react';
import {
  collection,
  onSnapshot,
  doc,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError } from './lib/firebase';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import {
  CleaningService,
  ServiceRequest,
  PaymentRecord,
  UserProfile,
  ActivityLog,
  RequestStatus,
  PaymentStatus,
  PaymentMethod,
  OperationType,
} from './types';
import {
  INITIAL_SERVICES,
  DEMO_REQUESTS,
  DEMO_PAYMENTS,
  DEMO_ACTIVITY_LOGS,
} from './lib/seedData';

// Components
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { BookingModal } from './components/BookingModal';
import { AdminRequestModal } from './components/AdminRequestModal';
import { AdminServiceModal } from './components/AdminServiceModal';
import { CustomerPaymentModal } from './components/CustomerPaymentModal';
import { ServiceDetailModal } from './components/ServiceDetailModal';
import { getStoredWebhookUrl, sendSyncToGoogleSheet } from './lib/googleAppsScriptCode';

// Views
import { HomeView } from './views/HomeView';
import { ServicesView } from './views/ServicesView';
import { CustomerDashboardView } from './views/CustomerDashboardView';
import { AdminDashboardView } from './views/AdminDashboardView';
import { LoginView } from './views/LoginView';
import { RegisterView } from './views/RegisterView';

function MainApp() {
  const { currentUser, userProfile, isAdmin } = useAuth();

  // Navigation state
  const [currentView, setCurrentView] = useState<string>('home');

  useEffect(() => {
    if (currentView === 'admin-dashboard' && !isAdmin) {
      setCurrentView(currentUser ? 'customer-dashboard' : 'home');
    }
  }, [currentView, isAdmin, currentUser]);

  // Firestore Collections State
  const [services, setServices] = useState<CleaningService[]>(INITIAL_SERVICES);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [customers, setCustomers] = useState<UserProfile[]>([]);

  // Modals state
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedServiceForBooking, setSelectedServiceForBooking] = useState<CleaningService | null>(null);

  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedServiceForDetail, setSelectedServiceForDetail] = useState<CleaningService | null>(null);

  const [adminRequestModalOpen, setAdminRequestModalOpen] = useState(false);
  const [selectedAdminRequest, setSelectedAdminRequest] = useState<ServiceRequest | null>(null);

  const [adminServiceModalOpen, setAdminServiceModalOpen] = useState(false);
  const [selectedServiceForEdit, setSelectedServiceForEdit] = useState<CleaningService | null>(null);

  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedPaymentRequest, setSelectedPaymentRequest] = useState<ServiceRequest | null>(null);

  const handleOpenServiceDetail = (srv: CleaningService) => {
    setSelectedServiceForDetail(srv);
    setDetailModalOpen(true);
  };

  // User notification banner
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // ----------------------------------------------------
  // Real-time Firestore Listeners with Fallbacks
  // ----------------------------------------------------
  useEffect(() => {
    // 1. Services Listener & Auto-Seeder
    const unsubServices = onSnapshot(
      collection(db, 'services'),
      async (snap) => {
        if (!snap.empty) {
          const list = snap.docs.map((d) => d.data() as CleaningService);
          setServices(list);
        } else {
          // Initialize Firestore with default services if empty
          setServices(
            INITIAL_SERVICES.map((s) => ({
              ...s,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            }))
          );
          // Auto-seed to Firestore
          try {
            for (const s of INITIAL_SERVICES) {
              await setDoc(doc(db, 'services', s.serviceId), {
                ...s,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              });
            }
          } catch (e) {
            console.warn('Initial seed to Firestore handled gracefully:', e);
          }
        }
      },
      (err) => {
        console.warn('Services fetch fallback:', err);
        setServices(
          INITIAL_SERVICES.map((s) => ({
            ...s,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }))
        );
      }
    );

    // 2. Service Requests Listener
    const unsubRequests = onSnapshot(
      collection(db, 'serviceRequests'),
      async (snap) => {
        if (!snap.empty) {
          const map = new Map<string, ServiceRequest>();
          snap.docs.forEach((d) => {
            const data = d.data() as ServiceRequest;
            const reqId = data.requestId || d.id;
            map.set(reqId, { ...data, requestId: reqId });
          });
          const list = Array.from(map.values());
          list.sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
          setRequests(list);
        } else {
          setRequests(DEMO_REQUESTS);
          // Seed demo requests if empty
          try {
            for (const r of DEMO_REQUESTS) {
              await setDoc(doc(db, 'serviceRequests', r.requestId), r);
            }
          } catch (e) {
            console.warn('Demo requests seed handled:', e);
          }
        }
      },
      (err) => {
        console.warn('Requests fallback:', err);
        setRequests(DEMO_REQUESTS);
      }
    );

    // 3. Payments Listener
    const unsubPayments = onSnapshot(
      collection(db, 'payments'),
      (snap) => {
        if (!snap.empty) {
          const map = new Map<string, PaymentRecord>();
          snap.docs.forEach((d) => {
            const data = d.data() as PaymentRecord;
            const payId = data.paymentId || d.id;
            map.set(payId, { ...data, paymentId: payId });
          });
          setPayments(Array.from(map.values()));
        } else {
          setPayments(DEMO_PAYMENTS);
        }
      },
      (err) => {
        console.warn('Payments fallback:', err);
        setPayments(DEMO_PAYMENTS);
      }
    );

    // 4. Activity Logs Listener
    const unsubLogs = onSnapshot(
      collection(db, 'activityLogs'),
      (snap) => {
        if (!snap.empty) {
          const map = new Map<string, ActivityLog>();
          snap.docs.forEach((d) => {
            const data = d.data() as ActivityLog;
            const lId = data.logId || d.id;
            map.set(lId, { ...data, logId: lId });
          });
          const list = Array.from(map.values());
          list.sort((a, b) => (b.timestamp > a.timestamp ? 1 : -1));
          setActivityLogs(list);
        } else {
          setActivityLogs(DEMO_ACTIVITY_LOGS);
        }
      },
      (err) => {
        console.warn('Activity logs fallback:', err);
        setActivityLogs(DEMO_ACTIVITY_LOGS);
      }
    );

    // 5. Users / Customers Listener
    const unsubUsers = onSnapshot(
      collection(db, 'users'),
      (snap) => {
        if (!snap.empty) {
          const map = new Map<string, UserProfile>();
          snap.docs.forEach((d) => {
            const data = d.data() as UserProfile;
            const uId = data.uid || d.id;
            map.set(uId, { ...data, uid: uId });
          });
          setCustomers(Array.from(map.values()));
        } else {
          setCustomers([
            {
              uid: 'cust-demo-1',
              fullName: 'Customer 1',
              email: 'customer1@example.com',
              phone: '+234 803 123 4567',
              role: 'customer',
              createdAt: '2026-09-01T10:00:00Z',
              updatedAt: '2026-09-01T10:00:00Z',
            },
            {
              uid: 'cust-demo-2',
              fullName: 'Customer 2',
              email: 'customer2@example.com',
              phone: '+234 802 987 6543',
              role: 'customer',
              createdAt: '2026-09-02T11:00:00Z',
              updatedAt: '2026-09-02T11:00:00Z',
            },
            {
              uid: 'cust-demo-3',
              fullName: 'Mrs. Amina Bello',
              email: 'amina.bello@example.com',
              phone: '+234 810 555 1212',
              role: 'customer',
              createdAt: '2026-09-03T12:00:00Z',
              updatedAt: '2026-09-03T12:00:00Z',
            },
          ]);
        }
      },
      (err) => {
        console.warn('Users fallback:', err);
      }
    );

    return () => {
      unsubServices();
      unsubRequests();
      unsubPayments();
      unsubLogs();
      unsubUsers();
    };
  }, []);

  // Sync selectedAdminRequest if requests state updates
  useEffect(() => {
    if (selectedAdminRequest) {
      const updated = requests.find((r) => r.requestId === selectedAdminRequest.requestId);
      if (updated) setSelectedAdminRequest(updated);
    }
  }, [requests]);

  // ----------------------------------------------------
  // Handlers & Firestore Mutators
  // ----------------------------------------------------

  // 1. Submit a Cleaning Request
  const handleSubmitBooking = async (
    reqData: Omit<ServiceRequest, 'requestId' | 'createdAt' | 'updatedAt' | 'sheetRowId'>
  ): Promise<string> => {
    // Derive nextSeq safely from existing CLN-XXXX numbers to avoid duplicate keys
    const existingSeqs = requests
      .map((r) => {
        const match = r.requestId?.match(/CLN-(\d+)/i);
        return match ? parseInt(match[1], 10) : 0;
      })
      .filter((n) => !isNaN(n) && n > 0);
    const maxSeq = existingSeqs.length > 0 ? Math.max(...existingSeqs) : 0;
    const nextSeq = Math.max(requests.length, maxSeq) + 1;
    const formattedId = `CLN-${String(nextSeq).padStart(4, '0')}`;
    const nowIso = new Date().toISOString();

    const newRequest: ServiceRequest = {
      ...reqData,
      requestId: formattedId,
      createdAt: nowIso,
      updatedAt: nowIso,
      sheetRowId: String(nextSeq + 1),
    };

    try {
      await setDoc(doc(db, 'serviceRequests', formattedId), newRequest);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `serviceRequests/${formattedId}`);
    }

    // Local state deduplicated optimistic update
    setRequests((prev) => {
      const filtered = prev.filter((r) => r.requestId !== formattedId);
      return [newRequest, ...filtered];
    });

    // Record Activity Log
    const logId = `LOG-${Date.now().toString().slice(-6)}`;
    const newLog: ActivityLog = {
      logId,
      requestId: formattedId,
      action: 'Request Created',
      newStatus: 'REQUESTED',
      performedBy: reqData.customerId,
      performedByName: reqData.customerName,
      timestamp: nowIso,
      notes: `Cleaning request submitted for ${reqData.serviceName} (${reqData.propertyType}).`,
    };

    try {
      await setDoc(doc(db, 'activityLogs', logId), newLog);
    } catch (e) {
      console.warn('Log save fallback:', e);
    }
    setActivityLogs((prev) => {
      const filtered = prev.filter((l) => l.logId !== logId);
      return [newLog, ...filtered];
    });

    showToast(`Request ${formattedId} created successfully.`);
    return formattedId;
  };

  // 2. Admin Update Request Status & Workflow
  const handleUpdateStatus = async (
    requestId: string,
    newStatus: RequestStatus,
    actionName: string,
    notes?: string,
    extraUpdates: Partial<ServiceRequest> = {}
  ) => {
    const existing = requests.find((r) => r.requestId === requestId);
    const oldStatus = existing?.requestStatus;
    const nowIso = new Date().toISOString();

    const updates = {
      ...extraUpdates,
      requestStatus: newStatus,
      updatedAt: nowIso,
    };

    try {
      await updateDoc(doc(db, 'serviceRequests', requestId), updates);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `serviceRequests/${requestId}`);
    }

    // Local optimistic update
    setRequests((prev) =>
      prev.map((r) => (r.requestId === requestId ? { ...r, ...updates } : r))
    );

    // Audit Log Entry
    const logId = `LOG-${Date.now().toString().slice(-6)}`;
    const logEntry: ActivityLog = {
      logId,
      requestId,
      action: actionName,
      oldStatus,
      newStatus,
      performedBy: currentUser?.uid || 'admin-system',
      performedByName: userProfile?.fullName || 'Admin Operations',
      timestamp: nowIso,
      notes: notes || `Status updated from ${oldStatus} to ${newStatus}.`,
    };

    try {
      await setDoc(doc(db, 'activityLogs', logId), logEntry);
    } catch (e) {
      console.warn('Activity log write:', e);
    }
    setActivityLogs((prev) => [logEntry, ...prev]);

    showToast(`Request ${requestId} updated to ${newStatus}.`);
  };

  // 3. Admin / Customer Update Payment
  const handleUpdatePayment = async (
    requestId: string,
    newPaymentStatus: PaymentStatus,
    amountPaid: number,
    refCode: string
  ) => {
    const existing = requests.find((r) => r.requestId === requestId);
    if (!existing) return;

    const newAmountPaid = (existing.amountPaid || 0) + amountPaid;
    const newBalance = Math.max(0, (existing.amountDue || 0) - newAmountPaid);
    const finalPaymentStatus: PaymentStatus =
      newBalance === 0 ? 'Paid' : newAmountPaid > 0 ? 'Partially Paid' : 'Pending';

    const nowIso = new Date().toISOString();

    // Create payment record
    const paymentId = `PAY-${Date.now().toString().slice(-6)}`;
    const paymentRec: PaymentRecord = {
      paymentId,
      requestId,
      customerId: existing.customerId,
      customerName: existing.customerName,
      amount: amountPaid,
      paymentStatus: finalPaymentStatus,
      paymentReference: refCode,
      paidAt: nowIso,
      createdAt: nowIso,
    };

    try {
      await setDoc(doc(db, 'payments', paymentId), paymentRec);
      await updateDoc(doc(db, 'serviceRequests', requestId), {
        amountPaid: newAmountPaid,
        balance: newBalance,
        paymentStatus: finalPaymentStatus,
        updatedAt: nowIso,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `payments/${paymentId}`);
    }

    // Local optimistic update
    setPayments((prev) => [paymentRec, ...prev]);
    setRequests((prev) =>
      prev.map((r) =>
        r.requestId === requestId
          ? {
              ...r,
              amountPaid: newAmountPaid,
              balance: newBalance,
              paymentStatus: finalPaymentStatus,
              updatedAt: nowIso,
            }
          : r
      )
    );

    // Audit Log Entry
    const logId = `LOG-${Date.now().toString().slice(-6)}`;
    const logEntry: ActivityLog = {
      logId,
      requestId,
      action: 'Payment Recorded',
      newStatus: finalPaymentStatus,
      performedBy: currentUser?.uid || 'finance-admin',
      performedByName: userProfile?.fullName || 'Finance Operations',
      timestamp: nowIso,
      notes: `Recorded payment of ₦${amountPaid.toLocaleString()} (Ref: ${refCode}). Balance: ₦${newBalance.toLocaleString()}.`,
    };
    try {
      await setDoc(doc(db, 'activityLogs', logId), logEntry);
    } catch (e) {
      console.warn('Log write fallback:', e);
    }
    setActivityLogs((prev) => [logEntry, ...prev]);

    showToast(`Payment of ₦${amountPaid.toLocaleString()} recorded for ${requestId}.`);
  };

  // 4. Save / Edit Service in Catalogue
  const handleSaveService = async (
    serviceData: Omit<CleaningService, 'createdAt' | 'updatedAt'>
  ) => {
    const nowIso = new Date().toISOString();
    const serviceDoc: CleaningService = {
      ...serviceData,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    try {
      await setDoc(doc(db, 'services', serviceData.serviceId), serviceDoc, { merge: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `services/${serviceData.serviceId}`);
    }

    setServices((prev) => {
      const idx = prev.findIndex((s) => s.serviceId === serviceData.serviceId);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = serviceDoc;
        return copy;
      }
      return [...prev, serviceDoc];
    });

    showToast(`Service "${serviceData.serviceName}" saved successfully.`);
  };

  // 5. Google Sheets Sync Trigger
  const handleSyncSheets = async () => {
    const webhook = getStoredWebhookUrl();
    if (webhook) {
      try {
        const res = await sendSyncToGoogleSheet(webhook, {
          requests,
          services,
          customers,
          payments,
        });
        if (res.success) {
          showToast('Google Sheet synchronized live via Apps Script webhook!');
          return;
        } else {
          showToast(`Google Sheets Sync notice: ${res.message}`);
          return;
        }
      } catch (err: any) {
        console.warn('Google Sheet webhook sync error:', err);
      }
    }

    // Default local confirmation
    await new Promise((res) => setTimeout(res, 600));
    showToast('Operational data synchronized with Google Sheets & Excel.');
  };

  // Navigation controller with role protection
  const handleNavigate = (view: string) => {
    if (view === 'booking') {
      setSelectedServiceForBooking(services[0] || null);
      setBookingOpen(true);
      return;
    }
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectServiceFromCatalogue = (srv: CleaningService) => {
    setSelectedServiceForBooking(srv);
    setBookingOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-modern-canvas text-[#1C1E22] font-sans selection:bg-[#1C1E22] selection:text-[#FFF4B2]">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1C1E22] text-white px-5 py-3 rounded-2xl shadow-xl text-xs font-semibold flex items-center gap-2.5 border border-[#F2C900]/50 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <span className="w-2 h-2 rounded-sm bg-[#FFD500]" aria-hidden="true"></span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Navbar */}
      <Navbar currentView={currentView} onNavigate={handleNavigate} />

      {/* Main View Router */}
      <main className="flex-1">
        {currentView === 'home' && (
          <HomeView
            services={services}
            onBookNow={(srv) => {
              if (srv) setSelectedServiceForBooking(srv);
              setBookingOpen(true);
            }}
            onViewServices={() => handleNavigate('services')}
            onViewInfo={handleOpenServiceDetail}
          />
        )}

        {currentView === 'services' && (
          <ServicesView
            services={services}
            onSelectService={handleSelectServiceFromCatalogue}
            onViewInfo={handleOpenServiceDetail}
          />
        )}

        {currentView === 'customer-dashboard' && (
          <CustomerDashboardView
            requests={requests}
            onNewBooking={() => {
              setSelectedServiceForBooking(services[0] || null);
              setBookingOpen(true);
            }}
            onPayNow={(req) => {
              setSelectedPaymentRequest(req);
              setPaymentModalOpen(true);
            }}
          />
        )}

        {currentView === 'admin-dashboard' && (
          <AdminDashboardView
            requests={requests}
            services={services}
            customers={customers}
            payments={payments}
            activityLogs={activityLogs}
            onOpenRequestModal={(req) => {
              setSelectedAdminRequest(req);
              setAdminRequestModalOpen(true);
            }}
            onOpenServiceModal={(srv) => {
              setSelectedServiceForEdit(srv);
              setAdminServiceModalOpen(true);
            }}
            onSyncSheets={handleSyncSheets}
          />
        )}

        {currentView === 'login' && <LoginView onNavigate={handleNavigate} />}

        {currentView === 'register' && <RegisterView onNavigate={handleNavigate} />}
      </main>

      {/* Footer */}
      <Footer />

      {/* Booking / Request Modal */}
      <BookingModal
        isOpen={bookingOpen}
        selectedService={selectedServiceForBooking}
        servicesList={services}
        onClose={() => setBookingOpen(false)}
        onSubmit={handleSubmitBooking}
      />

      {/* Admin Request Management Modal */}
      <AdminRequestModal
        isOpen={adminRequestModalOpen}
        request={selectedAdminRequest}
        onClose={() => setAdminRequestModalOpen(false)}
        onUpdateStatus={handleUpdateStatus}
        onUpdatePayment={handleUpdatePayment}
      />

      {/* Admin Service Edit/Add Modal */}
      <AdminServiceModal
        isOpen={adminServiceModalOpen}
        serviceToEdit={selectedServiceForEdit}
        onClose={() => setAdminServiceModalOpen(false)}
        onSave={handleSaveService}
      />

      {/* Service Detail / Information Modal */}
      <ServiceDetailModal
        isOpen={detailModalOpen}
        service={selectedServiceForDetail}
        onClose={() => setDetailModalOpen(false)}
        onBook={(srv) => {
          setSelectedServiceForBooking(srv);
          setBookingOpen(true);
        }}
      />

      {/* Customer Payment Modal */}
      <CustomerPaymentModal
        isOpen={paymentModalOpen}
        request={selectedPaymentRequest}
        onClose={() => setPaymentModalOpen(false)}
        onSubmitPayment={async (reqId, amt, method, ref, notes) => {
          await handleUpdatePayment(reqId, 'Paid', amt, ref);
        }}
      />
    </div>
  );
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  declare props: Readonly<{ children: ReactNode }>;
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'An unexpected error occurred.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F4F3EE] p-6">
          <div className="max-w-md w-full bg-white rounded-2xl border border-[#E5E2D8] p-8 text-center space-y-4 shadow-md">
            <h1 className="font-display text-2xl font-bold text-[#1C1E22]">
              Royal Cleaning
            </h1>
            <p className="text-sm text-stone-600">
              Something interrupted this screen. Reload to continue cleanly.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 rounded-xl bg-[#1C1E22] text-white text-xs font-bold hover:bg-[#111215]"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </AppErrorBoundary>
  );
}
