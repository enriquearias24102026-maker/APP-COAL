/**
 * Antigravity Dashboard Logic
 * Handles metrics, tables, charts and filtering.
 */

// Date formatting utility (DD/MM/YYYY)
function formatDateDMY(dateObj) {
    const d = String(dateObj.getDate()).padStart(2, '0');
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const y = dateObj.getFullYear();
    return `${d}/${m}/${y}`;
}

// Mock Data - In a real app, this would come from Firestore
const buyersData = [
    { id: 1, name: "Sinopec Group", country: "China", type: "Térmico", volume: 150000, port: "Qingdao", frequency: "Mensual", date: "01/03/2026", companyEmail: "trade@sinopec.com", repName: "Li Wei Chen", repEmail: "liwei.chen@sinopec.com", repPhone: "+86 10 5996 0028", repCountry: "China" },
    { id: 2, name: "Iberdrola", country: "España", type: "Térmico", volume: 45000, port: "Bilbao", frequency: "Trimestral", date: "05/03/2026", companyEmail: "compras@iberdrola.es", repName: "María García Fernández", repEmail: "mgarcia@iberdrola.es", repPhone: "+34 944 151 411", repCountry: "España" },
    { id: 3, name: "ArcelorMittal", country: "India", type: "Metalúrgico", volume: 200000, port: "Mundra", frequency: "Quincenal", date: "10/03/2026", companyEmail: "procurement@arcelormittal.in", repName: "Rajesh Kumar Patel", repEmail: "rkpatel@arcelormittal.in", repPhone: "+91 22 6658 1100", repCountry: "India" },
    { id: 4, name: "Nippon Steel", country: "Japón", type: "Metalúrgico", volume: 120000, port: "Osaka", frequency: "Mensual", date: "12/03/2026", companyEmail: "trading@nipponsteel.jp", repName: "Takeshi Yamamoto", repEmail: "t.yamamoto@nipponsteel.jp", repPhone: "+81 3 6867 4111", repCountry: "Japón" },
    { id: 5, name: "Enel SpA", country: "Italia", type: "Térmico", volume: 60000, port: "Genoa", frequency: "Trimestral", date: "15/03/2026", companyEmail: "acquisti@enel.it", repName: "Marco Rossi Bianchi", repEmail: "mrossi@enel.it", repPhone: "+39 06 8305 1", repCountry: "Italia" },
    { id: 6, name: "Tata Steel", country: "India", type: "Metalúrgico", volume: 85000, port: "Paradip", frequency: "Mensual", date: "18/03/2026", companyEmail: "sourcing@tatasteel.com", repName: "Amit Sharma Gupta", repEmail: "asharma@tatasteel.com", repPhone: "+91 657 665 5100", repCountry: "India" },
    { id: 7, name: "JERA Co.", country: "Japón", type: "Térmico", volume: 300000, port: "Tokyo", frequency: "Semanal", date: "20/03/2026", companyEmail: "fuel@jera.co.jp", repName: "Kenji Tanaka Sato", repEmail: "ktanaka@jera.co.jp", repPhone: "+81 3 5166 9000", repCountry: "Japón" },
    { id: 8, name: "Posco", country: "Corea del Sur", type: "Metalúrgico", volume: 55000, port: "Gwangyang", frequency: "Trimestral", date: "25/03/2026", companyEmail: "rawmaterials@posco.co.kr", repName: "Kim Sung-hoon", repEmail: "kshoon@posco.co.kr", repPhone: "+82 54 220 0114", repCountry: "Corea del Sur" }
];

// Configuration
const STRATEGIC_THRESHOLD = 100000;

// Shipments mock data
const shipmentsData = [
    { id: 'EMB-001', client: 'Sinopec Group', origin: 'Puerto Bolívar', destination: 'Qingdao', volume: 75000, departureDate: '01/04/2026', eta: '28/04/2026', status: 'En Tránsito' },
    { id: 'EMB-002', client: 'ArcelorMittal', origin: 'Santa Marta', destination: 'Mundra', volume: 100000, departureDate: '28/03/2026', eta: '22/04/2026', status: 'En Tránsito' },
    { id: 'EMB-003', client: 'JERA Co.', origin: 'Puerto Bolívar', destination: 'Tokyo', volume: 150000, departureDate: '20/03/2026', eta: '15/04/2026', status: 'En Tránsito' },
    { id: 'EMB-004', client: 'Nippon Steel', origin: 'Barranquilla', destination: 'Osaka', volume: 60000, departureDate: '10/03/2026', eta: '05/04/2026', status: 'Entregado' },
    { id: 'EMB-005', client: 'Posco', origin: 'Santa Marta', destination: 'Gwangyang', volume: 55000, departureDate: '15/03/2026', eta: '08/04/2026', status: 'Entregado' },
    { id: 'EMB-006', client: 'Tata Steel', origin: 'Puerto Bolívar', destination: 'Paradip', volume: 85000, departureDate: '05/04/2026', eta: '30/04/2026', status: 'En Puerto' }
];

// Quotes mock data
const quotesData = [
    { id: 1, date: '01/04/2026', client: 'Sinopec Group', product: 'Térmico', volume: 150000, price: 120, validity: '30/04/2026', status: 'Pendiente' },
    { id: 2, date: '28/03/2026', client: 'ArcelorMittal', product: 'Metalúrgico', volume: 200000, price: 135, validity: '15/04/2026', status: 'Aprobada' },
    { id: 3, date: '25/03/2026', client: 'JERA Co.', product: 'Térmico', volume: 300000, price: 115, validity: '20/04/2026', status: 'Aprobada' },
    { id: 4, date: '05/04/2026', client: 'Enel SpA', product: 'Térmico', volume: 60000, price: 118, validity: '05/05/2026', status: 'Pendiente' },
    { id: 5, date: '20/03/2026', client: 'Iberdrola', product: 'Térmico', volume: 45000, price: 122, validity: '10/04/2026', status: 'Rechazada' },
    { id: 6, date: '08/04/2026', client: 'Nippon Steel', product: 'Metalúrgico', volume: 120000, price: 140, validity: '08/05/2026', status: 'Pendiente' }
];

// Staff mock data
const staffData = [
    { id: 1, name: 'Carlos Mendoza', position: 'Gerente de Operaciones', dept: 'Operaciones', email: 'cmendoza@antigravity.com', joinDate: '15/01/2024', exitDate: '', status: 'Activo' },
    { id: 2, name: 'Ana María López', position: 'Trader Senior', dept: 'Comercial', email: 'alopez@antigravity.com', joinDate: '03/03/2024', exitDate: '', status: 'Activo' },
    { id: 3, name: 'Roberto Silva', position: 'Coordinador Logístico', dept: 'Logística', email: 'rsilva@antigravity.com', joinDate: '22/06/2024', exitDate: '15/02/2026', status: 'Vacante' },
    { id: 4, name: 'Valentina Torres', position: 'Analista Financiero', dept: 'Finanzas', email: 'vtorres@antigravity.com', joinDate: '10/09/2024', exitDate: '', status: 'Activo' },
    { id: 5, name: 'Diego Ramírez', position: 'Analista Comercial', dept: 'Comercial', email: 'dramirez@antigravity.com', joinDate: '05/01/2025', exitDate: '', status: 'Activo' },
    { id: 6, name: 'Lucía Fernández', position: 'Asistente Administrativo', dept: 'Administración', email: 'lfernandez@antigravity.com', joinDate: '18/03/2025', exitDate: '', status: 'Activo' }
];

document.addEventListener('DOMContentLoaded', () => {
    initDashboard();
    initSimulator();
    initModules();
    setupNavigation();
});

// ===== INTERNATIONALIZATION (i18n) =====
let currentLang = 'es';

function applyLanguage(lang) {
    if (!translations || !translations[lang]) return;
    currentLang = lang;
    const t = translations[lang];

    // Helper shortcuts
    const el    = id  => document.getElementById(id);
    const qs    = sel => document.querySelector(sel);
    const qsa   = sel => document.querySelectorAll(sel);
    const txt   = (id, v)  => { const e = el(id);  if (e) e.textContent = v; };
    const html  = (id, v)  => { const e = el(id);  if (e) e.innerHTML   = v; };
    const qtxt  = (sel, v) => { const e = qs(sel); if (e) e.textContent = v; };
    const qhtml = (sel, v) => { const e = qs(sel); if (e) e.innerHTML   = v; };
    const attr  = (id, a, v) => { const e = el(id); if (e) e.setAttribute(a, v); };
    const ths   = (tableId, arr) => {
        const cells = qsa(`#${tableId} thead th`);
        arr.forEach((v, i) => { if (cells[i]) cells[i].textContent = v; });
    };

    // ── 0. data-i18n attribute scanner (NEW - fast, reliable) ──
    try {
        qsa('[data-i18n]').forEach(e => { const k = e.getAttribute('data-i18n'); if (t[k] !== undefined) e.textContent = t[k]; });
        qsa('[data-i18n-html]').forEach(e => { const k = e.getAttribute('data-i18n-html'); if (t[k] !== undefined) e.innerHTML = t[k]; });
        qsa('[data-i18n-ph]').forEach(e => { const k = e.getAttribute('data-i18n-ph'); if (t[k] !== undefined) e.placeholder = t[k]; });
    } catch(scanErr) { console.warn('i18n scan error:', scanErr); }

    // ── Document language ──────────────────────────────────────
    document.documentElement.lang = lang;


    // ── Sidebar nav ───────────────────────────────────────────
    qtxt('#navDashboard span',    t.nav_dashboard);
    qtxt('#navSimulador span',    t.nav_simulator);
    qtxt('#navCompradores span',  t.nav_buyers);
    qtxt('#navLogistica span',    t.nav_logistics);
    qtxt('#navCotizaciones span', t.nav_quotes);
    qtxt('#navConfiguracion span',t.nav_config);
    qtxt('.user-role',            t.user_role);

    // ── Dashboard ─────────────────────────────────────────────
    qhtml('#dashboardView h1', t.dash_h1);
    qtxt('#dashboardView .subtitle', t.dash_sub);
    attr('searchInput', 'placeholder', t.search_ph);
    // "Nuevo Registro" button preserves icon
    const btnReg = el('btnOpenRegister');
    if (btnReg) btnReg.innerHTML = `<i data-lucide="plus"></i> ${t.btn_new_record}`;

    // Metric labels
    qtxt('.metric-icon.buyers + .metric-data .metric-label',   t.metric_buyers);
    qtxt('.metric-icon.volume + .metric-data .metric-label',   t.metric_volume);
    qtxt('.metric-icon.average + .metric-data .metric-label',  t.metric_avg);
    qtxt('.metric-icon.strategic + .metric-data .metric-label',t.metric_strategic);
    // Metric trends
    const metricCards = qsa('#dashboardView .metric-card');
    if (metricCards[0]) metricCards[0].querySelector('.metric-trend').textContent = t.trend_buyers;
    if (metricCards[1]) metricCards[1].querySelector('.metric-trend').textContent = t.trend_volume;
    if (metricCards[2]) metricCards[2].querySelector('.metric-trend').textContent = t.trend_avg;
    if (metricCards[3]) metricCards[3].querySelector('.metric-trend').textContent = t.trend_strategic;

    // Charts titles
    qtxt('#dashboardView .chart-container.large .chart-header h3', t.chart_demand);
    qtxt('#dashboardView .chart-container.small .chart-header h3', t.chart_region);
    const timeRange = el('timeRange');
    if (timeRange && timeRange.options.length >= 2) {
        timeRange.options[0].textContent = t.opt_6m;
        timeRange.options[1].textContent = t.opt_1y;
    }

    // Buyers table section header + filters
    qtxt('#buyers-table-heading', t.section_buyers_table);
    const filterBtnsD = qsa('#dashboardView .filter-btn');
    if (filterBtnsD[0]) filterBtnsD[0].textContent = t.filter_all;
    if (filterBtnsD[1]) filterBtnsD[1].textContent = t.filter_thermal;
    if (filterBtnsD[2]) filterBtnsD[2].textContent = t.filter_metal;
    ths('buyersTable', [t.th_client, t.th_product, t.th_qty, t.th_port, t.th_freq, t.th_status]);

    // ── Simulator ─────────────────────────────────────────────
    qhtml('#simulatorView h2', t.sim_h2);
    qtxt('#simulatorView .subtitle', t.sim_sub);
    const btnResetEl = qs('#simulatorView .btn-primary');
    if (btnResetEl) btnResetEl.innerHTML = `<i data-lucide="refresh-cw"></i> ${t.btn_reset}`;
    // Sim group headings
    const simGroups = qsa('.sim-group h3');
    if (simGroups[0]) simGroups[0].innerHTML = `<i data-lucide="package"></i> ${t.sim_params}`;
    if (simGroups[1]) simGroups[1].innerHTML = `<i data-lucide="trending-up"></i> ${t.sim_variations}`;
    // Sim input labels
    const simLabels = qsa('.sim-panel.inputs .input-field label');
    const simLabelKeys = ['lbl_price','lbl_cost','lbl_freight','lbl_volume','lbl_price_var','lbl_freight_var'];
    simLabels.forEach((lbl, i) => { if (simLabelKeys[i]) lbl.textContent = t[simLabelKeys[i]]; });
    qtxt('.hint', t.sim_hint);
    // Scenario cards
    const cards = qsa('.scenario-grid .scenario');
    if (cards[0]) {
        cards[0].querySelector('.card-tag').textContent = t.tag_maximize;
        cards[0].querySelector('h3').textContent = t.scenario_opt;
    }
    if (cards[1]) {
        cards[1].querySelector('.card-tag').textContent = t.tag_reference;
        cards[1].querySelector('h3').textContent = t.scenario_base;
    }
    if (cards[2]) {
        cards[2].querySelector('.card-tag').textContent = t.tag_risk;
        cards[2].querySelector('h3').textContent = t.scenario_pes;
    }
    qsa('.res-item span').forEach(s => {
        if (s.closest('#opt_margen, #base_margen, #pes_margen')) return;
        const txt2 = s.textContent.trim();
        if      (txt2.includes('Neto') || txt2.includes('Net'))   s.textContent = t.lbl_net_margin;
        else if (txt2.includes('%'))                               s.textContent = t.lbl_margin_pct;
    });
    qsa('.flow-label').forEach(fl => fl.textContent = t.lbl_flow_dist);
    qtxt('.sim-chart .chart-header h3', t.chart_margin);

    // ── Compradores view ──────────────────────────────────────
    qhtml('#compradoresView h2', t.buyers_h2);
    qtxt('#compradoresView .subtitle', t.buyers_sub);
    attr('dirSearchInput', 'placeholder', t.dir_search_ph);
    const filterDirBtns = qsa('.filter-dir-btn');
    if (filterDirBtns[0]) filterDirBtns[0].textContent = t.filter_all;
    if (filterDirBtns[1]) filterDirBtns[1].textContent = t.filter_thermal;
    if (filterDirBtns[2]) filterDirBtns[2].textContent = t.filter_metal;
    ths('directoryTable', [t.th_date, t.th_client, t.th_product, t.th_vol, t.th_port, t.th_freq, t.th_status, t.th_action]);
    // Detail panel labels
    qtxt('#buyerDetailPanel .detail-card:nth-child(1) h4', '');
    const detCard1 = qs('#buyerDetailPanel .detail-card:nth-child(1)');
    if (detCard1) detCard1.querySelector('h4').innerHTML = `<i data-lucide="briefcase"></i> ${t.detail_company}`;
    const detCard2 = qs('#buyerDetailPanel .detail-card:nth-child(2)');
    if (detCard2) detCard2.querySelector('h4').innerHTML = `<i data-lucide="user-check"></i> ${t.detail_rep}`;
    const detLabels = qsa('#buyerDetailPanel .detail-field label');
    const detKeys = ['lbl_company_name','lbl_company_email','lbl_company_country','lbl_rep_name','lbl_rep_email','lbl_rep_phone','lbl_rep_country'];
    detLabels.forEach((lbl, i) => { if (detKeys[i]) lbl.textContent = t[detKeys[i]]; });
    const btnClose = el('btnCloseDetail');
    if (btnClose) btnClose.textContent = t.btn_close_panel;
    // Re-render to update "Ver" button text
    renderBuyersDirectory(buyersData);

    // ── Logística ─────────────────────────────────────────────
    qhtml('#logisticaView h2', t.log_h2);
    qtxt('#logisticaView .subtitle', t.log_sub);
    const btnShipEl = el('btnNewShipment');
    if (btnShipEl) btnShipEl.innerHTML = `<i data-lucide="plus"></i> ${t.btn_new_shipment}`;
    const logCards = qsa('#logisticaView .metric-card');
    if (logCards[0]) {
        logCards[0].querySelector('.metric-label').textContent = t.kpi_active_ship;
        logCards[0].querySelector('.metric-trend').textContent = t.kpi_in_transit;
    }
    if (logCards[1]) {
        logCards[1].querySelector('.metric-label').textContent = t.kpi_tons;
        logCards[1].querySelector('.metric-trend').textContent = t.kpi_live;
    }
    if (logCards[2]) {
        logCards[2].querySelector('.metric-label').textContent = t.kpi_delivered;
        logCards[2].querySelector('.metric-trend').textContent = t.kpi_completed;
    }
    qtxt('#shipments-heading', t.ship_table_title);
    ths('shipmentsTable', [t.th_id, t.th_client, t.th_origin, t.th_dest, t.th_vol, t.th_departure, t.th_eta, t.th_status]);
    renderShipments();

    // ── Cotizaciones ──────────────────────────────────────────
    qhtml('#cotizacionesView h2', t.quote_h2);
    qtxt('#cotizacionesView .subtitle', t.quote_sub);
    const btnQuoteEl = el('btnNewQuote');
    if (btnQuoteEl) btnQuoteEl.innerHTML = `<i data-lucide="plus"></i> ${t.btn_new_quote}`;
    const qCards = qsa('#cotizacionesView .metric-card');
    if (qCards[0]) {
        qCards[0].querySelector('.metric-label').textContent = t.kpi_active_quotes;
        qCards[0].querySelector('.metric-trend').textContent = t.kpi_pending_lbl;
    }
    if (qCards[1]) {
        qCards[1].querySelector('.metric-label').textContent = t.kpi_approved_lbl;
        qCards[1].querySelector('.metric-trend').textContent = t.kpi_closed_lbl;
    }
    if (qCards[2]) {
        qCards[2].querySelector('.metric-label').textContent = t.kpi_total_value;
        qCards[2].querySelector('.metric-trend').textContent = t.kpi_negotiation;
    }
    qtxt('#quotes-heading', t.quote_table_title);
    const qFilterBtns = qsa('.quote-filter-btn');
    if (qFilterBtns[0]) qFilterBtns[0].firstChild.textContent = t.filter_all + ' ';
    if (qFilterBtns[1]) qFilterBtns[1].firstChild.textContent = t.filter_pending + ' ';
    if (qFilterBtns[2]) qFilterBtns[2].firstChild.textContent = t.filter_approved + ' ';
    if (qFilterBtns[3]) qFilterBtns[3].firstChild.textContent = t.filter_rejected + ' ';
    ths('quotesTable', [t.th_date2, t.th_client, t.th_product, t.th_vol, t.th_price, t.th_total, t.th_validity, t.th_status]);
    // FIX: safe currentQuoteFilter — prevents ReferenceError crashing the rest of the function
    try {
        const qf = (typeof currentQuoteFilter !== 'undefined') ? currentQuoteFilter : 'todos';
        renderQuotes(qf);
    } catch(e) {}

    // ── Configuración ─────────────────────────────────────────
    qhtml('#configuracionView h2', t.cfg_h2);
    qtxt('#configuracionView .subtitle', t.cfg_sub);
    // Language card itself
    txt('langCardTitle', t.cfg_lang_title);
    txt('langCardSub',   t.cfg_lang_sub);
    // Profile card
    const cfgCards = qsa('#configuracionView .config-card');
    const profileCard = Array.from(cfgCards).find(c => c.querySelector('#cfg_name'));
    if (profileCard) {
        profileCard.querySelector('h3').innerHTML = `<i data-lucide="user"></i> ${t.cfg_profile_title}`;
        const pLabels = profileCard.querySelectorAll('.input-field label');
        if (pLabels[0]) pLabels[0].textContent = t.lbl_full_name;
        if (pLabels[1]) pLabels[1].textContent = t.lbl_email;
        if (pLabels[2]) pLabels[2].textContent = t.lbl_role;
        const btnSaveProf = el('btnSaveProfile');
        if (btnSaveProf) btnSaveProf.textContent = t.btn_save_profile;
    }
    // Prefs card
    const prefsCard = Array.from(cfgCards).find(c => c.querySelector('#cfg_darkmode'));
    if (prefsCard) {
        prefsCard.querySelector('h3').innerHTML = `<i data-lucide="sliders"></i> ${t.cfg_prefs_title}`;
        const toggleRows = prefsCard.querySelectorAll('.toggle-row span:first-child');
        if (toggleRows[0]) toggleRows[0].textContent = t.toggle_dark;
        if (toggleRows[1]) toggleRows[1].textContent = t.toggle_notif;
        if (toggleRows[2]) toggleRows[2].textContent = t.toggle_price;
        const prefLabels = prefsCard.querySelectorAll('.input-field label');
        if (prefLabels[0]) prefLabels[0].textContent = t.lbl_currency;
        if (prefLabels[1]) prefLabels[1].textContent = t.lbl_threshold;
        const btnSavePref = el('btnSavePrefs');
        if (btnSavePref) btnSavePref.textContent = t.btn_save_prefs;
    }
    // Integrations card
    const intCard = Array.from(cfgCards).find(c => c.querySelector('.integrations-grid'));
    if (intCard) {
        intCard.querySelector('h3').innerHTML = `<i data-lucide="plug"></i> ${t.cfg_integrations_title}`;
        const intItems = intCard.querySelectorAll('.integration-item');
        const intKeys = [
            [t.int_firebase, t.int_firebase_sub],
            [t.int_marine,   t.int_marine_sub],
            [t.int_sheets,   t.int_sheets_sub],
            [t.int_cloudflare, t.int_cloudflare_sub]
        ];
        intItems.forEach((item, i) => {
            if (intKeys[i]) {
                const strongEl = item.querySelector('strong');
                if (strongEl) strongEl.textContent = intKeys[i][0];
                const mutedEl = item.querySelector('.text-muted');
                if (mutedEl) mutedEl.textContent = intKeys[i][1];
                const badge = item.querySelector('.status-badge');
                if (badge) {
                    if (badge.classList.contains('activo')) {
                        badge.textContent = t.int_active || 'Activo';
                    } else {
                        badge.textContent = t.int_pending || 'Pendiente';
                    }
                }
            }
        });
    }
    // Staff card
    const staffCard = Array.from(cfgCards).find(c => c.querySelector('#staffTable'));
    if (staffCard) {
        staffCard.querySelector('.staff-header h3').innerHTML = `<i data-lucide="users"></i> ${t.cfg_staff_title}`;
        const btnNewStaffEl = el('btnNewStaff');
        if (btnNewStaffEl) btnNewStaffEl.innerHTML = `<i data-lucide="user-plus"></i> ${t.btn_new_staff}`;
        ths('staffTable', [t.lbl_full_name, t.th_position, t.th_dept, t.lbl_email, t.th_join, t.th_exit, t.th_status, t.th_action]);
    }
    renderStaff();

    // ── Modals ────────────────────────────────────────────────
    // Buyer modal
    const buyerModalH2 = qs('#registrationModal .modal-header h2');
    if (buyerModalH2) buyerModalH2.innerHTML = `<i data-lucide="user-plus"></i> ${t.modal_buyer_title}`;
    const bLabels = qsa('#registrationForm .input-field label');
    const bLabelKeys = ['lbl_client_name','lbl_client_country','lbl_product_type','lbl_monthly_vol','lbl_main_port','lbl_freq'];
    bLabels.forEach((lbl, i) => { if (bLabelKeys[i]) lbl.textContent = t[bLabelKeys[i]]; });
    const btnCancelBuyer = el('btnCancelRegister');
    if (btnCancelBuyer) btnCancelBuyer.textContent = t.btn_cancel;
    const btnSubmitBuyer = qs('#registrationForm button[type="submit"]');
    if (btnSubmitBuyer) btnSubmitBuyer.textContent = t.btn_register_buyer;
    // Staff modal
    const staffModalH2 = qs('#staffModal .modal-header h2');
    if (staffModalH2) staffModalH2.innerHTML = `<i data-lucide="user-plus"></i> ${t.modal_staff_title}`;
    const btnCancelStaff = el('btnCancelStaff');
    if (btnCancelStaff) btnCancelStaff.textContent = t.btn_cancel;
    const btnSubmitStaff = qs('#staffForm button[type="submit"]');
    if (btnSubmitStaff) btnSubmitStaff.textContent = t.btn_register_staff;

    // ── Language buttons: update active state ─────────────────
    qsa('.lang-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
    });

    // ── Re-render tables (all safe) ──────────────────────────
    try { renderTable(buyersData); }          catch(e) {}
    try { updateMetrics(buyersData); }         catch(e) {}
    try { renderStaff(); }                     catch(e) {}

    // ── Refresh Lucide icons ──────────────────────────────────
    if (window.lucide) lucide.createIcons();
}


function initDashboard() {
    updateMetrics(buyersData);
    renderTable(buyersData);
    // Only init charts if they don't exist, otherwise update them would be better, 
    // but for simplicity in this mock, we re-init or update.
    initCharts(buyersData); 
    setupEventListeners();
    setupRegistration();
}

function updateMetrics(data) {
    const totalBuyers = data.length;
    const totalVolume = data.reduce((sum, item) => sum + item.volume, 0);
    const avgVolume = data.length > 0 ? (totalVolume / data.length).toFixed(0) : 0;
    const strategicCount = data.filter(item => item.volume >= STRATEGIC_THRESHOLD).length;

    document.getElementById('totalBuyers').textContent = totalBuyers;
    document.getElementById('totalVolume').textContent = totalVolume.toLocaleString() + " MT";
    document.getElementById('avgVolume').textContent = parseInt(avgVolume).toLocaleString() + " MT";
    document.getElementById('strategicClients').textContent = strategicCount;
}

function renderTable(data) {
    const tableBody = document.getElementById('buyersTableBody');
    if (!tableBody) return;
    tableBody.innerHTML = '';

    data.forEach(client => {
        const isStrategic = client.volume >= STRATEGIC_THRESHOLD;
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>
                <div style="display: flex; flex-direction: column;">
                    <span style="font-weight: 600;">${client.name}</span>
                    <span style="font-size: 0.75rem; color: #6b7280;">${client.country}</span>
                </div>
            </td>
            <td>${client.type}</td>
            <td style="font-weight: 600;">${client.volume.toLocaleString()}</td>
            <td>${client.port}</td>
            <td>${client.frequency}</td>
            <td>
                ${isStrategic ? '<span class="strategic-badge">Estratégico</span>' : '<span class="standard-badge">Estándar</span>'}
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function renderBuyersDirectory(data) {
    const tableBody = document.getElementById('directoryTableBody');
    if (!tableBody) return;
    tableBody.innerHTML = '';

    data.forEach(client => {
        const isStrategic = client.volume >= STRATEGIC_THRESHOLD;
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>${client.date}</td>
            <td>
                <div style="display: flex; flex-direction: column;">
                    <span style="font-weight: 600;">${client.name}</span>
                    <span style="font-size: 0.75rem; color: #6b7280;">${client.country}</span>
                </div>
            </td>
            <td>${client.type}</td>
            <td style="font-weight: 600;">${client.volume.toLocaleString()}</td>
            <td>${client.port}</td>
            <td>${client.frequency}</td>
            <td>
                ${isStrategic ? '<span class="strategic-badge">Estratégico</span>' : '<span class="standard-badge">Estándar</span>'}
            </td>
            <td><button class="btn-view-buyer" data-buyer-id="${client.id}">Ver</button></td>
        `;
        tableBody.appendChild(row);
    });

    // Attach click events to "Ver" buttons
    tableBody.querySelectorAll('.btn-view-buyer').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = parseInt(btn.getAttribute('data-buyer-id'));
            openBuyerDetail(id);
        });
    });
}

let currentDetailBuyerId = null;

function openBuyerDetail(id) {
    const buyer = buyersData.find(b => b.id === id);
    if (!buyer) return;

    currentDetailBuyerId = id;
    const panel = document.getElementById('buyerDetailPanel');
    if (!panel) return;

    // Populate fields
    document.getElementById('detailCompanyTitle').textContent = buyer.name;
    document.getElementById('det_companyName').textContent = buyer.name;
    document.getElementById('det_companyEmail').textContent = buyer.companyEmail || '—';
    document.getElementById('det_companyCountry').textContent = buyer.country;
    document.getElementById('det_repName').textContent = buyer.repName || '—';
    document.getElementById('det_repEmail').textContent = buyer.repEmail || '—';
    document.getElementById('det_repPhone').textContent = buyer.repPhone || '—';
    document.getElementById('det_repCountry').textContent = buyer.repCountry || '—';

    // Show panel with animation
    panel.classList.remove('hidden');
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });

    // Refresh icons and setup edit buttons
    if (window.lucide) lucide.createIcons();
    setupBuyerEditButtons();
}

function setupBuyerDetailPanel() {
    const btnClose = document.getElementById('btnCloseDetail');
    if (btnClose) {
        btnClose.addEventListener('click', () => {
            const panel = document.getElementById('buyerDetailPanel');
            if (panel) panel.classList.add('hidden');
            currentDetailBuyerId = null;
        });
    }
}

function setupBuyerEditButtons() {
    const panel = document.getElementById('buyerDetailPanel');
    if (!panel) return;

    panel.querySelectorAll('.btn-edit-field').forEach(btn => {
        // Remove old listeners by cloning
        const newBtn = btn.cloneNode(true);
        btn.parentNode.replaceChild(newBtn, btn);

        newBtn.addEventListener('click', () => {
            const field = newBtn.getAttribute('data-field');
            const row = newBtn.closest('.editable-row');
            const valueSpan = row.querySelector('.field-value');
            const currentValue = valueSpan.textContent;

            // Replace value with input
            const input = document.createElement('input');
            input.type = 'text';
            input.className = 'inline-edit-input';
            input.value = currentValue === '—' ? '' : currentValue;

            const saveBtn = document.createElement('button');
            saveBtn.className = 'btn-save-inline';
            saveBtn.textContent = 'Guardar';

            // Hide original content
            valueSpan.style.display = 'none';
            newBtn.style.display = 'none';

            row.appendChild(input);
            row.appendChild(saveBtn);
            input.focus();

            const saveEdit = () => {
                const newValue = input.value.trim();
                if (newValue && currentDetailBuyerId) {
                    const buyer = buyersData.find(b => b.id === currentDetailBuyerId);
                    if (buyer) {
                        buyer[field] = newValue;
                        valueSpan.textContent = newValue;
                        // Update title if company name changed
                        if (field === 'name') {
                            document.getElementById('detailCompanyTitle').textContent = newValue;
                            renderBuyersDirectory(buyersData);
                            renderTable(buyersData);
                            updateMetrics(buyersData);
                        }
                        showToast('Campo actualizado: ' + newValue);
                    }
                }
                // Restore original layout
                valueSpan.style.display = '';
                newBtn.style.display = '';
                input.remove();
                saveBtn.remove();
            };

            saveBtn.addEventListener('click', saveEdit);
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') saveEdit();
                if (e.key === 'Escape') {
                    valueSpan.style.display = '';
                    newBtn.style.display = '';
                    input.remove();
                    saveBtn.remove();
                }
            });
        });
    });
}

function initCharts(data) {
    // Demand data sets
    const demandDataSets = {
        '6m': {
            labels: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio'],
            data: [450000, 520000, 480000, 610000, 590000, 750000]
        },
        '1y': {
            labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
            data: [320000, 380000, 450000, 520000, 480000, 610000, 590000, 750000, 680000, 820000, 790000, 950000]
        }
    };

    // 1. Demand Chart (Line)
    const demandCtx = document.getElementById('demandChart').getContext('2d');
    let demandChart = new Chart(demandCtx, {
        type: 'line',
        data: {
            labels: demandDataSets['6m'].labels,
            datasets: [{
                label: 'Demanda Proyectada (MT)',
                data: demandDataSets['6m'].data,
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#10b981',
                pointRadius: 4,
                pointHoverRadius: 7
            }]
        },
        options: {
            responsive: true,
            animation: { duration: 800, easing: 'easeInOutQuart' },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: '#15171e',
                    titleColor: '#9ca3af',
                    bodyColor: '#fff',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: false,
                    callbacks: {
                        label: (ctx) => `Demanda: ${ctx.parsed.y.toLocaleString()} MT`
                    }
                }
            },
            scales: {
                y: {
                    grid: { color: '#262a33' },
                    ticks: {
                        color: '#9ca3af',
                        callback: (v) => (v / 1000).toFixed(0) + 'k'
                    }
                },
                x: { grid: { display: false }, ticks: { color: '#9ca3af' } }
            }
        }
    });

    // Time range selector listener
    const timeRange = document.getElementById('timeRange');
    if (timeRange) {
        timeRange.addEventListener('change', (e) => {
            const key = e.target.value;
            const dataset = demandDataSets[key];
            if (dataset && demandChart) {
                demandChart.data.labels = dataset.labels;
                demandChart.data.datasets[0].data = dataset.data;
                demandChart.update();
            }
        });
    }

    // 2. Region Chart (Doughnut)
    const regions = {};
    data.forEach(c => {
        regions[c.country] = (regions[c.country] || 0) + c.volume;
    });

    const regionCtx = document.getElementById('regionChart').getContext('2d');
    new Chart(regionCtx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(regions),
            datasets: [{
                data: Object.values(regions),
                backgroundColor: [
                    '#10b981', '#3b82f6', '#f59e0b', '#a78bfa', '#ef4444'
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: '#9ca3af', usePointStyle: true, padding: 20 }
                }
            },
            cutout: '70%'
        }
    });
}

function setupEventListeners() {
    // Search functionality - Dashboard
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            const filtered = buyersData.filter(c => 
                c.name.toLowerCase().includes(term) || 
                c.country.toLowerCase().includes(term) ||
                c.port.toLowerCase().includes(term)
            );
            renderTable(filtered);
        });
    }

    // Search functionality - Directory
    const dirSearchInput = document.getElementById('dirSearchInput');
    if (dirSearchInput) {
        dirSearchInput.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            const filtered = buyersData.filter(c => 
                c.name.toLowerCase().includes(term) || 
                c.country.toLowerCase().includes(term) ||
                c.port.toLowerCase().includes(term)
            );
            renderBuyersDirectory(filtered);
        });
    }

    // Filter buttons - Dashboard
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const filterType = btn.textContent;
            let filtered = buyersData;
            
            if (filterType === 'Térmico') {
                filtered = buyersData.filter(c => c.type === 'Térmico');
            } else if (filterType === 'Metalúrgico') {
                filtered = buyersData.filter(c => c.type === 'Metalúrgico');
            }
            
            renderTable(filtered);
        });
    });

    // Filter buttons - Directory
    const filterDirBtns = document.querySelectorAll('.filter-dir-btn');
    filterDirBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterDirBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const filterType = btn.getAttribute('data-type');
            let filtered = buyersData;
            
            if (filterType === 'Térmico') {
                filtered = buyersData.filter(c => c.type === 'Térmico');
            } else if (filterType === 'Metalúrgico') {
                filtered = buyersData.filter(c => c.type === 'Metalúrgico');
            }
            
            renderBuyersDirectory(filtered);
        });
    });
}

// --- SIMULATOR LOGIC ---

let scenarioChart = null;

function initSimulator() {
    registerSimListeners();
    simular(); // Initial run
}

function registerSimListeners() {
    const inputs = [
        'sim_precio', 'sim_costo', 'sim_flete', 'sim_volumen',
        'sim_precioVar', 'sim_fleteVar'
    ];
    
    inputs.forEach(id => {
        document.getElementById(id).addEventListener('input', simular);
    });
}

function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const views = {
        'navDashboard': 'dashboardView',
        'navSimulador': 'simulatorView',
        'navCompradores': 'compradoresView',
        'navLogistica': 'logisticaView',
        'navCotizaciones': 'cotizacionesView',
        'navConfiguracion': 'configuracionView',
        'navAyuda': 'ayudaView'
    };

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const viewId = views[item.id];
            if (viewId) setActiveView(item.id, viewId);
        });
    });

    function setActiveView(navId, viewId) {
        // Update Sidebar
        navItems.forEach(item => item.classList.remove('active'));
        document.getElementById(navId).classList.add('active');
        
        // Update Views
        Object.values(views).forEach(id => {
            const el = document.getElementById(id);
            if (el) el.classList.add('hidden');
        });
        
        const targetView = document.getElementById(viewId);
        if (targetView) targetView.classList.remove('hidden');

        // Logic-specific initializations
        if (viewId === 'simulatorView') {
            simular(); 
        } else if (viewId === 'compradoresView') {
            renderBuyersDirectory(buyersData);
        } else if (viewId === 'dashboardView') {
            renderTable(buyersData);
            updateMetrics(buyersData);
        } else if (viewId === 'logisticaView') {
            renderShipments();
        } else if (viewId === 'cotizacionesView') {
            renderQuotes();
        } else if (viewId === 'configuracionView') {
            renderStaff();
        }
        
        // Refresh icons
        if (window.lucide) lucide.createIcons();
    }
}

// ===== HELP SECTION FUNCTIONS =====

function toggleHelpCard(header) {
    const card = header.parentElement;
    const isOpen = card.classList.contains('open');
    card.classList.toggle('open', !isOpen);
    const chevron = header.querySelector('.help-chevron');
    if (chevron) chevron.setAttribute('data-lucide', isOpen ? 'chevron-down' : 'chevron-up');
    if (window.lucide) lucide.createIcons();
}

function openHelpSection(id) {
    const card = document.getElementById(id);
    if (card) {
        card.classList.add('open');
        const chevron = card.querySelector('.help-chevron');
        if (chevron) chevron.setAttribute('data-lucide', 'chevron-up');
        if (window.lucide) lucide.createIcons();
        setTimeout(() => card.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    }
    return false;
}

function exportManualPDF() {
    // Open all sections so all content is visible in the PDF
    document.querySelectorAll('.help-card').forEach(c => {
        c.classList.add('open');
        const ch = c.querySelector('.help-chevron');
        if (ch) ch.setAttribute('data-lucide', 'chevron-up');
    });
    if (window.lucide) lucide.createIcons();
    // Give icons a moment to render, then print
    setTimeout(() => window.print(), 300);
}


function setupRegistration() {
    const modal = document.getElementById('registrationModal');

    const btnOpen = document.getElementById('btnOpenRegister');
    const btnClose = document.getElementById('btnCloseRegister');
    const btnCancel = document.getElementById('btnCancelRegister');
    const form = document.getElementById('registrationForm');

    const toggleModal = (show) => {
        if (show) modal.classList.remove('hidden');
        else modal.classList.add('hidden');
    };

    btnOpen.addEventListener('click', () => toggleModal(true));
    btnClose.addEventListener('click', () => toggleModal(false));
    btnCancel.addEventListener('click', () => toggleModal(false));

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const newBuyer = {
            id: buyersData.length + 1,
            name: document.getElementById('reg_name').value,
            country: document.getElementById('reg_country').value,
            type: document.getElementById('reg_type').value,
            volume: parseInt(document.getElementById('reg_volume').value),
            port: document.getElementById('reg_port').value,
            frequency: document.getElementById('reg_frequency').value,
            date: formatDateDMY(new Date()), // Auto capture date DD/MM/YYYY
            companyEmail: '',
            repName: '',
            repEmail: '',
            repPhone: '',
            repCountry: document.getElementById('reg_country').value
        };

        // Add to data
        buyersData.push(newBuyer);
        
        // Refresh UI
        updateMetrics(buyersData);
        renderTable(buyersData);
        renderBuyersDirectory(buyersData);
        
        // Close modal and reset
        toggleModal(false);
        form.reset();
        
        // Visual feedback
        console.log('Nuevo comprador registrado:', newBuyer);
    } );
}

function calcular(precio, costo, flete, volumen) {
    let ingreso = precio * volumen;
    let costoTotal = (costo + flete) * volumen;
    let margen = ingreso - costoTotal;
    let margenPct = (margen / ingreso) * 100;

    return { ingreso, costoTotal, margen, margenPct };
}

function simular() {
    const precio = parseFloat(document.getElementById("sim_precio").value) || 0;
    const costo = parseFloat(document.getElementById("sim_costo").value) || 0;
    const flete = parseFloat(document.getElementById("sim_flete").value) || 0;
    const volumen = parseFloat(document.getElementById("sim_volumen").value) || 0;

    const precioVar = (parseFloat(document.getElementById("sim_precioVar").value) || 0) / 100;
    const fleteVar = (parseFloat(document.getElementById("sim_fleteVar").value) || 0) / 100;

    // Scenarios
    const base = calcular(precio, costo, flete, volumen);
    // Optimista: Precio sube, Flete baja
    const optimista = calcular(precio * (1 + Math.abs(precioVar)), costo, flete * (1 - Math.abs(fleteVar)), volumen);
    // Pesimista: Precio baja (o usa var original), Flete sube
    const pesimista = calcular(precio * (1 + precioVar), costo, flete * (1 + fleteVar), volumen);

    // Update UI with animation
    updateScenarioUI('base', base);
    updateScenarioUI('opt', optimista);
    updateScenarioUI('pes', pesimista);

    // Update Chart
    renderScenarioChart(optimista.margen, base.margen, pesimista.margen);
}

function updateScenarioUI(prefix, data) {
    const margenEl = document.getElementById(`${prefix}_margen`);
    const pctEl = document.getElementById(`${prefix}_pct`);
    
    // Counter animation for large numbers
    animateValue(margenEl, data.margen);
    pctEl.textContent = `${data.margenPct.toFixed(2)}%`;
    
    // Color coding margin pct
    if (data.margenPct > 20) pctEl.style.color = '#10b981';
    else if (data.margenPct > 5) pctEl.style.color = '#3b82f6';
    else pctEl.style.color = '#f59e0b';

    // Flow Breakdown
    const flowEl = document.getElementById(`${prefix}_flow`);
    const m = data.margen;
    flowEl.innerHTML = `
        <div class="flow-item anticipo">
            <span class="flow-label-item"><span class="flow-dot"></span> Anticipo (20%)</span>
            <span class="flow-value">$${(m * 0.2).toLocaleString(undefined, {maximumFractionDigits:0})}</span>
        </div>
        <div class="flow-item mitad">
            <span class="flow-label-item"><span class="flow-dot"></span> Mitad (50%)</span>
            <span class="flow-value">$${(m * 0.5).toLocaleString(undefined, {maximumFractionDigits:0})}</span>
        </div>
        <div class="flow-item final">
            <span class="flow-label-item"><span class="flow-dot"></span> Final (30%)</span>
            <span class="flow-value">$${(m * 0.3).toLocaleString(undefined, {maximumFractionDigits:0})}</span>
        </div>
    `;
}

function animateValue(obj, end) {
    let start = parseFloat(obj.textContent.replace(/[$,]/g, '')) || 0;
    if (isNaN(start)) start = 0;
    
    const duration = 800;
    let startTimestamp = null;
    
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const current = Math.floor(progress * (end - start) + start);
        obj.textContent = `$${current.toLocaleString()}`;
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

function renderScenarioChart(opt, base, pes) {
    const ctx = document.getElementById('scenarioChart').getContext('2d');
    
    if (scenarioChart) {
        scenarioChart.data.datasets[0].data = [opt, base, pes];
        scenarioChart.update();
        return;
    }

    scenarioChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Optimista', 'Base', 'Pesimista'],
            datasets: [{
                label: 'Margen Proyectado ($)',
                data: [opt, base, pes],
                backgroundColor: [
                    'rgba(16, 185, 129, 0.8)', 
                    'rgba(59, 130, 246, 0.8)', 
                    'rgba(245, 158, 11, 0.8)'
                ],
                borderColor: ['#10b981', '#3b82f6', '#f59e0b'],
                borderWidth: 1,
                borderRadius: 12,
                hoverBackgroundColor: ['#10b981', '#3b82f6', '#f59e0b']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: '#15171e',
                    titleColor: '#9ca3af',
                    bodyColor: '#fff',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: false,
                    callbacks: {
                        label: (context) => `Margen: $${context.parsed.y.toLocaleString()}`
                    }
                }
            },
            scales: {
                y: { 
                    beginAtZero: true,
                    grid: { color: 'rgba(255, 255, 255, 0.05)', drawBorder: false },
                    ticks: { color: '#6b7280', font: { size: 10 }, callback: (value) => '$' + (value/1000) + 'k' } 
                },
                x: { 
                    grid: { display: false },
                    ticks: { color: '#9ca3af', font: { weight: '600' } } 
                }
            }
        }
    });
}

function resetSim() {
    document.getElementById("sim_precio").value = 120;
    document.getElementById("sim_costo").value = 65;
    document.getElementById("sim_flete").value = 25;
    document.getElementById("sim_volumen").value = 50000;
    document.getElementById("sim_precioVar").value = -10;
    document.getElementById("sim_fleteVar").value = 20;
    simular();
}


// Preparation for Firebase (Future CRM)
/*
async function fetchFromFirestore() {
    const querySnapshot = await getDocs(collection(db, "buyers"));
    const data = [];
    querySnapshot.forEach((doc) => {
        data.push({ id: doc.id, ...doc.data() });
    });
    return data;
}
*/

// ===== MODULE INITIALIZATION =====
function initModules() {
    setupShipments();
    setupQuotes();
    setupConfig();
    setupStaff();
    setupBuyerDetailPanel();
}

// ===== LOGISTICS MODULE =====
function renderShipments() {
    const tbody = document.getElementById('shipmentsTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    shipmentsData.forEach(s => {
        const statusClass = s.status === 'En Tránsito' ? 'transito' : s.status === 'Entregado' ? 'entregado' : 'pending';
        const row = document.createElement('tr');
        row.innerHTML = `
            <td style="font-weight:700; color: var(--primary);">${s.id}</td>
            <td style="font-weight:600;">${s.client}</td>
            <td>${s.origin}</td>
            <td>${s.destination}</td>
            <td style="font-weight:600;">${s.volume.toLocaleString()} MT</td>
            <td>${s.departureDate}</td>
            <td>${s.eta}</td>
            <td><span class="status-badge ${statusClass}">${s.status}</span></td>
        `;
        tbody.appendChild(row);
    });

    // Update KPIs
    const active = shipmentsData.filter(s => s.status === 'En Tránsito' || s.status === 'En Puerto').length;
    const tonsActive = shipmentsData.filter(s => s.status === 'En Tránsito' || s.status === 'En Puerto').reduce((sum, s) => sum + s.volume, 0);
    const delivered = shipmentsData.filter(s => s.status === 'Entregado').length;

    document.getElementById('activeShipments').textContent = active;
    document.getElementById('tonsInTransit').textContent = tonsActive.toLocaleString() + ' MT';
    document.getElementById('deliveredMonth').textContent = delivered;
}

function setupShipments() {
    const btn = document.getElementById('btnNewShipment');
    if (!btn) return;
    btn.addEventListener('click', () => {
        const newShipment = {
            id: 'EMB-' + String(shipmentsData.length + 1).padStart(3, '0'),
            client: buyersData[Math.floor(Math.random() * buyersData.length)].name,
            origin: ['Puerto Bolívar', 'Santa Marta', 'Barranquilla'][Math.floor(Math.random() * 3)],
            destination: buyersData[Math.floor(Math.random() * buyersData.length)].port,
            volume: Math.floor(Math.random() * 100000 + 30000),
            departureDate: formatDateDMY(new Date()),
            eta: formatDateDMY(new Date(Date.now() + 25 * 86400000)),
            status: 'En Puerto'
        };
        shipmentsData.push(newShipment);
        renderShipments();
        showToast('Embarque ' + newShipment.id + ' registrado');
    });
}

// ===== QUOTES MODULE =====
function renderQuotes(filterStatus) {
    const tbody = document.getElementById('quotesTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    // Apply filter
    const filtered = (!filterStatus || filterStatus === 'Todos')
        ? quotesData
        : quotesData.filter(q => q.status === filterStatus);

    filtered.forEach(q => {
        const total = q.price * q.volume;
        const statusClass = q.status === 'Aprobada' ? 'aprobada' : q.status === 'Rechazada' ? 'rechazada' : 'pending';
        const row = document.createElement('tr');
        row.innerHTML = `
            <td style="color: var(--primary); font-weight:600;">${q.date}</td>
            <td style="font-weight:600;">${q.client}</td>
            <td>${q.product}</td>
            <td style="font-weight:600;">${q.volume.toLocaleString()} MT</td>
            <td>$${q.price}</td>
            <td style="font-weight:700;">$${total.toLocaleString()}</td>
            <td>${q.validity}</td>
            <td><span class="status-badge ${statusClass}">${q.status}</span></td>
        `;
        tbody.appendChild(row);
    });

    // Update KPIs
    const active = quotesData.filter(q => q.status === 'Pendiente').length;
    const approved = quotesData.filter(q => q.status === 'Aprobada').length;
    const totalValue = quotesData.filter(q => q.status === 'Pendiente').reduce((sum, q) => sum + (q.price * q.volume), 0);

    document.getElementById('activeQuotes').textContent = active;
    document.getElementById('approvedQuotes').textContent = approved;
    document.getElementById('totalQuoteValue').textContent = '$' + totalValue.toLocaleString();

    // Update filter counts
    const countAll = document.getElementById('countAll');
    const countPendiente = document.getElementById('countPendiente');
    const countAprobada = document.getElementById('countAprobada');
    const countRechazada = document.getElementById('countRechazada');

    if (countAll) countAll.textContent = quotesData.length;
    if (countPendiente) countPendiente.textContent = quotesData.filter(q => q.status === 'Pendiente').length;
    if (countAprobada) countAprobada.textContent = quotesData.filter(q => q.status === 'Aprobada').length;
    if (countRechazada) countRechazada.textContent = quotesData.filter(q => q.status === 'Rechazada').length;
}

let currentQuoteFilter = 'Todos';

function setupQuotes() {
    // New Quote button
    const btn = document.getElementById('btnNewQuote');
    if (btn) {
        btn.addEventListener('click', () => {
            const client = buyersData[Math.floor(Math.random() * buyersData.length)];
            const newQuote = {
                id: quotesData.length + 1,
                date: formatDateDMY(new Date()),
                client: client.name,
                product: client.type,
                volume: client.volume,
                price: Math.floor(Math.random() * 30 + 110),
                validity: formatDateDMY(new Date(Date.now() + 30 * 86400000)),
                status: 'Pendiente'
            };
            quotesData.push(newQuote);
            renderQuotes(currentQuoteFilter);
            showToast('Cotización para ' + newQuote.client + ' creada');
        });
    }

    // Filter buttons
    const filterBtns = document.querySelectorAll('.quote-filter-btn');
    filterBtns.forEach(fbtn => {
        fbtn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            fbtn.classList.add('active');
            currentQuoteFilter = fbtn.getAttribute('data-filter');
            renderQuotes(currentQuoteFilter);
        });
    });
}

// ===== CONFIG MODULE =====
function setupConfig() {
    const btnProfile = document.getElementById('btnSaveProfile');
    const btnPrefs = document.getElementById('btnSavePrefs');

    if (btnProfile) {
        btnProfile.addEventListener('click', () => {
            const name = document.getElementById('cfg_name').value;
            const role = document.getElementById('cfg_role').value;
            // Update sidebar footer with new name/role
            const nameEl = document.querySelector('.user-name');
            const roleEl = document.querySelector('.user-role');
            if (nameEl) nameEl.textContent = name;
            if (roleEl) roleEl.textContent = role;
            // Update avatar
            const avatarEl = document.querySelector('.avatar');
            if (avatarEl) avatarEl.textContent = name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
            showToast('Perfil actualizado correctamente');
        });
    }

    if (btnPrefs) {
        btnPrefs.addEventListener('click', () => {
            showToast('Preferencias guardadas');
        });
    }
}

// ===== TOAST UTILITY =====
function showToast(message) {
    const existing = document.querySelector('.toast-notification');
    if (existing) existing.remove();
    
    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.remove(), 3000);
}

// ===== STAFF MODULE =====
function renderStaff() {
    const tbody = document.getElementById('staffTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    staffData.forEach(s => {
        const statusClass = s.status === 'Activo' ? 'aprobada' : 'rechazada';
        const isActive = s.status === 'Activo';
        const btnLabel = isActive ? 'Dar Baja' : 'Reactivar';
        const btnClass = isActive ? 'btn-danger-sm' : 'btn-reactivate-sm';
        const row = document.createElement('tr');
        if (!isActive) row.style.opacity = '0.6';
        row.innerHTML = `
            <td style="font-weight:600;">${s.name}</td>
            <td>${s.position}</td>
            <td>${s.dept}</td>
            <td style="color: var(--text-muted); font-size: 0.85rem;">${s.email}</td>
            <td style="color: var(--primary); font-weight:600;">${s.joinDate}</td>
            <td style="color: ${s.exitDate ? '#ef4444' : 'var(--text-muted)'}; font-weight:${s.exitDate ? '600' : '400'};">${s.exitDate || '—'}</td>
            <td><span class="status-badge ${statusClass}">${s.status}</span></td>
            <td><button class="${btnClass}" data-staff-id="${s.id}">${btnLabel}</button></td>
        `;
        tbody.appendChild(row);
    });

    // Attach toggle events
    tbody.querySelectorAll('[data-staff-id]').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = parseInt(btn.getAttribute('data-staff-id'));
            toggleStaffStatus(id);
        });
    });

    // Update staff KPIs
    const total = staffData.length;
    const active = staffData.filter(s => s.status === 'Activo').length;
    const vacantes = staffData.filter(s => s.status === 'Vacante').length;

    document.getElementById('totalStaff').textContent = total;
    document.getElementById('activeStaff').textContent = active;
    document.getElementById('deptCount').textContent = vacantes;
}

function toggleStaffStatus(id) {
    const staff = staffData.find(s => s.id === id);
    if (!staff) return;

    if (staff.status === 'Activo') {
        staff.status = 'Vacante';
        staff.exitDate = formatDateDMY(new Date());
        showToast(staff.name + ' marcado como Vacante');
    } else {
        staff.status = 'Activo';
        staff.exitDate = '';
        showToast(staff.name + ' reactivado exitosamente');
    }
    renderStaff();
    if (window.lucide) lucide.createIcons();
}

function setupStaff() {
    const modal = document.getElementById('staffModal');
    const btnOpen = document.getElementById('btnNewStaff');
    const btnClose = document.getElementById('btnCloseStaff');
    const btnCancel = document.getElementById('btnCancelStaff');
    const form = document.getElementById('staffForm');

    if (!modal || !btnOpen) return;

    const toggleModal = (show) => {
        if (show) modal.classList.remove('hidden');
        else modal.classList.add('hidden');
    };

    btnOpen.addEventListener('click', () => {
        toggleModal(true);
        if (window.lucide) lucide.createIcons();
    });
    btnClose.addEventListener('click', () => toggleModal(false));
    btnCancel.addEventListener('click', () => toggleModal(false));

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const newStaff = {
            id: staffData.length + 1,
            name: document.getElementById('staff_name').value,
            position: document.getElementById('staff_position').value,
            dept: document.getElementById('staff_dept').value,
            email: document.getElementById('staff_email').value,
            joinDate: formatDateDMY(new Date()),
            exitDate: '',
            status: 'Activo'
        };

        staffData.push(newStaff);
        renderStaff();
        toggleModal(false);
        form.reset();
        showToast(newStaff.name + ' registrado exitosamente');
    });
}

// ===== INTEGRATION TOGGLE =====
const integrationMeta = {
    firebase:   { name: 'Firebase Firestore',   url: null },
    marine:     { name: 'API MarineTraffic',     url: null },
    sheets:     { name: 'Google Sheets Export', url: null },
    cloudflare: { name: 'Cloudflare',           url: 'https://www.cloudflare.com/es-es/' }
};
const integrationState = { firebase: false, marine: false, sheets: false, cloudflare: false };

function toggleIntegration(id) {
    const badge = document.getElementById('badge_' + id);
    const btn   = document.getElementById('btn_'   + id);
    if (!badge || !btn) return;

    const t    = (typeof translations !== 'undefined' && translations[currentLang]) ? translations[currentLang] : {};
    const meta = integrationMeta[id];

    integrationState[id] = !integrationState[id];
    const isActive = integrationState[id];

    if (isActive) {
        badge.className = 'status-badge activo';
        badge.textContent = t.int_active || 'Activo';
        btn.innerHTML = '<i data-lucide="x-circle"></i> Desactivar';
        btn.classList.add('btn-deactivate');
        if (meta.url) window.open(meta.url, '_blank');
        showToast('✅ ' + meta.name + ' — conectado exitosamente');
    } else {
        badge.className = 'status-badge pending';
        badge.textContent = t.int_pending || 'Pendiente';
        btn.innerHTML = '<i data-lucide="zap"></i> Activar';
        btn.classList.remove('btn-deactivate');
        showToast('🔌 ' + meta.name + ' — desconectado');
    }
    if (window.lucide) lucide.createIcons();
}
