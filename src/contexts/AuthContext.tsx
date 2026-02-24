import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { User, AuthState } from '../types/auth';

interface AuthContextType extends AuthState {
  login: (phone: string, otp: string, role: string) => Promise<void>;
  logout: () => void;
  switchRole: (role: string) => void;
  updateKYCStatus: (status: 'pending' | 'verified' | 'rejected') => void;
  sendOTP: (phone: string) => Promise<void>;
  setLanguage: (language: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

type AuthAction =
  | { type: 'LOGIN_START' }
  | { type: 'LOGIN_SUCCESS'; payload: User }
  | { type: 'LOGIN_ERROR'; payload: string }
  | { type: 'LOGOUT' }
  | { type: 'SWITCH_ROLE'; payload: string }
  | { type: 'UPDATE_KYC'; payload: string }
  | { type: 'SET_LANGUAGE'; payload: string };

const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case 'LOGIN_START':
      return { ...state, isLoading: true, error: null };
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
        error: null
      };
    case 'LOGIN_ERROR':
      return {
        ...state,
        isLoading: false,
        error: action.payload,
        isAuthenticated: false
      };
    case 'LOGOUT':
      return {
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null
      };
    case 'SWITCH_ROLE': {
      if (!state.user) return state;
      const newActiveRole = state.user.roles.find(role => role.type === action.payload);
      if (!newActiveRole) return state;
      return {
        ...state,
        user: {
          ...state.user,
          activeRole: newActiveRole
        }
      };
    }
    case 'UPDATE_KYC':
      if (!state.user) return state;
      return {
        ...state,
        user: {
          ...state.user,
          kycStatus: action.payload as 'pending' | 'verified' | 'rejected'
        }
      };
    case 'SET_LANGUAGE':
      if (!state.user) return state;
      return {
        ...state,
        user: {
          ...state.user,
          language: action.payload as 'english' | 'hindi' | 'bengali' | 'tamil'
        }
      };
    default:
      return state;
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, {
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error: null
  });

  useEffect(() => {
    // Check for stored auth token on app load
    const storedUser = localStorage.getItem('marketchain_user');
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        dispatch({ type: 'LOGIN_SUCCESS', payload: user });
      } catch {
        localStorage.removeItem('marketchain_user');
      }
    }
  }, []);

  const sendOTP = async (phone: string): Promise<void> => {
    // Simulate OTP sending
    console.log(`Sending OTP to ${phone}`);
    // In real implementation, call SMS/WhatsApp API
    await new Promise(resolve => setTimeout(resolve, 1000));
  };

  const login = async (phone: string, otp: string, role: string): Promise<void> => {
    dispatch({ type: 'LOGIN_START' });
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Validate OTP (simple validation for demo)
      if (otp !== '123456') {
        throw new Error('Invalid OTP. Use 123456 for demo.');
      }
      
      // Mock user data
      const mockUser: User = {
        id: `user_${Date.now()}`,
        name: role === 'retailer' ? 'राम कुमार' : role === 'vehicle_owner' ? 'Suresh Singh' : 'Priya Enterprises',
        phone,
        roles: [{
          type: role as 'retailer' | 'wholesaler' | 'vehicle_owner' | 'admin',
          verified: true,
          data: role === 'retailer' ? {
            shopName: 'Kumar General Store',
            landmark: 'Near Bus Stand'
          } : role === 'vehicle_owner' ? {
            licenseNumber: 'JH0120230001234',
            vehicleType: 'mini_truck',
            vehicleNumber: 'JH01AB1234',
            capacity: 1000,
            rcNumber: 'RC123456',
            insuranceNumber: 'INS789012'
          } : {
            businessName: 'Priya Enterprises',
            gstin: 'GST123456789',
            businessAddress: 'Main Market, Ranchi'
          }
        }],
        activeRole: {
          type: role as 'retailer' | 'wholesaler' | 'vehicle_owner' | 'admin',
          verified: true
        },
        kycStatus: Math.random() > 0.3 ? 'verified' : 'pending',
        region: 'Ranchi, Jharkhand',
        language: 'english',
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
        loginHistory: []
      };

      localStorage.setItem('marketchain_user', JSON.stringify(mockUser));
      dispatch({ type: 'LOGIN_SUCCESS', payload: mockUser });
    } catch (error) {
      dispatch({ type: 'LOGIN_ERROR', payload: error instanceof Error ? error.message : 'Login failed. Please try again.' });
    }
  };

  const logout = () => {
    localStorage.removeItem('marketchain_user');
    dispatch({ type: 'LOGOUT' });
  };

  const switchRole = (role: string) => {
    dispatch({ type: 'SWITCH_ROLE', payload: role });
    if (state.user) {
      const updatedUser = {
        ...state.user,
        activeRole: state.user.roles.find(r => r.type === role) || state.user.activeRole
      };
      localStorage.setItem('marketchain_user', JSON.stringify(updatedUser));
    }
  };

  const updateKYCStatus = (status: 'pending' | 'verified' | 'rejected') => {
    dispatch({ type: 'UPDATE_KYC', payload: status });
  };

  const setLanguage = (language: string) => {
    dispatch({ type: 'SET_LANGUAGE', payload: language });
  };

  return (
    <AuthContext.Provider value={{
      ...state,
      login,
      logout,
      switchRole,
      updateKYCStatus,
      sendOTP,
      setLanguage
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};