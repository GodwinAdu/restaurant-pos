"use client"

import { useEffect, useState } from 'react';
import { hasPermission, hasAnyPermission, hasAllPermissions, canAccessRole, isHigherRole, type Role, type Permission } from '../permissions';

interface User {
  role: Role;
  [key: string]: any;
}

export function usePermissions(user: User | null) {
  const [userRole, setUserRole] = useState<Role | null>(null);

  useEffect(() => {
    if (user?.role) {
      setUserRole(user.role as Role);
    }
  }, [user]);

  return {
    userRole,
    hasPermission: (permission: Permission) => 
      userRole ? hasPermission(userRole, permission) : false,
    hasAnyPermission: (permissions: Permission[]) => 
      userRole ? hasAnyPermission(userRole, permissions) : false,
    hasAllPermissions: (permissions: Permission[]) => 
      userRole ? hasAllPermissions(userRole, permissions) : false,
    canAccessRole: (targetRole: Role) => 
      userRole ? canAccessRole(userRole, targetRole) : false,
    isHigherRole: (compareRole: Role) => 
      userRole ? isHigherRole(userRole, compareRole) : false,
    isOwner: userRole === 'owner',
    isAdmin: userRole === 'admin',
    isManager: userRole === 'manager',
    isWaiter: userRole === 'waiter',
    isChef: userRole === 'chef',
    isCashier: userRole === 'cashier',
    isHost: userRole === 'host'
  };
}