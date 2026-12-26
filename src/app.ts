import { publicDistributor } from './distribution.ts';
import { handleCms } from './cms.ts';
import { scannerInit, scannerAllowed, renderScannerGate, scannerVerifyPath, scannerProfileViewed, scannerForget, scannerVerifiedName } from './scanner.ts';
import { isAdmin } from './workspace.ts';
import type { IncomingMessage, ServerResponse } from 'node:http';
import fs from 'node:fs';
import { timingSafeEqual } from 'node:crypto';
import path from 'node:path';
import { handleApiRoute, getAuthenticatedUser } from './routes/api.ts';
import { renderLayout } from './views/layout.ts';
import { renderLandingPage } from './views/landing.ts';
import { renderEmergencyScanPage } from './views/emergency.ts';
import { renderAdminPage } from './views/admin.ts';
import { renderStaffPage } from './views/staff.ts';
import { renderCustomerRegisterPage } from './views/customer_register.ts';
import { renderDossier, renderStaffDetail } from './dossier.ts';
import { renderLoginPage, renderRegisterPage } from './views/auth.ts';
import { EmergencyService } from './services/emergency.ts';
import { Database } from './db/database.ts';
import { initOperations, renderOperations, renderPrintBatch, prepareRegistration, canEnroll, qrAccess, publicBase, stickerSvg, esc, STATUS } from './operations.ts';

const PORT = parseInt(process.env.PORT || '3000', 10);
const PUBLIC_DIR = path.join(process.cwd(), 'public');

// Content type map for static assets
const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

export async function handleRequest(req: IncomingMessage, res: ServerResponse): Promise<void> {
  // Private Vercel demo: protect every request before DB access or routing.
  if (process.env.VERCEL || process.env.VERCEL_ENV || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.LIFELINK_DEMO_PASSWORD) {
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
    const password = process.env.LIFELINK_DEMO_PASSWORD;
    if (!password) {
      res.statusCode = 503;
      res.end('Private LIFE-LINK demo is not configured.');
      return;
    }
    const hdr = req.headers.authorization;
    const expected = Buffer.from('Basic ' + Buffer.from('demo:' + password).toString('base64'));
    const actual = Buffer.from(typeof hdr === 'string' ? hdr : '');
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
      res.setHeader('WWW-Authenticate', 'Basic realm="LIFE-LINK private demo", charset="UTF-8"');
      res.statusCode = 401;
      res.end('Private demo: sign in to continue. Do not use real customer data.');
      return;
    }
    delete req.headers.authorization;
  }

  try {
    // Ensure database is initialized
    Database.get();
    initOperations();
    scannerInit();

    const host = (req.headers['x-forwarded-host'] as string) || req.headers.host || `localhost:${PORT}`;
    const protoHeader = (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim();
    const proto = protoHeader || (process.env.VERCEL === '1' ? 'https' : 'http');
    const url = new URL(req.url || '/', `${proto}://${host}`);
    const pathname = url.pathname;

    if (await handleCms(req,res,url)) return;
    // 1. Static Asset Serving (/assets/...)
    if (pathname.startsWith('/assets/')) {
      const safeRelative = path.normalize(pathname).replace(/^(\.\.(\/|\\|$))+/, '');
      const filePath = path.join(PUBLIC_DIR, safeRelative);
      if (filePath.startsWith(PUBLIC_DIR) && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';
        res.writeHead(200, {
          'Content-Type': contentType,
          'Cache-Control': 'public, max-age=86400'
        });
        fs.createReadStream(filePath).pipe(res);
        return;
      }
    }

    // 2. Raw QR Code Image SVG Endpoint (/qr/:token.svg)
    const qrSvgMatch = pathname.match(/^\/qr\/([A-Za-z0-9\-]+)\.svg$/);
    if (qrSvgMatch) {
      const token = qrSvgMatch[1];
      const scanUrl = `${publicBase(url)}/emergency/${token}`;
      const svg = stickerSvg(scanUrl);
      res.writeHead(200, {
        'Content-Type': 'image/svg+xml; charset=utf-8',
        'Cache-Control': 'private, no-store'
      });
      res.end(svg);
      return;
    }

    // 3. API Routes (/api/...)
    if (pathname.startsWith('/api/')) {
      const handled = await handleApiRoute(req, res, url);
      if (handled) return;
    }

    // Current logged-in user check
    const currentUser = getAuthenticatedUser(req);

    // A scanner can switch identity without affecting staff or other QR sessions.
    const forgetMatch=pathname.match(/^\/scan\/forget\/([A-Za-z0-9-]{8,100})$/);
    if(forgetMatch){res.setHeader('Cache-Control','private, no-store');res.setHeader('X-Robots-Tag','noindex, nofollow, noarchive');if(req.method!=='POST'){res.writeHead(405);res.end();return;}scannerForget(req,res,forgetMatch[1]);res.writeHead(303,{Location:scannerVerifyPath(forgetMatch[1])});res.end();return;}
    // Separate identity route; QR stickers continue pointing at the canonical emergency URL.
    const verifyMatch=pathname.match(/^\/scan\/verify\/([A-Za-z0-9-]{8,100})$/);
    if(verifyMatch){const token=verifyMatch[1];res.setHeader('Cache-Control','private, no-store');res.setHeader('X-Robots-Tag','noindex, nofollow, noarchive');if(qrAccess(token)||scannerAllowed(req,token)){res.writeHead(303,{Location:'/emergency/'+token});res.end();return;}res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(renderLayout('Verify scanner mobile',renderScannerGate(token),pathname,null));return;}

    // 4. Emergency Scan Route (/emergency/:token or /scan/:token) - Zero login required
    const emergencyMatch = pathname.match(/^\/(emergency|scan)\/([A-Za-z0-9\-]+)$/);
    if (emergencyMatch) {
      const token = emergencyMatch[2];
      const clientIp = (req.headers['x-forwarded-for'] as string) || req.socket?.remoteAddress || '127.0.0.1';
      const userAgent = req.headers['user-agent'] || 'Smartphone Camera';

      res.setHeader('Cache-Control','private, no-store');
      res.setHeader('X-Robots-Tag','noindex, nofollow, noarchive');
      const inactive=qrAccess(token);
      if(!inactive&&!scannerAllowed(req,token)){res.writeHead(303,{Location:scannerVerifyPath(token)});res.end();return;}
      const result = inactive || EmergencyService.getPublicEmergencyData(token, {
        ip: clientIp,
        userAgent,
        action: 'viewed'
      });

      if(!inactive&&result.status==='valid')scannerProfileViewed(req,token);
      // Escape data before rendering and avoid interpolating a contact name into inline JS.
      let bodyHtml = renderEmergencyScanPage(escapeRecord(result), token).replace(/onclick="logHelperAction\('([^']*)', '([^']*)', '[^"]*'\)"/g, 'onclick="logHelperAction(\'$1\', \'$2\', \'contact\')"');
      if(!inactive&&result.status==='valid')bodyHtml=bodyHtml.replace('<div class="max-w-xl w-full mx-auto px-4 py-5 space-y-5">','<div class="max-w-xl w-full mx-auto px-4 py-5 space-y-5"><div class="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs"><span class="font-semibold">Mobile verified on this browser as '+esc(scannerVerifiedName(req,token))+'</span><form method="post" action="/scan/forget/'+esc(token)+'"><button class="text-red-600 font-bold underline" type="submit">Not you? Verify again</button></form></div>');
      if(result.status!=='not_found'){const d=publicDistributor(token),phone=String(d?.mobile_number||'').replace(/[^0-9+]/g,'');bodyHtml+='<section class="max-w-xl mx-auto px-4 py-5"><div class="rounded-2xl border bg-white dark:bg-slate-900 p-5 space-y-3"><h2 class="font-black text-lg">Contact your distributor</h2>'+(d&&phone?'<p>'+esc(d.full_name)+'</p><a class="inline-block bg-red-600 text-white rounded-xl px-4 py-2 font-bold" href="tel:'+esc(phone)+'">Call '+esc(phone)+'</a>':'<p>Contact LIFE-LINK for assistance.</p>')+'<p class="text-sm">For sticker activation, renewal or assistance, submit a safety enquiry.</p><button type="button" class="inline-block text-red-600 font-bold underline" onclick="openEnquiryModal()">Send an enquiry</button></div></section>';}
      const vehicleName = 'data' in result && result.data?.vehicle ? `${esc(result.data.vehicle.registrationNumber)} Emergency Assistance` : 'Emergency Portal';
      const fullHtml = renderLayout(vehicleName, bodyHtml, pathname, currentUser);

      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(fullHtml);
      return;
    }

    // 5. Landing Page (/)
    if (pathname === '/') {
      const bodyHtml = renderLandingPage();
      const fullHtml = renderLayout('Emergency Vehicle QR Safety Platform', bodyHtml, pathname, currentUser);
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(fullHtml);
      return;
    }

    // 6. Sign In Page (/login)
    if (pathname === '/login' || pathname === '/password-reset') {
      if (currentUser && pathname==='/login') {
        res.writeHead(302, { Location: currentUser.owner?'/owner':isAdmin(currentUser) ? '/admin' : '/staff' });
        res.end();
        return;
      }
      const bodyHtml = renderLoginPage(pathname==='/password-reset');
      const fullHtml = renderLayout('Distributor & Super Distributor Sign In', bodyHtml, pathname, currentUser);
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(fullHtml);
      return;
    }

    // 7. Register Page Notice (/register)
    if (pathname === '/register') {
      const bodyHtml = renderRegisterPage();
      const fullHtml = renderLayout('Service Enrollment Protocol', bodyHtml, pathname, currentUser);
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(fullHtml);
      return;
    }

    // 8. 8-Step Customer Registration (/customer/new) - Distributor & Super Distributor Only
    if (pathname === '/customer/new') {
      if (!currentUser) {
        res.writeHead(302, { Location: '/login' });
        res.end();
        return;
      }
      if (!canEnroll(currentUser)) {res.writeHead(403);res.end('Not authorized to register customers.');return;}
      const bodyHtml = prepareRegistration(renderCustomerRegisterPage(escapeRecord(currentUser)),currentUser);
      const fullHtml = renderLayout('Customer Registration Wizard', bodyHtml, pathname, currentUser);
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(fullHtml);
      return;
    }

    // 9. Customer dossier and admin-only editor
    const customerMatch=pathname.match(/^\/customer\/(\d+)(\/edit)?$/);
    if(customerMatch){
      if(!currentUser){res.writeHead(302,{Location:'/login'});res.end();return;}
      const d=renderDossier(currentUser,Number(customerMatch[1]),Boolean(customerMatch[2]),publicBase(url));
      res.writeHead(d.status,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store'});
      res.end(d.status===200?renderLayout(customerMatch[2]?'Edit customer':'Customer dossier',d.html,pathname,currentUser):d.html);return;
    }
    const staffDetail=pathname.match(/^\/admin\/staff\/(\d+)$/);
    if(staffDetail){
      if(!currentUser||currentUser.role!=='admin'){res.writeHead(403);res.end('Super Distributor privilege required.');return;}
      const html=renderStaffDetail(currentUser,Number(staffDetail[1]));
      res.writeHead(html?200:404,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store'});res.end(html?renderLayout('Staff details',html,pathname,currentUser):'Staff not found.');return;
    }

    // 10. Distributor Portal (/staff or legacy /dashboard)
    if (pathname === '/staff' || pathname === '/dashboard') {
      if (!currentUser) {
        res.writeHead(302, { Location: '/login' });
        res.end();
        return;
      }
      if (isAdmin(currentUser) && pathname === '/dashboard') {
        res.writeHead(302, { Location: '/admin' });
        res.end();
        return;
      }
      if(isAdmin(currentUser)){res.writeHead(302,{Location:'/admin'});res.end();return;}
      const bodyHtml = renderOperations(currentUser,url);
      const fullHtml = renderLayout('Staff Operations Portal', bodyHtml, pathname, currentUser);
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(fullHtml);
      return;
    }

    // 11. Administrator Panel (/admin)
    if (pathname === '/admin') {
      if (!isAdmin(currentUser)) {
        res.writeHead(302, { Location: '/login' });
        res.end();
        return;
      }
      const bodyHtml = (currentUser.owner?'<div class="max-w-7xl mx-auto px-4 pt-4 flex flex-wrap gap-2 items-center"><a class="px-4 py-2 rounded-xl bg-red-600 text-white font-bold" href="/owner">← Owner Studio</a><span class="text-sm font-bold">Website Owner · Full operational control</span></div>':'')+renderOperations(currentUser,url);
      const fullHtml = renderLayout(currentUser.owner?'Owner Operations Center':'Superadmin Operations Center', bodyHtml, pathname, currentUser);
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(fullHtml);
      return;
    }

    if (pathname === '/admin/print') {
      if(!currentUser||currentUser.role!=='admin'){res.writeHead(403);res.end('Super Distributor privilege required.');return;}
      const html=renderPrintBatch(url);
      res.writeHead(html?200:404,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store'});res.end(html||'QR batch not found.');return;
    }

    // 12. 404 Not Found Page
    const notFoundHtml = renderLayout('404 Page Not Found', `
      <div class="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <div class="w-16 h-16 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center text-2xl font-bold mb-4">404</div>
        <h1 class="text-2xl font-black text-slate-900 dark:text-white mb-2">Page Not Found</h1>
        <p class="text-xs text-slate-500 max-w-sm mb-6">The page or vehicle QR link you requested could not be located.</p>
        <a href="/" class="px-5 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition">
          Return to LIFE-LINK Home
        </a>
      </div>
    `, pathname, currentUser);

    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(notFoundHtml);

  } catch (err: any) {
    console.error('Unhandled server error:', err);
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Internal Server Error: ' + err.message);
  }
}

export default handleRequest;

function escapeRecord(value:any):any {
  if(typeof value==='string')return esc(value);
  if(Array.isArray(value))return value.map(escapeRecord);
  if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,escapeRecord(v)]));
  return value;
}

