import React, { useState, useEffect } from 'react';
import { User } from '@/types';
import { supabase, isDemoMode, signOut as supabaseSignOut } from '@/lib/supabase';

// Landing Page Components
import Navbar from '@/components/landing/Navbar';
import HeroSection from '@/components/landing/HeroSection';
import FeaturesSection from '@/components/landing/FeaturesSection';
import HowItWorksSection from '@/components/landing/HowItWorksSection';
import UseCasesSection from '@/components/landing/UseCasesSection';
import TestimonialsSection from '@/components/landing/TestimonialsSection';
import PricingSection from '@/components/landing/PricingSection';
import WhyChooseUsSection from '@/components/landing/WhyChooseUsSection';
import SubcontractorSection from '@/components/landing/SubcontractorSection';
import CompetitorComparisonSection from '@/components/landing/CompetitorComparisonSection';
import ROICalculatorSection from '@/components/landing/ROICalculatorSection';
import IntegrationsSection from '@/components/landing/IntegrationsSection';
import Footer from '@/components/landing/Footer';

// Dashboard Components
import Dashboard from '@/components/dashboard/Dashboard';

// Modals
import AuthModal from '@/components/modals/AuthModal';

// Demo Mode Banner
import DemoModeBanner from '@/components/DemoModeBanner';

// Language Detection Prompt
import LanguageDetectionPrompt from '@/components/LanguageDetectionPrompt';
import { useTranslation } from '@/i18n/I18nContext';


const AppLayout: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('signup');
  const [loading, setLoading] = useState(true);

  // Language detection from I18n context
  const {
    language,
    detectedLanguage,
    showLanguagePrompt,
    acceptDetectedLanguage,
    dismissLanguagePrompt,
    rememberLanguageChoice
  } = useTranslation();



  // Initialize auth state from Supabase

  useEffect(() => {
    initializeAuth();

    // Listen for auth state changes
    let subscription: { unsubscribe: () => void } | null = null;
    
    try {
      const { data } = supabase.auth.onAuthStateChange(async (event, session) => {
        console.log('Auth state changed:', event, session?.user?.email);
        
        if (event === 'SIGNED_IN' && session?.user) {
          await loadUserProfile(session.user.id, session.user);
        } else if (event === 'SIGNED_OUT') {
          setCurrentUser(null);
          localStorage.removeItem('projobshield_user');
        } else if (event === 'TOKEN_REFRESHED' && session?.user) {
          // Session refreshed, user still logged in
          console.log('Token refreshed for user:', session.user.email);
        }
      });
      subscription = data?.subscription;
    } catch (err) {
      console.error('Error setting up auth listener:', err);
    }

    return () => {
      if (subscription) {
        try {
          subscription.unsubscribe();
        } catch (err) {
          console.error('Error unsubscribing from auth:', err);
        }
      }
    };
  }, []);


  const initializeAuth = async () => {
    try {
      // First check localStorage for demo mode
      const storedUser = localStorage.getItem('projobshield_user');
      if (storedUser && isDemoMode) {
        try {
          setCurrentUser(JSON.parse(storedUser));
          setLoading(false);
          return;
        } catch (e) {
          localStorage.removeItem('projobshield_user');
        }
      }

      // Check Supabase session
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error('Error getting session:', error);
        setLoading(false);
        return;
      }

      if (session?.user) {
        await loadUserProfile(session.user.id, session.user);
      } else if (storedUser) {
        // Fallback to localStorage if no session but user data exists
        try {
          setCurrentUser(JSON.parse(storedUser));
        } catch (e) {
          localStorage.removeItem('projobshield_user');
        }
      }
    } catch (err) {
      console.error('Auth initialization error:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadUserProfile = async (userId: string, authUser: any) => {
    try {
      // Try to fetch user profile from database
      const { data: profile, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching user profile:', error);
      }

      // Merge auth user data with profile data
      const userData: User = {
        id: userId,
        email: authUser.email || '',
        full_name: profile?.full_name || authUser.user_metadata?.full_name || authUser.user_metadata?.name || 'User',
        user_type: profile?.user_type || authUser.user_metadata?.user_type || 'contractor',
        company_name: profile?.company_name || authUser.user_metadata?.company_name || null,
        subscription_tier: profile?.subscription_tier || 'free',
        subscription_status: profile?.subscription_status || 'active',
        email_verified: profile?.email_verified || !!authUser.email_confirmed_at,
        created_at: profile?.created_at || authUser.created_at,
        updated_at: profile?.updated_at || new Date().toISOString(),
      };

      setCurrentUser(userData);
      localStorage.setItem('projobshield_user', JSON.stringify(userData));
    } catch (err) {
      console.error('Error loading user profile:', err);
      
      // Fallback to basic user data from auth
      const basicUser: User = {
        id: userId,
        email: authUser.email || '',
        full_name: authUser.user_metadata?.full_name || authUser.user_metadata?.name || 'User',
        user_type: authUser.user_metadata?.user_type || 'contractor',
        company_name: authUser.user_metadata?.company_name || null,
        subscription_tier: 'free',
        subscription_status: 'active',
        email_verified: !!authUser.email_confirmed_at,
        created_at: authUser.created_at,
        updated_at: new Date().toISOString(),
      };

      setCurrentUser(basicUser);
      localStorage.setItem('projobshield_user', JSON.stringify(basicUser));
    }
  };

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    } else if (sectionId === 'hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleGetStarted = () => {
    setAuthMode('signup');
    setShowAuthModal(true);
  };

  const handleLogin = () => {
    setAuthMode('login');
    setShowAuthModal(true);
  };

  const handleAuthSuccess = (user: any) => {
    // Convert auth response to User type
    const userData: User = {
      id: user.id,
      email: user.email || '',
      full_name: user.full_name || user.user_metadata?.full_name || user.user_metadata?.name || 'User',
      user_type: user.user_type || user.user_metadata?.user_type || 'contractor',
      company_name: user.company_name || user.user_metadata?.company_name || null,
      subscription_tier: user.subscription_tier || 'free',
      subscription_status: user.subscription_status || 'active',
      email_verified: user.email_verified || !!user.email_confirmed_at,
      created_at: user.created_at || new Date().toISOString(),
      updated_at: user.updated_at || new Date().toISOString(),
    };

    setCurrentUser(userData);
    localStorage.setItem('projobshield_user', JSON.stringify(userData));
    setShowAuthModal(false);
  };

  const handleLogout = async () => {
    try {
      // Sign out from Supabase
      const { error } = await supabaseSignOut();
      
      if (error) {
        console.error('Logout error:', error);
      }
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      // Always clear local state
      setCurrentUser(null);
      localStorage.removeItem('projobshield_user');
    }
  };

  const handleSelectPlan = (planId: string) => {
    if (planId === 'free') {
      handleGetStarted();
    }
  };

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white text-lg">Loading ProJob Shield...</p>
        </div>
      </div>
    );
  }

  // If user is logged in, show dashboard
  if (currentUser) {
    return (
      <>
        <DemoModeBanner />
        <Dashboard
          user={currentUser}
          onLogout={handleLogout}
        />
      </>
    );
  }

  // Otherwise show landing page
  return (
    <div className="min-h-screen bg-white">
      <DemoModeBanner />
      <Navbar
        onNavigate={scrollToSection}
        onGetStarted={handleGetStarted}
        onLogin={handleLogin}
      />

      <main>
        <HeroSection
          onGetStarted={handleGetStarted}
          onLearnMore={() => scrollToSection('how-it-works')}
        />

        <FeaturesSection />

        <HowItWorksSection />

        <WhyChooseUsSection />

        {/* NEW: Competitor Comparison Section */}
        <CompetitorComparisonSection />

        <SubcontractorSection />

        <UseCasesSection onGetStarted={handleGetStarted} />

        {/* NEW: ROI Calculator Section */}
        <ROICalculatorSection />

        <TestimonialsSection />

        {/* NEW: Integrations Section */}
        <IntegrationsSection />

        <PricingSection onSelectPlan={handleSelectPlan} />

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-r from-blue-600 to-cyan-600">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
              Ready to Protect Your Work?
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              Join thousands of contractors, homeowners, and project owners who trust ProJob Shield
              to document and protect their projects.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={handleGetStarted}
                className="px-8 py-4 bg-white text-blue-600 font-bold rounded-xl hover:bg-blue-50 transition-colors shadow-lg"
              >
                Start Your Free Trial
              </button>
              <button
                onClick={() => scrollToSection('pricing')}
                className="px-8 py-4 bg-white/20 text-white font-semibold rounded-xl hover:bg-white/30 transition-colors"
              >
                View Pricing
              </button>
            </div>
          </div>
        </section>
      </main>

      <Footer onNavigate={scrollToSection} />

      {/* Auth Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={handleAuthSuccess}
        initialMode={authMode}
      />

      {/* Language Detection Prompt */}
      {showLanguagePrompt && detectedLanguage && (
        <LanguageDetectionPrompt
          detectedLanguage={detectedLanguage}
          currentLanguage={language}
          onAccept={acceptDetectedLanguage}
          onDismiss={dismissLanguagePrompt}
          onRememberChoice={rememberLanguageChoice}
        />
      )}
    </div>
  );
};

export default AppLayout;
