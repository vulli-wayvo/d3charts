import type { UserRole } from '@/types';
import { createContext, useContext, type ReactNode } from 'react';

type DemoUserContextType = {
  userRole: UserRole;
  userPermissions: {
    canModifyUserAccounts: boolean;
    canCreateWorkRequests: boolean;
    canManageWorkRequests: boolean;
    canViewAllWorkRequests: boolean;
    canModifySystemLogic: boolean;
    isWorkCoordinator: boolean;
    isSeniorWorkCoordinator: boolean;
    userAdministrator: boolean;
  };
};

const DemoUserContext = createContext<DemoUserContextType | undefined>(undefined);

interface DemoUserContextProps {
  children: ReactNode;
  role?: UserRole;
}

export function DemoUserContextProvider({ children, role }: DemoUserContextProps) {
  // If no demo parameters are provided, render children normally
  if (!role) {
    return <>{children}</>;
  }

  // Create demo user context
  const demoContext: DemoUserContextType = {
    userRole: role,
    userPermissions: {
      isWorkCoordinator: role === 'WORK_COORDINATOR' || role === 'SENIOR_WORK_COORDINATOR',
      isSeniorWorkCoordinator: role === 'SENIOR_WORK_COORDINATOR',
      canModifyUserAccounts: role === 'SENIOR_WORK_COORDINATOR',
      canCreateWorkRequests: true,
      canManageWorkRequests: true,
      canViewAllWorkRequests: true,
      canModifySystemLogic: role === 'SENIOR_WORK_COORDINATOR',
      userAdministrator: role === 'SENIOR_WORK_COORDINATOR',
    },
  };

  return <DemoUserContext.Provider value={demoContext}>{children}</DemoUserContext.Provider>;
}

export function useDemoUserContext() {
  const context = useContext(DemoUserContext);
  if (context === undefined) {
    throw new Error('useDemoUserContext must be used within a DemoUserContextProvider');
  }
  return context;
}
