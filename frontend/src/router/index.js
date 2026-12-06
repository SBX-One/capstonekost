/**
 * @module router
 * Route table, auth/role guards, scroll handling, and page metadata.
 */
import { nextTick } from 'vue';
import AOS from 'aos';
import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';
import { setPageMeta } from '@/utils/seo';

const APP_NAME = import.meta.env.VITE_APP_NAME || 'Kost Management';

/** Map of user role to its dashboard route name. */
const ROLE_HOME_ROUTE = Object.freeze({
    admin: 'admin-dashboard',
    tenant: 'tenant-dashboard',
});

const routes = [
    {
        path: '/',
        component: () => import('@/components/layouts/PublicLayout.vue'),
        children: [
            {
                path: '',
                name: 'landing',
                component: () => import('@/views/HomeView.vue'),
                meta: {
                    title: 'Home',
                    description: 'Kosanmu offers comfortable, practical boarding house rooms with essential facilities. Discover a room that fits your needs and book online.',
                    showSearchInNavbar: false,
                },
            },
            {
                path: 'rooms',
                name: 'public-rooms',
                component: () => import('@/views/PublicBrowseView.vue'),
                meta: {
                    title: 'Browse Rooms',
                    description: 'Browse all available Kosanmu rooms. Filter by room type, floor and price to find a comfortable place to live.',
                    showSearchInNavbar: true,
                },
            },
            {
                path: 'rooms/:id(\\d+)',
                name: 'tenant-room-detail',
                component: () => import('@/views/PublicRoomDetailView.vue'),
                meta: {
                    title: 'Room Details',
                    description: 'View photos, facilities, rules and monthly price of this Kosanmu room, then book or ask the owner directly.',
                    showSearchInNavbar: false,
                },
                props: true,
            },
        ],
    },

    {
        path: '/auth',
        component: () => import('@/components/layouts/AuthLayout.vue'),
        meta: { guestOnly: true, robots: 'noindex, follow' },
        children: [
            {
                path: '/login',
                name: 'login',
                component: () => import('@/views/auth/LoginView.vue'),
                meta: { title: 'Sign In', description: 'Sign in to your Kosanmu account to manage bookings, payments and reported issues.' },
            },
            {
                path: '/register',
                name: 'register',
                component: () => import('@/views/auth/RegisterView.vue'),
                meta: { title: 'Create Account', description: 'Create a Kosanmu account to book a room, pay rent and report issues online.' },
            },
        ],
    },

    {
        path: '/admin',
        component: () => import('@/components/layouts/AdminLayout.vue'),
        meta: { requiresAuth: true, role: 'admin', robots: 'noindex, nofollow', description: 'Kosanmu admin area for managing rooms, bookings, payments and reported issues.' },
        children: [
            {
                path: '',
                redirect: { name: 'admin-dashboard' },
            },
            {
                path: 'dashboard',
                name: 'admin-dashboard',
                component: () => import('@/views/admin/DashboardView.vue'),
                meta: { title: 'Admin Dashboard' },
            },
            {
                path: 'rooms',
                name: 'admin-rooms',
                component: () => import('@/views/admin/RoomManagementView.vue'),
                meta: {
                    title: 'Room Management',
                    showSearchInHeader: true,
                },
            },
            {
                path: 'rooms/add',
                name: 'admin-room-add',
                component: () => import('@/views/admin/AddRoomView.vue'),
                meta: { title: 'Add New Room' },
            },
            {
                path: 'rooms/edit/:id(\\d+)',
                name: 'admin-room-edit',
                component: () => import('@/views/admin/EditRoomView.vue'),
                meta: { title: 'Edit Room' },
                props: true,
            },
            {
                path: 'bookings',
                name: 'admin-bookings',
                component: () => import('@/views/admin/BookingManagementView.vue'),
                meta: { title: 'Booking Management' },
            },
            {
                path: 'payments',
                name: 'admin-payments',
                component: () => import('@/views/admin/PaymentManagementView.vue'),
                meta: { title: 'Payment Management' },
            },
            {
                path: 'payments/record',
                name: 'admin-payment-record',
                component: () => import('@/views/admin/RecordPaymentView.vue'),
                meta: { title: 'Record Payment' },
            },
            {
                path: 'complaints',
                name: 'admin-complaints',
                component: () => import('@/views/admin/AdminComplaintView.vue'),
                meta: { title: 'Reported Issues' },
            },
        ],
    },

    {
        path: '/tenant',
        component: () => import('@/components/layouts/TenantLayout.vue'),
        meta: { requiresAuth: true, role: 'tenant', robots: 'noindex, nofollow', description: 'Kosanmu tenant area for managing your bookings, payments and reported issues.' },
        children: [
            {
                path: '',
                redirect: { name: 'tenant-dashboard' },
            },
            {
                path: 'dashboard',
                name: 'tenant-dashboard',
                component: () => import('@/views/tenant/DashboardView.vue'),
                meta: { title: 'Tenant Dashboard' },
            },
            {
                path: 'booking/:id(\\d+)',
                name: 'tenant-booking-request',
                component: () => import('@/views/tenant/BookingRequestView.vue'),
                meta: { title: 'Book a Room' },
                props: true,
            },
            {
                path: 'booking',
                name: 'tenant-bookings',
                component: () => import('@/views/tenant/TenantBookingView.vue'),
                meta: {
                    title: 'My Bookings',
                    showSearchInHeader: true,
                },
            },
            {
                path: 'payments',
                name: 'tenant-payments',
                component: () => import('@/views/tenant/PaymentOverviewView.vue'),
                meta: { title: 'My Payments' },
            },
            {
                path: 'payments/current/:id(\\d+)',
                name: 'tenant-payment-current',
                component: () => import('@/views/tenant/CurrentPaymentView.vue'),
                meta: { title: 'Payment Details' },
                props: true,
            },
            {
                path: 'complaints',
                name: 'tenant-complaints',
                component: () => import('@/views/tenant/ComplaintView.vue'),
                meta: { title: 'My Reported Issues' },
            },
            {
                path: 'complaints/create',
                name: 'tenant-complaint-create',
                component: () => import('@/views/tenant/CreateComplaintView.vue'),
                meta: { title: 'Report an Issue' },
            },
        ],
    },

    {
        path: '/:pathMatch(.*)*',
        name: 'not-found',
        redirect: { name: 'landing' },
    },
];

/**
 * Application router (history mode).
 *
 * - `scrollBehavior`: restores saved position, smooth-scrolls to hashes, ignores same-path
 *   navigations (query-only changes), otherwise jumps to top.
 * - `beforeEach`: redirects unauthenticated users to `login` with `?redirect=`, sends authenticated
 *   users away from `guestOnly` routes, and sends users with the wrong `meta.role` to their role home.
 * - `afterEach`: resets the `<main>` scroll, refreshes AOS, and updates title/description/robots via `setPageMeta`.
 *
 * Route meta keys: `title`, `description`, `requiresAuth`, `role`, `guestOnly`, `robots`,
 * `showSearchInNavbar`, `showSearchInHeader`.
 *
 * @type {import('vue-router').Router}
 */
const router = createRouter({
    history: createWebHistory(),
    routes,
    scrollBehavior(to, from, savedPosition) {
        if (savedPosition) return savedPosition;
        if (to.hash) return { el: to.hash, behavior: 'smooth' };
        // Query-only changes (filters, ?page=) keep the scroll; pagination handles its own scroll.
        if (to.path === from.path) return false;
        return { top: 0, left: 0, behavior: 'instant' };
    },
});

router.beforeEach(to => {
    const authStore = useAuthStore();
    const isAuthenticated = Boolean(authStore.isAuthenticated);
    const userRole = authStore.userRole;
    const roleHomeName = ROLE_HOME_ROUTE[userRole] || null;

    const requiresAuth = to.matched.some(record => record.meta?.requiresAuth);
    const isGuestOnly = to.matched.some(record => record.meta?.guestOnly);
    // Deepest matched route wins so a child route can override its layout's role.
    const requiredRole = [...to.matched].reverse().find(record => record.meta?.role)?.meta?.role;

    if (requiresAuth && !isAuthenticated) {
        return {
            name: 'login',
            query: { redirect: to.fullPath },
        };
    }

    if (isGuestOnly && isAuthenticated && roleHomeName) {
        return { name: roleHomeName };
    }

    if (requiresAuth && requiredRole && userRole !== requiredRole) {
        return roleHomeName ? { name: roleHomeName } : { name: 'landing' };
    }

    return true;
});

router.afterEach((to, from) => {
    nextTick(() => {
        if (!to.hash && to.path !== from.path) {
            // App Shell: <main> scrolls, not the window, so the router's scrollBehavior cannot reset it.
            document.querySelector('main')?.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        }
        // Let the new view's DOM settle before AOS re-measures its elements.
        setTimeout(() => AOS.refresh(), 100);
    });
    const matched = [...to.matched].reverse();
    const pickMeta = key => matched.find(record => record.meta?.[key])?.meta?.[key];
    const pageTitle = pickMeta('title');

    setPageMeta({
        title: pageTitle ? `${pageTitle} — ${APP_NAME}` : APP_NAME,
        description: pickMeta('description'),
        robots: pickMeta('robots'),
    });
});

export default router;