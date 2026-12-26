import { isAdmin, roleLabel, unreadCount } from '../workspace.ts';
export function renderLayout(title: string, bodyContent: string, currentPath: string = '/', user: any = null): string {
  const isEmergencyPage = currentPath.startsWith('/emergency/') || currentPath.startsWith('/scan/');

  return `<!DOCTYPE html>
<html lang="en" class="h-full antialiased">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} | LIFE-LINK Emergency Vehicle QR Platform</title>
  <meta name="description" content="LIFE-LINK — India's Organization-Managed Emergency Vehicle QR Safety Platform.">
  <link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><rect width=%22100%22 height=%22100%22 rx=%2220%22 fill=%22%23DC2626%22/><path d=%22M50 20 L50 80 M20 50 L80 50%22 stroke=%22white%22 stroke-width=%2214%22 stroke-linecap=%22round%22/></svg>">
  
  <!-- Tailwind CSS & Inter Font -->
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            brand: {
              navy: '#0A192F',
              slate: '#1E293B',
              blue: '#0284C7',
              red: '#DC2626',
              green: '#059669',
              amber: '#D97706',
              light: '#F8FAFC'
            }
          },
          fontFamily: {
            sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
            mono: ['SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace']
          }
        }
      }
    }
  </script>

  <!-- Instant Theme Initializer (Default is Light Theme) -->
  <script>
    (function() {
      try {
        const savedTheme = localStorage.getItem('lifelink_theme');
        if (savedTheme === 'dark') {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      } catch (e) {}
    })();
  </script>

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Teko:wght@600;700&display=swap" rel="stylesheet">

  <style>
    html {scroll-padding-top:80px;} body {overflow-x:hidden;} a,button,input,select,textarea { -webkit-tap-highlight-color: transparent; } @media(max-width:640px){main input,main select,main textarea{font-size:16px!important;} main button,main a.rounded-xl{min-height:40px;} .portal-brand {font-size:16px;} } body { font-family: 'Inter', system-ui, -apple-system, sans-serif; }
    .plate-font { font-family: 'Teko', sans-serif; letter-spacing: 2px; }
    @media print {
      body * { visibility: hidden; }
      #printable-sticker, #printable-sticker * { visibility: visible; }
      #printable-sticker { position: absolute; left: 0; top: 0; width: 100%; margin: 0; padding: 0; }
      .no-print { display: none !important; }
    }
    .pulsing-beacon {
      animation: pulse-ring 2s cubic-bezier(0.215, 0.61, 0.355, 1) infinite;
    }
    @keyframes pulse-ring {
      0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.7); }
      70% { transform: scale(1); box-shadow: 0 0 0 15px rgba(220, 38, 38, 0); }
      100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(220, 38, 38, 0); }
    }
    .radar-sweep {
      background: conic-gradient(from 0deg, rgba(220, 38, 38, 0.25) 0deg, rgba(220, 38, 38, 0) 60deg);
      animation: rotate-radar 4s linear infinite;
    }
    @keyframes rotate-radar {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
  </style>
</head>
<body class="h-full flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-200 selection:bg-red-500 selection:text-white">

  ${!isEmergencyPage ? `
  <!-- Top Global Alert Banner -->
  <div class="bg-gradient-to-r from-red-600 to-rose-700 text-white text-xs md:text-sm font-medium py-2 px-4 shadow-sm">
    <div class="max-w-7xl mx-auto flex flex-wrap gap-2 items-center justify-between">
      <div class="flex items-center space-x-2">
        <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-white text-red-700 uppercase tracking-wide">Emergency 24x7</span>
        <span class="hidden sm:inline">All-India Emergency Dial: <strong>112</strong> | Ambulance: <strong>108</strong></span>
        <span class="sm:hidden font-bold">Dial 112 for Emergency</span>
      </div>
      <div class="flex items-center space-x-3 text-xs">
        <a href="/emergency/LL-DEMO-MH02-SAFE" class="bg-red-800/80 hover:bg-red-900 text-white px-2.5 py-1 rounded-md font-semibold transition flex items-center gap-1">
          <svg class="w-3.5 h-3.5 text-amber-300" fill="currentColor" viewBox="0 0 20 20"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zm1 11H9v-2h2v2zm0-4H9V5h2v4z"/></svg>
          Test Live Scan Screen
        </a>
      </div>
    </div>
  </div>

  <!-- Main Navigation Header -->
  <header class="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 transition-colors">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between gap-3 min-h-[72px] py-3">
        <!-- Logo -->
        <a href="/" class="flex items-center gap-2 sm:gap-3 group shrink-0">
          <div class="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center text-white shadow-md shadow-red-500/20 group-hover:scale-105 transition-transform">
            <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/>
            </svg>
          </div>
          <div>
            <div class="flex items-center space-x-1.5">
              <span class="portal-brand text-lg sm:text-xl whitespace-nowrap font-extrabold tracking-tight text-slate-900 dark:text-white">LIFE<span class="text-red-600">-LINK</span></span>
              <span class="hidden sm:inline text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">Safety QR</span>
            </div>
            <p class="text-[10px] text-slate-500 dark:text-slate-400 -mt-0.5 hidden lg:block">Emergency Vehicle QR Safety Platform</p>
          </div>
        </a>

        ${user ? `<form action="${isAdmin(user)?'/admin':'/staff'}" method="get" class="hidden lg:flex flex-1 max-w-md items-center gap-1.5 min-w-0"><input type="hidden" name="tab" value="qr-lookup"><input required name="qr" type="search" aria-label="Search barcode ID" placeholder="Search barcode / QR ID" class="w-full min-w-0 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm px-3 py-2"><button class="shrink-0 font-bold rounded-xl bg-red-600 text-white px-3 py-2 text-sm">Search</button></form>` : ''}
        <!-- Desktop Navigation Links -->
        <nav class="${user ? 'hidden' : 'hidden xl:flex'} items-center gap-5 text-sm font-semibold text-slate-600 dark:text-slate-300">
          <a href="/#how-it-works" class="hover:text-red-600 dark:hover:text-red-400 transition">How It Works</a>
          <a href="/#features" class="hover:text-red-600 dark:hover:text-red-400 transition">Features</a>
          <a href="/#privacy" class="hover:text-red-600 dark:hover:text-red-400 transition">Privacy &amp; Security</a>
          <a href="/#sticker" class="hover:text-red-600 dark:hover:text-red-400 transition">Vehicle Sticker</a>
          <a href="/#pricing" class="hover:text-red-600 dark:hover:text-red-400 transition">Pricing</a>
          <a href="/emergency/LL-DEMO-MH02-SAFE" class="text-red-600 dark:text-red-400 hover:text-red-700 font-bold flex items-center gap-1">
            <span class="relative flex h-2 w-2">
              <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span class="relative inline-flex rounded-full h-2 w-2 bg-red-600"></span>
            </span>
            Live Scan Demo
          </a>
        </nav>

        <!-- Right Side Controls: Theme Toggle + User Actions -->
        <div class="flex items-center gap-2 shrink-0">
          
          <!-- Modern Light / Dark Toggle Button -->
          <button onclick="toggleTheme()" id="theme-toggle-btn" title="Toggle Light / Dark Mode" class="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition flex items-center justify-center">
            <!-- Sun Icon (shown in dark mode) -->
            <svg id="theme-icon-sun" class="w-4 h-4 hidden dark:block text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 9h-1m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
            <!-- Moon Icon (shown in light mode) -->
            <svg id="theme-icon-moon" class="w-4 h-4 block dark:hidden text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/></svg>
          </button>

          ${user ? `
            <div class="flex items-center space-x-2">
              <a href="${isAdmin(user) ? '/admin' : '/staff'}?tab=notifications" class="rounded-xl border border-slate-300 px-2 py-2 text-xs font-bold" aria-label="Notifications">🔔 ${unreadCount(user)}</a><a href="${isAdmin(user) ? '/admin' : '/staff'}" class="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white dark:bg-slate-800 hover:bg-slate-800 transition flex items-center gap-1.5 shadow-sm">
                <svg class="w-3.5 h-3.5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/></svg>
                <span>${roleLabel(user.role)}</span>
              </a>
              <a href="/customer/new" class="px-3 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-500 text-white transition shadow-sm hidden sm:inline-flex items-center gap-1">
                + Register Customer
              </a>
              <button onclick="logoutUser()" class="px-3 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-slate-800 transition">
                Sign Out
              </button>
            </div>
          ` : `
            <a href="/login" class="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition">
              Sign In
            </a>
            <button onclick="openEnquiryModal()" class="hidden sm:inline-flex bg-red-600 hover:bg-red-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow-sm shadow-red-600/30 transition">
              Get Safety Sticker
            </button>
          `}
        </div>
      </div>
    </div>
  ${user ? `<form action="${isAdmin(user)?'/admin':'/staff'}" method="get" class="lg:hidden flex gap-2 px-4 pb-3"><input type="hidden" name="tab" value="qr-lookup"><input required name="qr" type="search" aria-label="Search barcode ID" placeholder="Search barcode / QR ID" class="grow min-w-0 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"><button class="shrink-0 rounded-xl bg-red-600 px-3 py-2 text-sm font-bold text-white">Search</button></form>` : `<details class="xl:hidden border-t border-slate-100 dark:border-slate-800 px-4 py-2"><summary class="cursor-pointer text-sm font-semibold text-slate-700 dark:text-slate-200">Explore LIFE-LINK</summary><nav class="grid grid-cols-2 sm:grid-cols-3 gap-2 py-3 text-sm"><a href="/#how-it-works">How it works</a><a href="/#features">Features</a><a href="/#privacy">Privacy</a><a href="/#sticker">Vehicle sticker</a><a href="/#pricing">Pricing</a><button onclick="openEnquiryModal()" class="text-red-600 font-bold text-left">Get sticker</button></nav></details>`}
  </header>
  ` : ''}

  <!-- Main View Slot -->
  <main class="flex-1 ${!isEmergencyPage ? 'pb-6 sm:pb-10' : ''}">
    ${bodyContent}
  </main>

  ${!isEmergencyPage ? `
  <!-- Footer -->
  ${user ? `<footer class="bg-slate-900 text-white px-4 py-6"><div class="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-4"><div><p class="font-black text-lg">LIFE-LINK</p><p class="text-xs text-slate-300">Protected operations workspace · sample data only</p></div><div class="flex flex-wrap gap-3 text-sm"><a href="${isAdmin(user)?'/admin':'/staff'}">Dashboard</a><a href="/">Website</a><span class="text-slate-300">Emergency: 112</span></div><p class="text-xs text-slate-400 w-full border-t border-slate-700 pt-2">&copy; 2026 LIFE-LINK Emergency Vehicle Safety System.</p></div></footer>` : `<footer class="bg-slate-900 text-slate-300 pt-10 pb-7 border-t border-slate-800 text-sm">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 mb-8">
        <div class="space-y-4">
          <div class="flex items-center space-x-2 text-white font-extrabold text-lg">
            <div class="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center text-white">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>
            </div>
            <span>LIFE-LINK</span>
          </div>
          <p class="text-xs text-slate-400 leading-relaxed">
            "One Scan. One Life. One Connection."<br>
            Organization-Managed Emergency Vehicle QR Safety Platform. Empowering first responders with immediate verified medical access while strictly protecting vehicle owner privacy.
          </p>
          <p class="text-xs text-slate-400">Protected demo · use sample data only.</p>
        </div>

        <div>
          <h4 class="text-white font-semibold text-sm mb-3 uppercase tracking-wider">Platform &amp; Service</h4>
          <ul class="space-y-2 text-xs text-slate-400">
            <li><a href="/#how-it-works" class="hover:text-white transition">How LIFE-LINK Service Works</a></li>
            <li><a href="/#features" class="hover:text-white transition">Emergency Medical Profile</a></li>
            <li><a href="/#features" class="hover:text-white transition">1-Tap Family Phone &amp; WhatsApp</a></li>
            <li><a href="/#features" class="hover:text-white transition">GPS Accident Location Dispatch</a></li>
            <li><a href="/#features" class="hover:text-white transition">Nearby 24/7 Trauma Hospitals</a></li>
            <li><a href="/emergency/LL-DEMO-MH02-SAFE" class="text-red-400 hover:text-red-300 font-semibold transition">Test Public Scan Screen</a></li>
          </ul>
        </div>

        <div>
          <h4 class="text-white font-semibold text-sm mb-3 uppercase tracking-wider">Internal Portals &amp; Demos</h4>
          <ul class="space-y-2 text-xs text-slate-400">
            <li><a href="/login" class="hover:text-white transition">Distributor &amp; Super Distributor Login</a></li>
            <li><a href="/admin" class="hover:text-white transition">Super Distributor Center</a></li>
            <li><a href="/staff" class="hover:text-white transition">Staff Registration Portal</a></li>
            <li><a href="/emergency/LL-DEMO-MH02-SAFE" class="hover:text-white transition">Sample Scan: MH 02 CL 4022 (Car)</a></li>
            <li><a href="/emergency/LL-DEMO-DL01-SAFE" class="hover:text-white transition">Sample Scan: DL 01 AB 1234 (SUV)</a></li>
          </ul>
        </div>

        <div>
          <h4 class="text-white font-semibold text-sm mb-3 uppercase tracking-wider text-red-400">Emergency Helplines</h4>
          <p class="text-[11px] text-slate-400 leading-relaxed mb-3">
            LIFE-LINK is an organization-managed assistance platform. It does not replace official national emergency response services.
          </p>
          <div class="p-3 rounded-lg bg-slate-800 border border-slate-700 text-xs">
            <div class="font-bold text-white mb-1">India National Hotlines</div>
            <div class="text-slate-300 text-[11px] space-y-0.5">
              <div>All-in-One Emergency: <strong class="text-red-400 font-bold">112</strong></div>
              <div>Govt Ambulance: <strong class="text-amber-400 font-bold">108</strong></div>
              <div>Police: <strong class="text-blue-400 font-bold">100</strong> | Fire: <strong>101</strong></div>
            </div>
          </div>
        </div>
      </div>

      <div class="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
        <p>&copy; 2026 LIFE-LINK Emergency Vehicle Safety System. All rights reserved.</p>
        <p class="mt-2 sm:mt-0">Designed &amp; engineered for high-reliability roadside emergency response.</p>
      </div>
    </div>
  </footer>`}
  ` : ''}

  <!-- PUBLIC CUSTOMER ENQUIRY MODAL -->
  <div id="enquiry-modal" class="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm hidden flex items-center justify-center p-4">
    <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-5 shadow-2xl">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="font-extrabold text-lg text-slate-900 dark:text-white">Get LIFE-LINK Safety Sticker</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400">Our representative will verify your vehicle and install the sticker.</p>
        </div>
        <button onclick="closeEnquiryModal()" class="text-slate-400 hover:text-slate-600 font-bold text-lg">✕</button>
      </div>

      <form id="enquiry-form" onsubmit="submitEnquiry(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Your Full Name *</label>
          <input type="text" id="enq-name" placeholder="e.g. Rahul Sharma" required class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Mobile Number *</label>
          <div class="relative">
            <span class="absolute inset-y-0 left-0 pl-3 flex items-center text-xs font-bold text-slate-400">+91</span>
            <input type="tel" id="enq-phone" placeholder="9876543210" required maxlength="10" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl py-3 pl-11 pr-3 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">City</label>
            <input type="text" id="enq-city" placeholder="e.g. Mumbai, Delhi" required class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-xs text-slate-900 dark:text-white">
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Vehicle Type</label>
            <select id="enq-vtype" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-xs text-slate-900 dark:text-white">
              <option value="Car">Car</option>
              <option value="SUV">SUV</option>
              <option value="Bike">Motorcycle / Bike</option>
              <option value="Commercial">Commercial / Taxi</option>
            </select>
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Message (Optional)</label>
          <textarea id="enq-msg" rows="2" placeholder="Any specific requirements..." class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-xs text-slate-900 dark:text-white"></textarea>
        </div>

        <button type="submit" id="enq-submit-btn" class="w-full py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-md transition">
          Submit Enquiry
        </button>
      </form>
    </div>
  </div>

  <!-- Toast Notification Container -->
  <div id="toast-container" class="fixed bottom-5 right-5 z-50 flex flex-col space-y-2 pointer-events-none"></div>

  <!-- Global Client Scripts -->
  <script>
    function toggleTheme() {
      const isDark = document.documentElement.classList.contains('dark');
      if (isDark) {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('lifelink_theme', 'light');
      } else {
        document.documentElement.classList.add('dark');
        localStorage.setItem('lifelink_theme', 'dark');
      }
    }

    function openEnquiryModal() { document.getElementById('enquiry-modal').classList.remove('hidden'); }
    function closeEnquiryModal() { document.getElementById('enquiry-modal').classList.add('hidden'); }

    async function submitEnquiry(e) {
      e.preventDefault();
      const payload = {
        fullName: document.getElementById('enq-name').value,
        mobileNumber: document.getElementById('enq-phone').value,
        city: document.getElementById('enq-city').value,
        vehicleType: document.getElementById('enq-vtype').value,
        message: document.getElementById('enq-msg').value
      };

      try {
        const res = await fetch('/api/enquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        showToast('Enquiry received! Our LIFE-LINK officer will contact you.', 'success');
        closeEnquiryModal();
        document.getElementById('enquiry-form').reset();
      } catch (err) {
        showToast('Error sending enquiry', 'error');
      }
    }

    function showToast(message, type = 'info') {
      const container = document.getElementById('toast-container');
      if (!container) return;
      const toast = document.createElement('div');
      toast.className = 'pointer-events-auto px-4 py-3 rounded-xl shadow-lg text-sm font-semibold flex items-center space-x-2 transition-all transform duration-300 translate-y-2 opacity-0 ' +
        (type === 'success' ? 'bg-emerald-600 text-white' :
         type === 'error' ? 'bg-red-600 text-white' :
         type === 'warning' ? 'bg-amber-600 text-white' : 'bg-slate-800 text-white');
      
      const icon = type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ';
      toast.innerHTML = '<span>' + icon + '</span><span>' + message + '</span>';
      container.appendChild(toast);

      setTimeout(() => {
        toast.classList.remove('translate-y-2', 'opacity-0');
      }, 10);

      setTimeout(() => {
        toast.classList.add('opacity-0', 'translate-y-2');
        setTimeout(() => toast.remove(), 300);
      }, 4000);
    }

    async function logoutUser() {
      try {
        await fetch('/api/auth/logout', { method: 'POST' });
        window.location.href = '/';
      } catch (e) {
        window.location.href = '/';
      }
    }
  </script>
<script>document.addEventListener('click',async e=>{const b=e.target.closest('[data-copy-qr]');if(!b)return;try{await navigator.clipboard.writeText(b.dataset.copyQr);const old=b.textContent;b.textContent='Copied';setTimeout(()=>b.textContent=old,1500)}catch{window.prompt('Copy QR ID',b.dataset.copyQr)}});</script></body>
</html>`;
}
