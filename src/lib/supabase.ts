import { createClient, SupabaseClient, User, Session } from '@supabase/supabase-js';

// SECURITY: Supabase credentials are loaded from environment variables
// Never commit actual credentials to version control
// Create a .env file with your actual values (see .env.example)

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Check if we have valid credentials - more lenient check
const hasValidCredentials = !!(
  supabaseUrl && 
  supabaseKey && 
  supabaseUrl.startsWith('https://') && 
  supabaseUrl.includes('.supabase.co') &&
  supabaseKey.length > 20
);

// Demo mode flag - export so components can check
// ALWAYS enable demo mode if no valid credentials
export const isDemoMode = !hasValidCredentials || import.meta.env.VITE_ENABLE_DEMO_MODE === 'true';

// Connection status tracking
export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error' | 'demo';
let connectionStatus: ConnectionStatus = isDemoMode ? 'demo' : 'connecting';
const connectionListeners: Set<(status: ConnectionStatus) => void> = new Set();

export const getConnectionStatus = () => connectionStatus;

export const onConnectionStatusChange = (callback: (status: ConnectionStatus) => void) => {
  connectionListeners.add(callback);
  // Immediately call with current status
  callback(connectionStatus);
  return () => connectionListeners.delete(callback);
};

const setConnectionStatus = (status: ConnectionStatus) => {
  connectionStatus = status;
  connectionListeners.forEach(cb => cb(status));
};

// Create a mock response helper for demo mode
const createMockResponse = (data: any = null, error: any = null) => ({
  data,
  error,
  count: null,
  status: 200,
  statusText: 'OK',
});

// Create a chainable mock query builder for demo mode
const createMockQueryBuilder = () => {
  const builder: any = {
    select: () => builder,
    insert: () => builder,
    update: () => builder,
    delete: () => builder,
    upsert: () => builder,
    eq: () => builder,
    neq: () => builder,
    gt: () => builder,
    gte: () => builder,
    lt: () => builder,
    lte: () => builder,
    like: () => builder,
    ilike: () => builder,
    is: () => builder,
    in: () => builder,
    contains: () => builder,
    containedBy: () => builder,
    range: () => builder,
    textSearch: () => builder,
    match: () => builder,
    not: () => builder,
    or: () => builder,
    filter: () => builder,
    order: () => builder,
    limit: () => builder,
    offset: () => builder,
    single: () => Promise.resolve(createMockResponse(null)),
    maybeSingle: () => Promise.resolve(createMockResponse(null)),
    csv: () => builder,
    then: (resolve: any) => resolve(createMockResponse([])),
  };
  return builder;
};

// Create mock storage for demo mode
const createMockStorage = () => ({
  from: () => ({
    upload: () => Promise.resolve(createMockResponse({ path: 'demo/mock-file.jpg' })),
    download: () => Promise.resolve(createMockResponse(new Blob())),
    remove: () => Promise.resolve(createMockResponse([])),
    list: () => Promise.resolve(createMockResponse([])),
    getPublicUrl: () => ({ data: { publicUrl: '/placeholder.svg' } }),
    createSignedUrl: () => Promise.resolve(createMockResponse({ signedUrl: '/placeholder.svg' })),
    createSignedUrls: () => Promise.resolve(createMockResponse([])),
  }),
  listBuckets: () => Promise.resolve(createMockResponse([])),
  getBucket: () => Promise.resolve(createMockResponse(null)),
  createBucket: () => Promise.resolve(createMockResponse(null)),
  updateBucket: () => Promise.resolve(createMockResponse(null)),
  deleteBucket: () => Promise.resolve(createMockResponse(null)),
  emptyBucket: () => Promise.resolve(createMockResponse(null)),
});

// Create mock auth for demo mode
const createMockAuth = () => {
  let mockUser: User | null = null;
  let mockSession: Session | null = null;
  const listeners: Set<(event: string, session: Session | null) => void> = new Set();

  return {
    getSession: () => Promise.resolve({ data: { session: mockSession }, error: null }),
    getUser: () => Promise.resolve({ data: { user: mockUser }, error: null }),
    signInWithPassword: ({ email, password }: { email: string; password: string }) => {
      // Demo mode: accept any credentials
      const timestamp = Date.now();
      mockUser = { 
        id: 'demo-user-' + timestamp, 
        email: email || 'demo@example.com',
        email_confirmed_at: new Date().toISOString(),
        user_metadata: { 
          full_name: 'Demo User',
          name: 'Demo User',
          user_type: 'contractor',
        },
        app_metadata: {},
        aud: 'authenticated',
        created_at: new Date().toISOString(),
      } as User;
      mockSession = { 
        user: mockUser, 
        access_token: 'demo-token-' + timestamp,
        refresh_token: 'demo-refresh-' + timestamp,
        expires_in: 3600,
        expires_at: Date.now() + 3600000,
        token_type: 'bearer',
      } as Session;
      
      // Notify listeners
      setTimeout(() => {
        listeners.forEach(cb => {
          try {
            cb('SIGNED_IN', mockSession);
          } catch (e) {
            console.error('Auth listener error:', e);
          }
        });
      }, 0);
      
      return Promise.resolve({ data: { user: mockUser, session: mockSession }, error: null });
    },
    signUp: ({ email, password, options }: { email: string; password: string; options?: any }) => {
      const timestamp = Date.now();
      const userData = options?.data || {};
      
      mockUser = { 
        id: 'demo-user-' + timestamp, 
        email: email || 'demo@example.com',
        email_confirmed_at: new Date().toISOString(), // Auto-confirm in demo mode
        user_metadata: {
          full_name: userData.full_name || 'Demo User',
          name: userData.full_name || 'Demo User',
          user_type: userData.user_type || 'contractor',
          company_name: userData.company_name || null,
        },
        app_metadata: {},
        aud: 'authenticated',
        created_at: new Date().toISOString(),
      } as User;
      mockSession = { 
        user: mockUser, 
        access_token: 'demo-token-' + timestamp,
        refresh_token: 'demo-refresh-' + timestamp,
        expires_in: 3600,
        expires_at: Date.now() + 3600000,
        token_type: 'bearer',
      } as Session;
      
      // Notify listeners
      setTimeout(() => {
        listeners.forEach(cb => {
          try {
            cb('SIGNED_IN', mockSession);
          } catch (e) {
            console.error('Auth listener error:', e);
          }
        });
      }, 0);
      
      return Promise.resolve({ data: { user: mockUser, session: mockSession }, error: null });
    },
    signOut: () => {
      mockUser = null;
      mockSession = null;
      
      // Notify listeners
      setTimeout(() => {
        listeners.forEach(cb => {
          try {
            cb('SIGNED_OUT', null);
          } catch (e) {
            console.error('Auth listener error:', e);
          }
        });
      }, 0);
      
      return Promise.resolve({ error: null });
    },
    resetPasswordForEmail: () => Promise.resolve({ data: {}, error: null }),
    updateUser: (updates: any) => {
      if (mockUser) {
        mockUser = { ...mockUser, ...updates };
      }
      return Promise.resolve({ data: { user: mockUser }, error: null });
    },
    onAuthStateChange: (callback: (event: string, session: Session | null) => void) => {
      listeners.add(callback);
      // Immediately call with current state
      setTimeout(() => {
        try {
          callback('INITIAL_SESSION', mockSession);
        } catch (e) {
          console.error('Auth state change callback error:', e);
        }
      }, 0);
      return { 
        data: { 
          subscription: { 
            unsubscribe: () => listeners.delete(callback) 
          } 
        } 
      };
    },
    exchangeCodeForSession: () => Promise.resolve({ data: { session: mockSession }, error: null }),
    refreshSession: () => Promise.resolve({ data: { session: mockSession }, error: null }),
    setSession: () => Promise.resolve({ data: { session: mockSession }, error: null }),
    verifyOtp: () => Promise.resolve({ data: { user: mockUser, session: mockSession }, error: null }),
    resend: () => Promise.resolve({ data: { messageId: 'demo-message-id' }, error: null }),
  };
};

// Create mock realtime for demo mode
const createMockRealtime = () => ({
  channel: () => ({
    on: function() { return this; },
    subscribe: () => ({ unsubscribe: () => {} }),
  }),
  removeChannel: () => Promise.resolve('ok'),
  removeAllChannels: () => Promise.resolve([]),
  getChannels: () => [],
});

// Create mock functions for demo mode
const createMockFunctions = () => ({
  invoke: (functionName: string, options?: any) => {
    console.log(`[Demo Mode] Edge function "${functionName}" called with:`, options?.body);
    return Promise.resolve({ data: { success: true, demo: true, message: 'Demo mode - function not executed' }, error: null });
  },
});

// Create the mock Supabase client for demo mode
const createMockSupabaseClient = (): SupabaseClient => {
  console.info(
    '%c🛡️ ProJob Shield - Demo Mode Active',
    'background: linear-gradient(90deg, #3b82f6, #06b6d4); color: white; padding: 8px 16px; border-radius: 8px; font-weight: bold; font-size: 14px;',
    '\n\n📋 To connect to a live database:',
    '\n1. Create a Supabase project at https://supabase.com',
    '\n2. Copy your project URL and anon key from Settings > API',
    '\n3. Update your .env file:',
    '\n   VITE_SUPABASE_URL=https://your-project.supabase.co',
    '\n   VITE_SUPABASE_ANON_KEY=your-anon-key',
    '\n4. Restart the development server',
    '\n\n✨ Demo mode allows you to explore all features with mock data.'
  );

  const mockAuth = createMockAuth();

  return {
    from: () => createMockQueryBuilder(),
    storage: createMockStorage(),
    auth: mockAuth,
    realtime: createMockRealtime(),
    functions: createMockFunctions(),
    rpc: () => Promise.resolve(createMockResponse(null)),
    channel: () => createMockRealtime().channel(),
    removeChannel: () => Promise.resolve('ok'),
    removeAllChannels: () => Promise.resolve([]),
    getChannels: () => [],
  } as unknown as SupabaseClient;
};

// Create the real Supabase client
const createRealSupabaseClient = (): SupabaseClient => {
  const client = createClient(supabaseUrl, supabaseKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
      flowType: 'pkce',
    },
    global: {
      headers: {
        'X-Client-Info': 'projob-shield/1.0.0',
      },
    },
    db: {
      schema: 'public',
    },
    realtime: {
      params: {
        eventsPerSecond: 10,
      },
    },
  });

  // Test connection on initialization
  testConnection(client);

  return client;
};

// Test database connection
const testConnection = async (client: SupabaseClient) => {
  try {
    setConnectionStatus('connecting');
    
    // Simple health check - try to get session
    const { error } = await client.auth.getSession();
    
    if (error) {
      console.error('Supabase connection error:', error);
      setConnectionStatus('error');
      return false;
    }
    
    // Try a simple database query to verify full connectivity
    const { error: dbError } = await client.from('users').select('id').limit(1);
    
    if (dbError && dbError.code !== 'PGRST116') { // PGRST116 = no rows returned, which is OK
      console.warn('Database query warning:', dbError.message);
      // Still mark as connected if auth works but DB has issues
      setConnectionStatus('connected');
      return true;
    }
    
    console.info(
      '%c✅ Supabase Connected',
      'background: #10b981; color: white; padding: 4px 8px; border-radius: 4px; font-weight: bold;',
      '\nProject:', supabaseUrl
    );
    
    setConnectionStatus('connected');
    return true;
  } catch (err) {
    console.error('Supabase connection failed:', err);
    setConnectionStatus('error');
    return false;
  }
};

// Export connection test function for manual testing
export const testSupabaseConnection = async (): Promise<{
  success: boolean;
  status: ConnectionStatus;
  details: {
    url: string;
    hasKey: boolean;
    authWorking: boolean;
    dbWorking: boolean;
    error?: string;
  };
}> => {
  if (isDemoMode) {
    return {
      success: true, // Demo mode is considered "successful" for testing
      status: 'demo',
      details: {
        url: supabaseUrl || 'Not configured',
        hasKey: !!supabaseKey,
        authWorking: true, // Mock auth always works
        dbWorking: true, // Mock db always works
        error: 'Running in demo mode - configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY for production',
      },
    };
  }

  try {
    // Test auth
    const { error: authError } = await supabase.auth.getSession();
    const authWorking = !authError;

    // Test database
    const { error: dbError } = await supabase.from('users').select('count').limit(1);
    const dbWorking = !dbError || dbError.code === 'PGRST116';

    const success = authWorking && dbWorking;
    
    return {
      success,
      status: success ? 'connected' : 'error',
      details: {
        url: supabaseUrl,
        hasKey: true,
        authWorking,
        dbWorking,
        error: authError?.message || dbError?.message,
      },
    };
  } catch (err: any) {
    return {
      success: false,
      status: 'error',
      details: {
        url: supabaseUrl,
        hasKey: !!supabaseKey,
        authWorking: false,
        dbWorking: false,
        error: err.message,
      },
    };
  }
};

// Create the appropriate client based on credentials
let supabase: SupabaseClient;

if (hasValidCredentials && !isDemoMode) {
  supabase = createRealSupabaseClient();
} else {
  supabase = createMockSupabaseClient();
  setConnectionStatus('demo');
}

// Export helper functions for common operations
export const getCurrentUser = async () => {
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    return { user, error };
  } catch (err: any) {
    console.error('Error getting current user:', err);
    return { user: null, error: err };
  }
};

export const getCurrentSession = async () => {
  try {
    const { data: { session }, error } = await supabase.auth.getSession();
    return { session, error };
  } catch (err: any) {
    console.error('Error getting current session:', err);
    return { session: null, error: err };
  }
};

export const signOut = async () => {
  try {
    const { error } = await supabase.auth.signOut();
    return { error };
  } catch (err: any) {
    console.error('Error signing out:', err);
    return { error: err };
  }
};

// Export the client
export { supabase };
