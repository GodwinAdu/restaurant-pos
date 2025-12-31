// Role hierarchy and permissions system
export const ROLES = {
  OWNER: 'owner',
  ADMIN: 'admin', 
  MANAGER: 'manager',
  WAITER: 'waiter',
  CHEF: 'chef',
  CASHIER: 'cashier',
  HOST: 'host'
} as const;

export type Role = typeof ROLES[keyof typeof ROLES];

// Role hierarchy (higher number = more permissions)
export const ROLE_HIERARCHY: Record<Role, number> = {
  [ROLES.OWNER]: 7,
  [ROLES.ADMIN]: 6,
  [ROLES.MANAGER]: 5,
  [ROLES.WAITER]: 4,
  [ROLES.CHEF]: 3,
  [ROLES.CASHIER]: 2,
  [ROLES.HOST]: 1
};

// Permissions enum
export const PERMISSIONS = {
  // Store management
  MANAGE_STORE: 'manage_store',
  VIEW_BILLING: 'view_billing',
  MANAGE_BILLING: 'manage_billing',
  
  // Branch management
  MANAGE_BRANCHES: 'manage_branches',
  VIEW_BRANCHES: 'view_branches',
  
  // Staff management
  MANAGE_STAFF: 'manage_staff',
  VIEW_STAFF: 'view_staff',
  
  // Menu management
  MANAGE_MENU: 'manage_menu',
  VIEW_MENU: 'view_menu',
  
  // Order management
  MANAGE_ORDERS: 'manage_orders',
  VIEW_ORDERS: 'view_orders',
  CREATE_ORDERS: 'create_orders',
  
  // Kitchen operations
  MANAGE_KITCHEN: 'manage_kitchen',
  VIEW_KITCHEN: 'view_kitchen',
  
  // Table management
  MANAGE_TABLES: 'manage_tables',
  VIEW_TABLES: 'view_tables',
  
  // POS operations
  USE_POS: 'use_pos',
  PROCESS_PAYMENTS: 'process_payments',
  
  // Reports and analytics
  VIEW_REPORTS: 'view_reports',
  VIEW_ANALYTICS: 'view_analytics',
  
  // Settings
  MANAGE_SETTINGS: 'manage_settings',
  VIEW_SETTINGS: 'view_settings'
} as const;

export type Permission = typeof PERMISSIONS[keyof typeof PERMISSIONS];

// Role-based permissions mapping
export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  [ROLES.OWNER]: [
    PERMISSIONS.MANAGE_STORE,
    PERMISSIONS.VIEW_BILLING,
    PERMISSIONS.MANAGE_BILLING,
    PERMISSIONS.MANAGE_BRANCHES,
    PERMISSIONS.VIEW_BRANCHES,
    PERMISSIONS.MANAGE_STAFF,
    PERMISSIONS.VIEW_STAFF,
    PERMISSIONS.MANAGE_MENU,
    PERMISSIONS.VIEW_MENU,
    PERMISSIONS.MANAGE_ORDERS,
    PERMISSIONS.VIEW_ORDERS,
    PERMISSIONS.CREATE_ORDERS,
    PERMISSIONS.MANAGE_KITCHEN,
    PERMISSIONS.VIEW_KITCHEN,
    PERMISSIONS.MANAGE_TABLES,
    PERMISSIONS.VIEW_TABLES,
    PERMISSIONS.USE_POS,
    PERMISSIONS.PROCESS_PAYMENTS,
    PERMISSIONS.VIEW_REPORTS,
    PERMISSIONS.VIEW_ANALYTICS,
    PERMISSIONS.MANAGE_SETTINGS,
    PERMISSIONS.VIEW_SETTINGS
  ],
  [ROLES.ADMIN]: [
    PERMISSIONS.VIEW_BILLING,
    PERMISSIONS.MANAGE_BRANCHES,
    PERMISSIONS.VIEW_BRANCHES,
    PERMISSIONS.MANAGE_STAFF,
    PERMISSIONS.VIEW_STAFF,
    PERMISSIONS.MANAGE_MENU,
    PERMISSIONS.VIEW_MENU,
    PERMISSIONS.MANAGE_ORDERS,
    PERMISSIONS.VIEW_ORDERS,
    PERMISSIONS.CREATE_ORDERS,
    PERMISSIONS.MANAGE_KITCHEN,
    PERMISSIONS.VIEW_KITCHEN,
    PERMISSIONS.MANAGE_TABLES,
    PERMISSIONS.VIEW_TABLES,
    PERMISSIONS.USE_POS,
    PERMISSIONS.PROCESS_PAYMENTS,
    PERMISSIONS.VIEW_REPORTS,
    PERMISSIONS.VIEW_ANALYTICS,
    PERMISSIONS.MANAGE_SETTINGS,
    PERMISSIONS.VIEW_SETTINGS
  ],
  [ROLES.MANAGER]: [
    PERMISSIONS.VIEW_BRANCHES,
    PERMISSIONS.VIEW_STAFF,
    PERMISSIONS.MANAGE_MENU,
    PERMISSIONS.VIEW_MENU,
    PERMISSIONS.MANAGE_ORDERS,
    PERMISSIONS.VIEW_ORDERS,
    PERMISSIONS.CREATE_ORDERS,
    PERMISSIONS.MANAGE_KITCHEN,
    PERMISSIONS.VIEW_KITCHEN,
    PERMISSIONS.MANAGE_TABLES,
    PERMISSIONS.VIEW_TABLES,
    PERMISSIONS.USE_POS,
    PERMISSIONS.PROCESS_PAYMENTS,
    PERMISSIONS.VIEW_REPORTS,
    PERMISSIONS.VIEW_ANALYTICS,
    PERMISSIONS.VIEW_SETTINGS
  ],
  [ROLES.WAITER]: [
    PERMISSIONS.VIEW_MENU,
    PERMISSIONS.VIEW_ORDERS,
    PERMISSIONS.CREATE_ORDERS,
    PERMISSIONS.VIEW_KITCHEN,
    PERMISSIONS.MANAGE_TABLES,
    PERMISSIONS.VIEW_TABLES,
    PERMISSIONS.USE_POS,
    PERMISSIONS.PROCESS_PAYMENTS
  ],
  [ROLES.CHEF]: [
    PERMISSIONS.VIEW_MENU,
    PERMISSIONS.VIEW_ORDERS,
    PERMISSIONS.MANAGE_KITCHEN,
    PERMISSIONS.VIEW_KITCHEN
  ],
  [ROLES.CASHIER]: [
    PERMISSIONS.VIEW_MENU,
    PERMISSIONS.VIEW_ORDERS,
    PERMISSIONS.CREATE_ORDERS,
    PERMISSIONS.USE_POS,
    PERMISSIONS.PROCESS_PAYMENTS
  ],
  [ROLES.HOST]: [
    PERMISSIONS.VIEW_TABLES,
    PERMISSIONS.MANAGE_TABLES
  ]
};

// Utility functions
export function hasPermission(userRole: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[userRole]?.includes(permission) || false;
}

export function hasAnyPermission(userRole: Role, permissions: Permission[]): boolean {
  return permissions.some(permission => hasPermission(userRole, permission));
}

export function hasAllPermissions(userRole: Role, permissions: Permission[]): boolean {
  return permissions.every(permission => hasPermission(userRole, permission));
}

export function canAccessRole(userRole: Role, targetRole: Role): boolean {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[targetRole];
}

export function getRolePermissions(role: Role): Permission[] {
  return ROLE_PERMISSIONS[role] || [];
}

export function isHigherRole(userRole: Role, compareRole: Role): boolean {
  return ROLE_HIERARCHY[userRole] > ROLE_HIERARCHY[compareRole];
}