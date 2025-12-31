"use client"

import { ReactNode } from 'react';
import { usePermissions } from '@/lib/hooks/usePermissions';
import { Permission, Role } from '@/lib/permissions';

interface PermissionGateProps {
  children: ReactNode;
  user: any;
  requiredPermissions?: Permission[];
  requiredRole?: Role;
  requireAny?: boolean;
  fallback?: ReactNode;
}

export default function PermissionGate({
  children,
  user,
  requiredPermissions = [],
  requiredRole,
  requireAny = false,
  fallback = null
}: PermissionGateProps) {
  const { hasAnyPermission, hasAllPermissions, canAccessRole } = usePermissions(user);

  // Check role-based access
  if (requiredRole && !canAccessRole(requiredRole)) {
    return <>{fallback}</>;
  }

  // Check permission-based access
  if (requiredPermissions.length > 0) {
    const hasAccess = requireAny 
      ? hasAnyPermission(requiredPermissions)
      : hasAllPermissions(requiredPermissions);
    
    if (!hasAccess) {
      return <>{fallback}</>;
    }
  }

  return <>{children}</>;
}