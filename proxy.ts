import { NextResponse, NextRequest } from 'next/server';
import { jwtVerify, JWTPayload } from 'jose';
import { hasPermission, PERMISSIONS, type Role } from './lib/permissions';

const SECRET_KEY = new TextEncoder().encode(process.env.TOKEN_SECRET_KEY);

if (!SECRET_KEY) {
    throw new Error("Missing environment variable: TOKEN_SECRET_KEY");
}

const publicRoutes = ['/sign-in', '/sign-up', '/', '/api/auth'];
const authRoutes = ['/sign-in', '/sign-up'];
const protectedRoutes = ['/dashboard', '/pos', '/kitchen', '/admin'];

async function verifyToken(token: string): Promise<JWTPayload | null> {
    try {
        const { payload } = await jwtVerify(token, SECRET_KEY);
        return payload;
    } catch (error) {
        console.error('JWT Verification Error:', error);
        return null;
    }
}

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const pathSegments = pathname.split('/');
    
    const token = request.cookies.get('token')?.value;
    const currentBranchId = pathSegments[3];
    const cookieBranchId = request.cookies.get('branchId')?.value;

    // Update branch cookie if needed
    if (currentBranchId && currentBranchId !== cookieBranchId) {
        const response = NextResponse.next();
        response.cookies.set('branchId', currentBranchId, {
            path: '/',
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
        });
        return response;
    }

    // Handle auth routes - redirect if already logged in
    if (authRoutes.some(route => pathname.startsWith(route))) {
        if (token) {
            const payload = await verifyToken(token);
            if (payload && payload.exp && payload.exp > Math.floor(Date.now() / 1000)) {
                // User is logged in, redirect to dashboard
                const storeId = payload.storeId;
                return NextResponse.redirect(new URL(`/dashboard/${storeId}`, request.url));
            }
        }
        // No valid token, allow access to auth pages
        return NextResponse.next();
    }

    // Allow other public routes
    if (publicRoutes.some(route => pathname.startsWith(route))) {
        return NextResponse.next();
    }

    // Check for token on protected routes
    if (!token) {
        console.warn('No token found, redirecting to /sign-in');
        return NextResponse.redirect(new URL('/sign-in', request.url));
    }

    const payload = await verifyToken(token);

    if (!payload || payload?.exp && payload.exp < Math.floor(Date.now() / 1000)) {
        console.warn('Invalid or expired token, redirecting to /sign-in');
        return NextResponse.redirect(new URL('/sign-in', request.url));
    }

    // Check store access for dashboard/pos/kitchen routes
    if (pathname.startsWith('/dashboard/') || pathname.startsWith('/pos/') || pathname.startsWith('/kitchen/')) {
        const storeId = pathSegments[2];
        const isBillingRoute = pathname.includes('/billing');
        
        if (storeId && !isBillingRoute) {
            try {
                const response = await fetch(`${request.nextUrl.origin}/api/store/check-access`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ storeId })
                });
                
                if (response.ok) {
                    const { blocked, reason } = await response.json();
                    
                    if (blocked) {
                        const billingUrl = new URL(`/dashboard/${storeId}/billing`, request.url);
                        billingUrl.searchParams.set('blocked', 'true');
                        billingUrl.searchParams.set('reason', reason);
                        return NextResponse.redirect(billingUrl);
                    }
                }
            } catch (error) {
                console.error('Store access check failed:', error);
            }
        }
    }

    // Role-based access control
    const userRole = payload.role as Role;
    
    // Route permissions mapping
    const routePermissions: Record<string, string> = {
        '/billing': PERMISSIONS.VIEW_BILLING,
        '/menu': PERMISSIONS.VIEW_MENU,
        '/tables': PERMISSIONS.VIEW_TABLES,
        '/staff': PERMISSIONS.VIEW_STAFF,
        '/reports': PERMISSIONS.VIEW_REPORTS,
        '/settings': PERMISSIONS.VIEW_SETTINGS
    };
    
    // Check specific route permissions
    for (const [route, permission] of Object.entries(routePermissions)) {
        if (pathname.includes(route) && !hasPermission(userRole, permission as any)) {
            return NextResponse.redirect(new URL('/dashboard', request.url));
        }
    }
    
    // POS access control
    if (pathname.startsWith('/pos') && !hasPermission(userRole, PERMISSIONS.USE_POS)) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
    }
    
    // Kitchen access control
    if (pathname.startsWith('/kitchen') && !hasPermission(userRole, PERMISSIONS.VIEW_KITCHEN)) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
        '/(api|trpc)(.*)',
        '/:storeId/dashboard/:branchId/:path*',
    ],
};