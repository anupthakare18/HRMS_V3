// ── Auth helpers ──────────────────────────────────────────────────────────────

function getSavedUser() {
    try { return JSON.parse(localStorage.getItem('hrms_user')); } catch { return null; }
}
function requireAuth(role) {
    const user = getSavedUser();
    if (!user) { window.location.href = '/'; return null; }
    if (role && user.role !== role) {
        window.location.href = user.role === 'admin' ? '/admin/dashboard.html' : '/employee/dashboard.html';
        return null;
    }
    return user;
}
function logout() { localStorage.removeItem('hrms_user'); window.location.href = '/'; }

// Removed duplicate API helper - now relies entirely on api.js
function format12h(timeStr) {
    if (!timeStr || timeStr === '-' || timeStr === '--:--:--') return timeStr;
    const [h, m] = timeStr.split(':');
    const hh = parseInt(h);
    const suffix = hh >= 12 ? 'PM' : 'AM';
    const h12 = hh % 12 || 12;
    return `${h12}:${m} ${suffix}`;
}

// ── Toast ─────────────────────────────────────────────────────────────────────

function showToast(message, type = 'success') {
    document.querySelectorAll('.toast').forEach(t => t.remove());
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'} mr-2"></i>${message}`;
    document.body.appendChild(toast);
    requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('show')));
    setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); }, 3000);
}

function downloadBlob(blob, filename) {
    const url = window.URL.createObjectURL(blob);
    const a = Object.assign(document.createElement('a'), { href: url, download: filename });
    document.body.appendChild(a); a.click();
    window.URL.revokeObjectURL(url); document.body.removeChild(a);
}

// ── Sidebar ───────────────────────────────────────────────────────────────────

function renderSidebar(role) {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) return;
    const user = getSavedUser();

    const adminLinks = [
        { href: '/admin/dashboard.html', icon: 'fa-home', label: 'Dashboard' },
        { href: '/admin/employees.html', icon: 'fa-users', label: 'Employees' },
        { href: '/admin/attendance.html', icon: 'fa-clock', label: 'Attendance' },
        { href: '/admin/leaves.html', icon: 'fa-calendar-times', label: 'Leaves' },
        { href: '/admin/reports.html', icon: 'fa-file-alt', label: 'Work Reports' },
        { href: '/admin/payroll.html', icon: 'fa-rupee-sign', label: 'Payroll' },
        { href: '/admin/settings.html', icon: 'fa-shield-alt', label: 'Settings' },
    ];
    const empLinks = [
        { href: '/employee/dashboard.html', icon: 'fa-home', label: 'Dashboard' },
        { href: '/employee/attendance.html', icon: 'fa-fingerprint', label: 'Punch In/Out' },
        { href: '/employee/leave.html', icon: 'fa-calendar-plus', label: 'Leave Request' },
        { href: '/employee/report.html', icon: 'fa-clipboard-list', label: 'Daily Report' },
        { href: '/employee/payslip.html', icon: 'fa-file-invoice-dollar', label: 'Payslips' },
        { href: '/employee/notifications.html', icon: 'fa-bell', label: 'Notifications' },
        { href: '/employee/profile.html', icon: 'fa-user', label: 'Profile' },
    ];

    const links = role === 'admin' ? adminLinks : empLinks;
    const currentPath = window.location.pathname;

    sidebar.innerHTML = `
        <div class="p-5">
            <div class="flex items-center gap-3 mb-7 px-1">
                <img src="/icons/logo-gray.svg" class="h-12" alt="GS Global Academy" />
            </div>
            <div class="mb-5 p-3 bg-blue-50 rounded-xl">
                <p class="text-xs text-blue-500 font-semibold uppercase tracking-wider mb-0.5">Signed in as</p>
                <p class="font-semibold text-gray-800 text-sm truncate">${user?.name || 'User'}</p>
                <p class="text-xs text-gray-500 capitalize">${user?.role || ''}</p>
            </div>
            <nav class="space-y-0.5">
                ${links.map(link => `
                    <a href="${link.href}" class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${currentPath === link.href ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}">
                        <i class="fas ${link.icon} w-4 text-center text-sm"></i>
                        <span>${link.label}</span>
                    </a>
                `).join('')}
            </nav>
        </div>
        <div class="p-5 border-t border-gray-100">
            <button onclick="logout()" class="flex items-center gap-3 text-red-500 w-full px-3 py-2.5 rounded-xl hover:bg-red-50 text-sm font-medium transition-colors">
                <i class="fas fa-sign-out-alt w-4 text-center"></i>
                <span>Sign Out</span>
            </button>
        </div>`;
}

// ── Bottom Nav (iPhone) ───────────────────────────────────────────────────────

function renderBottomNav(role, unread = 0) {
    let existing = document.getElementById('bottomNav');
    if (existing) existing.remove();

    const adminTabs = [
        { href: '/admin/dashboard.html', icon: 'fa-home', label: 'Home' },
        { href: '/admin/employees.html', icon: 'fa-users', label: 'Staff' },
        { href: '/admin/attendance.html', icon: 'fa-clock', label: 'Attend.' },
        { href: '/admin/leaves.html', icon: 'fa-calendar-times', label: 'Leaves' },
        { href: '/admin/payroll.html', icon: 'fa-rupee-sign', label: 'Payroll' },
    ];
    const empTabs = [
        { href: '/employee/dashboard.html', icon: 'fa-home', label: 'Home' },
        { href: '/employee/attendance.html', icon: 'fa-fingerprint', label: 'Punch' },
        { href: '/employee/leave.html', icon: 'fa-calendar-plus', label: 'Leave' },
        { href: '/employee/report.html', icon: 'fa-clipboard-list', label: 'Report' },
        { href: '/employee/notifications.html', icon: 'fa-bell', label: 'Alerts', badge: unread },
    ];

    const tabs = role === 'admin' ? adminTabs : empTabs;
    const currentPath = window.location.pathname;

    const nav = document.createElement('nav');
    nav.id = 'bottomNav';
    nav.className = 'bottom-nav';
    nav.innerHTML = `<div class="bottom-nav-inner">${tabs.map(tab => `
        <a href="${tab.href}" class="bottom-nav-item ${currentPath === tab.href ? 'active' : ''}">
            <i class="fas ${tab.icon}"></i>
            <span>${tab.label}</span>
            ${tab.badge > 0 ? `<span class="badge">${tab.badge > 9 ? '9+' : tab.badge}</span>` : ''}
        </a>`).join('')}</div>`;
    document.body.appendChild(nav);
}

// ── Header ────────────────────────────────────────────────────────────────────

function renderHeader(title, unread = 0) {
    const header = document.getElementById('header');
    if (!header) return;
    const user = getSavedUser();
    header.innerHTML = `
        <div class="flex items-center justify-between w-full">
            <div class="flex items-center gap-3">
                <button id="mobileMenuBtn" class="lg:hidden text-gray-500 p-2 -ml-2 rounded-xl hover:bg-gray-100">
                    <i class="fas fa-bars text-lg"></i>
                </button>
                <div class="lg:hidden">
                    <img src="/icons/logo-gray.svg" class="h-9" alt="GS Global" />
                </div>
                <h1 class="text-lg font-bold text-gray-800 hidden lg:block">${title}</h1>
            </div>
            <div class="flex items-center gap-2">
                ${user?.role === 'employee' ? `
                <a href="/employee/notifications.html" class="notif-bell p-2 rounded-xl hover:bg-gray-100 text-gray-500">
                    <i class="fas fa-bell text-lg"></i>
                    ${unread > 0 ? `<span class="count">${unread > 9 ? '9+' : unread}</span>` : ''}
                </a>` : ''}
                <div class="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold">${user?.name?.charAt(0).toUpperCase() || 'U'}</div>
            </div>
        </div>`;

    // Mobile sidebar toggle
    const btn = document.getElementById('mobileMenuBtn');
    const sidebar = document.getElementById('sidebar');
    if (btn && sidebar) {
        let overlay = document.getElementById('sidebarOverlay');
        if (!overlay) {
            overlay = Object.assign(document.createElement('div'), { id: 'sidebarOverlay', className: 'fixed inset-0 bg-gray-900/50 z-20 lg:hidden hidden' });
            document.body.appendChild(overlay);
        }
        btn.addEventListener('click', () => {
            sidebar.style.transform = 'translateX(0)';
            overlay.classList.remove('hidden');
        });
        overlay.addEventListener('click', () => {
            sidebar.style.transform = '';
            overlay.classList.add('hidden');
        });
    }
}

// ── Init page (call this on every page) ───────────────────────────────────────

async function initPage(role, title) {
    const user = requireAuth(role);
    if (!user) return null;
    renderSidebar(role);
    let unread = 0;
    if (role === 'employee') {
        try {
            const data = await fetchAPI(`/notifications/${user.id}`);
            unread = data.unread || 0;
        } catch {}
    }
    renderHeader(title, unread);
    renderBottomNav(role, unread);
    return user;
}

// ── PWA Install Prompt ────────────────────────────────────────────────────────
let deferredInstallPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    showInstallBanner();
});

function showInstallBanner() {
    if (document.getElementById('pwaInstallBanner')) return;
    if (localStorage.getItem('pwa_dismissed')) return;

    const banner = document.createElement('div');
    banner.id = 'pwaInstallBanner';
    banner.style.cssText = `
        position: fixed; bottom: calc(64px + env(safe-area-inset-bottom) + 10px);
        left: 12px; right: 12px; z-index: 200;
        background: #1e293b; color: white;
        border-radius: 16px; padding: 14px 16px;
        display: flex; align-items: center; gap: 12px;
        box-shadow: 0 8px 32px rgba(0,0,0,0.25);
        animation: slideUp 0.3s ease;
    `;
    banner.innerHTML = `
        <div style="width:40px;height:40px;background:var(--brand-blue);border-radius:10px;flex-shrink:0;display:flex;align-items:center;justify-content:center;padding:4px;">
            <img src="/icons/logo-white.svg" alt="GS" style="width:100%;height:100%;object-fit:contain;" />
        </div>
        <div style="flex:1;min-width:0;">
            <p style="font-weight:700;font-size:13px;margin:0;">Install HRMS App</p>
            <p style="font-size:11px;color:#94a3b8;margin:2px 0 0;">Add to home screen for quick access</p>
        </div>
        <button onclick="installPWA()" style="background:var(--brand-blue);color:white;border:none;border-radius:10px;padding:8px 14px;font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap;">Install</button>
        <button onclick="dismissInstall()" style="background:transparent;border:none;color:#64748b;cursor:pointer;padding:4px;font-size:16px;line-height:1;">✕</button>`;
    document.body.appendChild(banner);
}

function installPWA() {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    deferredInstallPrompt.userChoice.then(choice => {
        if (choice.outcome === 'accepted') showToast('HRMS installed on your home screen! 🎉');
        deferredInstallPrompt = null;
        document.getElementById('pwaInstallBanner')?.remove();
    });
}

function dismissInstall() {
    document.getElementById('pwaInstallBanner')?.remove();
    localStorage.setItem('pwa_dismissed', '1');
}

// iOS Safari — show manual install instructions
const isIOS = /ipad|iphone|ipod/i.test(navigator.userAgent);
const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
if (isIOS && !isStandalone && !localStorage.getItem('ios_install_shown')) {
    window.addEventListener('load', () => {
        setTimeout(() => {
            if (document.getElementById('pwaInstallBanner')) return;
            if (localStorage.getItem('pwa_dismissed')) return;
            const tip = document.createElement('div');
            tip.id = 'pwaInstallBanner';
            tip.style.cssText = `
                position: fixed; bottom: calc(64px + env(safe-area-inset-bottom) + 10px);
                left: 12px; right: 12px; z-index: 200;
                background: #1e293b; color: white;
                border-radius: 16px; padding: 14px 16px;
                box-shadow: 0 8px 32px rgba(0,0,0,0.25);
            `;
            tip.innerHTML = `
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
                    <p style="font-weight:700;font-size:13px;margin:0;">📲 Install HRMS on iPhone</p>
                    <button onclick="this.closest('#pwaInstallBanner').remove();localStorage.setItem('ios_install_shown','1')" style="background:transparent;border:none;color:#64748b;cursor:pointer;font-size:16px;">✕</button>
                </div>
                <p style="font-size:12px;color:#94a3b8;margin:0;line-height:1.5;">Tap <strong style="color:white;">Share <i class="fas fa-share-from-square"></i></strong> at the bottom of Safari, then tap <strong style="color:white;">"Add to Home Screen"</strong></p>`;
            document.body.appendChild(tip);
        }, 2500);
    });
}
