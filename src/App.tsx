import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './pages/Dashboard';
import { CreateTicketPage } from './pages/CreateTicketPage';
import { TicketDetails } from './pages/TicketDetails';
import { NotFoundPage } from './pages/NotFoundPage';
import { CreateTicketModal } from './components/CreateTicketModal';

export default function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <ToastProvider>
      <BrowserRouter>
        <div className="h-screen w-screen bg-slate-50 text-slate-900 flex overflow-hidden font-sans antialiased">
          {/* Left Dark Sidebar */}
          <Sidebar
            isMobileOpen={isMobileMenuOpen}
            onCloseMobile={() => setIsMobileMenuOpen(false)}
          />

          {/* Right Main Stage Container */}
          <div className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
            {/* Header Navbar */}
            <Navbar
              onOpenCreateModal={() => setIsModalOpen(true)}
              onRefresh={handleRefresh}
              onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            />

            {/* Scrollable Content View */}
            <main className="flex-1 overflow-y-auto p-3 sm:p-6 lg:p-8 bg-slate-50">
              <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
                <Routes>
                  <Route path="/" element={<Dashboard key={refreshKey} />} />
                  <Route path="/tickets/new" element={<CreateTicketPage />} />
                  <Route path="/tickets/:ticket_id" element={<TicketDetails />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </div>
            </main>
          </div>

          {/* Global Ticket Creation Modal */}
          <CreateTicketModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onSuccess={handleRefresh}
          />
        </div>
      </BrowserRouter>
    </ToastProvider>
  );
}
