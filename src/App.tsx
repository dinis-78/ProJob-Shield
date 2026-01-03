import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/components/theme-provider";
import ErrorBoundary from "@/components/ErrorBoundary";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import ClientPortal from "@/components/client-portal/ClientPortal";
import ClientQuoteView from "./pages/ClientQuoteView";
import AcceptInvitation from "./pages/AcceptInvitation";
import OfflineIndicator from "@/components/pwa/OfflineIndicator";
import InstallPrompt from "@/components/pwa/InstallPrompt";
import TermsOfService from "./pages/TermsOfService";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import Disclaimer from "./pages/Disclaimer";
import HelpCenter from "./pages/HelpCenter";
import VerifyEmail from "./pages/VerifyEmail";
import ResetPassword from "./pages/ResetPassword";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000, // 5 minutes
      refetchOnWindowFocus: false,
    },
  },
});

// Client Portal wrapper component
const ClientPortalPage = () => {
  const pathParts = window.location.pathname.split('/');
  const accessToken = pathParts[pathParts.length - 1];
  return <ClientPortal accessToken={accessToken} />;
};

const App = () => (
  <ErrorBoundary>
    <ThemeProvider defaultTheme="light">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              {/* Main Routes */}
              <Route path="/" element={<Index />} />
              <Route path="/dashboard" element={<Index />} />
              
              {/* Legal Pages */}
              <Route path="/terms" element={<TermsOfService />} />
              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/disclaimer" element={<Disclaimer />} />
              
              {/* Help & Support */}
              <Route path="/help" element={<HelpCenter />} />
              
              {/* Authentication */}
              <Route path="/verify-email" element={<VerifyEmail />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              
              {/* Client Portal */}
              <Route path="/client-portal/:token" element={<ClientPortalPage />} />
              
              {/* Client Quote View */}
              <Route path="/quote/:token" element={<ClientQuoteView />} />
              
              {/* Team Invitations */}
              <Route path="/accept-invitation" element={<AcceptInvitation />} />
              
              {/* Auth Callback (for OAuth providers) */}
              <Route path="/auth/callback" element={<Index />} />
              
              {/* 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
          {/* PWA Components */}
          <OfflineIndicator />
          <InstallPrompt />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  </ErrorBoundary>
);

export default App;

