import { createOffice } from './scene.js';

import * as THREE from './three.module.js';

/* ============================================================
   البيانات
   ============================================================ */

const STATUS = [
    { value: 'new', label: 'New' },
    { value: 'doing', label: 'In progress' },
    { value: 'review', label: 'In review' },
    { value: 'done', label: 'Done' },
];
const AVAIL = [
    { value: 'available', label: 'Available' },
    { value: 'busy', label: 'Busy' },
    { value: 'away', label: 'Out of office' },
];
const KIND = {
    demo: { label: 'Demo profile', note: 'A demo person you can edit or delete.' },
    staff: { label: 'Staff account', note: 'A real account needs sign-in. Not available in this version.' },
    ai: { label: 'AI assistant', note: 'Not connected. It does not act or send anything.' },
};
const STAGES = ['First contact', 'Intro meeting', 'Proposal', 'Negotiation', 'Won', 'Lost'];

const iso = (offset = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return d.toISOString().slice(0, 10);
};
const uid = (p) => p + Math.random().toString(36).slice(2, 8);
const today = () => iso(0);

function fmtDate(v) {
    if (!v) return 'No due date';
    const d = new Date(v + 'T00:00:00');
    if (Number.isNaN(d.getTime())) return v;
    try {
        return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long' }).format(d);
    } catch {
        return v;
    }
}
function dueLabel(v) {
    if (!v) return { text: 'No due date', tone: '' };
    if (v < today()) return { text: 'Overdue · ' + fmtDate(v), tone: 'late' };
    if (v === today()) return { text: 'Today', tone: 'today' };
    return { text: fmtDate(v), tone: '' };
}
const statusLabel = (v) => (STATUS.find((s) => s.value === v) || { label: v }).label;
const availLabel = (v) => (AVAIL.find((s) => s.value === v) || { label: v }).label;

/* Department positions on the office floor */
const SLOTS = [
    { x: -8.25, z: -4.6 },
    { x: -2.75, z: -4.6 },
    { x: 2.75, z: -4.6 },
    { x: 8.25, z: -4.6 },
    { x: -8.25, z: -0.2 },
    { x: -2.75, z: -0.2 },
    { x: 2.75, z: -0.2 },
    { x: 8.25, z: -0.2 },
];

function seed() {
    return {
        company: 'Jobs Hub Consulting',
        depts: [
            { id: 'exec', name: 'Executive Office', note: 'Signs off every delivery' },
            { id: 'search', name: 'Executive Search', note: 'C-level search practice' },
            { id: 'assess', name: 'Assessment & Measurement', note: '180 model and psychometrics' },
            { id: 'sales', name: 'Marketing & Sales', note: 'Proposals and lead pipeline' },
            { id: 'org', name: 'Organizational Consulting', note: 'Restructuring and job design' },
            { id: 'cap', name: 'Capability Building', note: 'Training programs and impact' },
            { id: 'client', name: 'Client Success', note: 'Delivery follow-up and client portal' },
        ],
        members: [
            { id: 'm1', name: 'Ahmed Eltanahy', role: 'Managing Partner', deptId: 'exec', duties: 'Leads engagements, signs delivery reports, owns senior client relationships.', kind: 'demo', avail: 'busy', updated: iso(-1) },
            { id: 'm2', name: 'Search Director', role: 'Executive search', deptId: 'search', duties: 'Builds candidate longlists for leadership roles, competency interviews, reference checks.', kind: 'demo', avail: 'available', updated: iso(0) },
            { id: 'm3', name: 'Assessment Specialist', role: 'Assessment', deptId: 'assess', duties: 'Runs the 180 model, psychometrics, individual and team reports.', kind: 'demo', avail: 'busy', updated: iso(0) },
            { id: 'm4', name: 'Sales Lead', role: 'Marketing and sales', deptId: 'sales', duties: 'Technical and financial proposals, lead follow-up, closing proposals.', kind: 'demo', avail: 'available', updated: iso(0) },
            { id: 'm5', name: 'Org Consultant', role: 'Restructuring', deptId: 'org', duties: 'Org structures, job descriptions and evaluation, workforce plans.', kind: 'demo', avail: 'away', updated: iso(-2) },
            { id: 'm6', name: 'Capability Lead', role: 'Training and development', deptId: 'cap', duties: 'Training plans tied to a measured gap, leadership programs, impact measurement.', kind: 'demo', avail: 'available', updated: iso(-4) },
            { id: 'm7', name: 'Client Success Lead', role: 'Delivery follow-up', deptId: 'client', duties: 'Tracks delivery dates, client status reports, client portal.', kind: 'demo', avail: 'busy', updated: iso(-1) },
            { id: 'm8', name: 'Search Associate', role: 'Research', deptId: 'search', duties: 'Candidate sourcing, reference checks, keeps the talent pool current.', kind: 'demo', avail: 'available', updated: iso(0) },
            { id: 'm9', name: 'Assessment Analyst', role: 'Results analysis', deptId: 'assess', duties: 'Analyses instrument results, nine-box matrix, report appendices.', kind: 'demo', avail: 'available', updated: iso(-1) },
            { id: 'm10', name: 'Programs Coordinator', role: 'Training delivery', deptId: 'cap', duties: 'Schedules programs, tracks attendance, measures impact after delivery.', kind: 'demo', avail: 'busy', updated: iso(0) },
            { id: 'm11', name: 'Delivery Coordinator', role: 'Project follow-up', deptId: 'client', duties: 'Tracks delivery stages, updates the client portal, status reports.', kind: 'demo', avail: 'available', updated: iso(-2) },
        ],
        tasks: [
            { id: 't1', title: '180 assessment report for Tamkeen, cohort 2', project: 'Tamkeen program', ownerId: 'm3', deptId: 'assess', due: iso(0), status: 'review', output: '12-page report plus matrix appendix', needsOwner: true, handoffs: [{ at: iso(-1), fromDept: 'assess', toDept: 'exec', by: 'Assessment Specialist', delivered: 'Report and appendix ready for final review.', nextOwner: 'Ahmed Eltanahy' }], updated: iso(0) },
            { id: 't2', title: 'Shortlist for the CFO role', project: 'Executive search, industrial', ownerId: 'm2', deptId: 'search', due: iso(2), status: 'doing', output: '3 candidates and an assessment file each', needsOwner: false, handoffs: [], updated: iso(0) },
            { id: 't3', title: 'Proposal for the leadership program', project: 'Sales 2027', ownerId: 'm4', deptId: 'sales', due: iso(-1), status: 'new', output: '6-page proposal and scope of work', needsOwner: true, handoffs: [], updated: iso(-1) },
            { id: 't4', title: 'Update the client team nine-box matrix', project: 'Restructuring, distribution', ownerId: 'm5', deptId: 'org', due: iso(-3), status: 'done', output: 'Updated matrix and development plan', needsOwner: false, handoffs: [], updated: iso(-3) },
            { id: 't5', title: 'Review job descriptions for operations', project: 'Restructuring, distribution', ownerId: 'm5', deptId: 'org', due: iso(0), status: 'doing', output: '8 approved job descriptions', needsOwner: false, handoffs: [], updated: iso(0) },
            { id: 't6', title: 'Q1 training plan', project: 'Capability building', ownerId: 'm6', deptId: 'cap', due: iso(5), status: 'new', output: 'Plan and estimated budget', needsOwner: false, handoffs: [], updated: iso(-2) },
        ],
        leads: [
            { id: 'l1', name: 'Distribution group, restructuring', stage: 'Proposal', lastContact: iso(-4), nextAction: 'Follow up on the proposal with the HR director', nextAt: iso(2) },
            { id: 'l2', name: 'Industrial group, CFO search', stage: 'Negotiation', lastContact: iso(-2), nextAction: 'Send the revised scope of work', nextAt: iso(1) },
            { id: 'l3', name: 'Public sector, leaders program', stage: 'First contact', lastContact: iso(-9), nextAction: 'Set up an intro meeting', nextAt: iso(4) },
        ],
        salesEnabled: true,
        viewAs: 'owner',
        clientProject: 'Tamkeen program',
    };
}

/* ============================================================
   Saving
   ============================================================ */

const KEY = 'jobshub.office.v1';
let state = seed();
let storageOk = true;

try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.members) && Array.isArray(parsed.tasks)) state = parsed;
    }
} catch (e) {
    storageOk = false;
}

const saveChip = document.getElementById('saveChip');
let saveTimer = null;
function save() {
    if (!storageOk) return;
    try {
        localStorage.setItem(KEY, JSON.stringify(state));
        saveChip.classList.add('saving');
        saveChip.textContent = 'Saving…';
        clearTimeout(saveTimer);
        saveTimer = setTimeout(() => {
            saveChip.classList.remove('saving');
            saveChip.textContent = 'Saved';
        }, 500);
    } catch (e) {
        storageOk = false;
        saveChip.textContent = 'Saving paused';
    }
}
function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.add('hidden'), 2600);
}

const memberById = (id) => state.members.find((m) => m.id === id);
const deptById = (id) => state.depts.find((d) => d.id === id);
const memberName = (id) => (memberById(id) || { name: 'Unassigned' }).name;
const deptName = (id) => (deptById(id) || { name: '—' }).name;
const slotFor = (deptId) => {
    const i = state.depts.findIndex((d) => d.id === deptId);
    return SLOTS[i] || { x: 0, z: 0 };
};

/* ============================================================
   UI
   ============================================================ */

const $ = (sel) => document.querySelector(sel);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isOwner = () => state.viewAs === 'owner';

let currentView = 'office';

function renderTabs() {
    const tabs = [
        ['office', 'Office'],
        ['board', 'Tasks'],
        ['team', 'Team'],
        ['leads', 'Leads', state.salesEnabled && isOwner()],
        ['settings', 'Settings', isOwner()],
    ];
    $('#tabs').innerHTML = tabs
        .filter((t) => t[2] !== false)
        .map(([id, label]) => `<button class="tab" type="button" data-view="${id}" ${currentView === id ? 'aria-current="page"' : ''}>${label}</button>`)
        .join('');
    document.querySelectorAll('#tabs [data-view]').forEach((btn) => {
        btn.addEventListener('click', () => showView(btn.dataset.view));
    });
}

function showView(view) {
    currentView = view;
    document.querySelectorAll('.view').forEach((section) => section.classList.add('hidden'));
    const target = document.getElementById('view-' + view);
    if (target) target.classList.remove('hidden');
    renderTabs();
    if (view === 'board') renderBoard();
    if (view === 'team') renderTeam();
    if (view === 'leads') renderLeads();
    if (view === 'settings') renderSettings();
    if (view === 'office') {
        renderMap();
        requestAnimationFrame(() => office && office.resize());
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderMap() {
    const openTasks = (deptId) => state.tasks.filter((t) => t.deptId === deptId && t.status !== 'done').length;
    $('#map').innerHTML = state.depts
        .map((dept) => {
            const people = state.members.filter((m) => m.deptId === dept.id).length;
            return `<button class="map-item" type="button" data-dept="${dept.id}">
                <strong>${esc(dept.name)}</strong>
                <span>${people} ${people === 1 ? 'person' : 'people'} · ${openTasks(dept.id)} ${openTasks(dept.id) === 1 ? 'open task' : 'open tasks'}</span>
            </button>`;
        })
        .join('');
    document.querySelectorAll('#map [data-dept]').forEach((btn) => {
        btn.addEventListener('click', () => openDeptPanel(btn.dataset.dept));
    });
    const sum = $('#mapSummary');
    if (sum) sum.textContent = `${state.depts.length} departments · ${state.members.length} ${state.members.length === 1 ? 'person' : 'people'} · ${state.tasks.filter((t) => t.status !== 'done').length} open tasks`;
}

/* ---------- Task board ---------- */

function renderBoard() {
    const btn = $('#btnNewTask');
    if (btn) btn.style.display = isOwner() ? '' : 'none';
    const tasks = state.viewAs === 'client' ? state.tasks.filter((t) => t.project === state.clientProject) : state.tasks;
    const late = tasks.filter((t) => t.status !== 'done' && t.due && t.due < today());
    const dueToday = tasks.filter((t) => t.status !== 'done' && t.due === today());
    const decision = tasks.filter((t) => t.status !== 'done' && t.needsOwner);

    const col = (title, list) => `<div class="today-col">
        <h3>${title} <em>${list.length}</em></h3>
        ${list.length === 0 ? '<p class="muted">Nothing here.</p>' : ''}
        ${list
            .map(
                (t) => `<button class="today-item" type="button" data-task="${t.id}">
                    ${esc(t.title)}
                    <small>${esc(memberName(t.ownerId))} · ${esc(deptName(t.deptId))} · ${esc(dueLabel(t.due).text)}</small>
                </button>`,
            )
            .join('')}
    </div>`;

    $('#today').innerHTML = col('Overdue', late) + col('Due today', dueToday) + col('Waiting on you', decision);
    $('#boardSummary').textContent = `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'} · ${tasks.filter((t) => t.status === 'done').length} done`;

    $('#kanban').innerHTML = STATUS.map((status) => {
        const list = tasks.filter((t) => t.status === status.value);
        return `<div class="col">
            <div class="col-head"><b>${status.label}</b><span>${list.length}</span></div>
            ${list
                .map((task) => {
                    const due = dueLabel(task.due);
                    return `<article class="task" data-task="${task.id}">
                        <h4>${esc(task.title)}</h4>
                        <p>${esc(task.project)} · ${esc(memberName(task.ownerId))}</p>
                        <div class="row">
                            <span class="chip ${due.tone}">${esc(due.text)}</span>
                            ${task.needsOwner && task.status !== 'done' ? '<span class="chip owner">Owner decision</span>' : ''}
                            <span class="chip">${esc(deptName(task.deptId))}</span>
                        </div>
                        <div class="status-btns">
                            ${STATUS.map((s) => `<button type="button" data-status="${s.value}" data-id="${task.id}" aria-pressed="${task.status === s.value}" ${isOwner() ? '' : 'disabled'}>${s.label}</button>`).join('')}
                        </div>
                    </article>`;
                })
                .join('')}
            ${list.length === 0 ? '<p class="muted">Empty</p>' : ''}
        </div>`;
    }).join('');

    document.querySelectorAll('#view-board [data-task]').forEach((el) => {
        el.addEventListener('click', (event) => {
            if (event.target.dataset.status) return;
            openTaskPanel(el.dataset.task);
        });
    });
    document.querySelectorAll('#view-board [data-status]').forEach((btn) => {
        btn.addEventListener('click', (event) => {
            event.stopPropagation();
            const task = state.tasks.find((t) => t.id === btn.dataset.id);
            if (!task) return;
            task.status = btn.dataset.status;
            task.updated = today();
            save();
            renderBoard();
            renderMap();
            toast('Task moved to ' + statusLabel(task.status));
        });
    });
}

/* ---------- Team ---------- */

function renderTeam() {
    $('#btnNewMember').style.display = isOwner() ? '' : 'none';
    $('#team').innerHTML = state.members
        .map((m) => {
            const open = state.tasks.filter((t) => t.ownerId === m.id && t.status !== 'done');
            return `<article class="card">
                <div class="card-head">
                    <span class="avatar ${m.avail}">${esc(m.name.split(' ').map((w) => w[0]).slice(0, 2).join(''))}<i class="state"></i></span>
                    <div>
                        <strong>${esc(m.name)}</strong>
                        <small>${esc(m.role)} · ${esc(deptName(m.deptId))}</small>
                    </div>
                    <span class="chip ${m.kind === 'demo' ? 'demo' : ''}">${KIND[m.kind].label}</span>
                </div>
                <p>${esc(m.duties)}</p>
                <div class="meta">
                    <span>Status: ${availLabel(m.avail)}</span>
                    <span>Last update: ${fmtDate(m.updated)}</span>
                    <span>${open.length} ${open.length === 1 ? 'open task' : 'open tasks'}</span>
                </div>
                ${isOwner() ? `<div class="actions">
                    <button class="btn sm" type="button" data-edit-member="${m.id}">Edit</button>
                    <button class="btn sm ghost" type="button" data-del-member="${m.id}">Delete</button>
                </div>` : ''}
            </article>`;
        })
        .join('');

    document.querySelectorAll('#view-team [data-edit-member]').forEach((b) => b.addEventListener('click', () => openMemberEditor(b.dataset.editMember)));
    document.querySelectorAll('#view-team [data-del-member]').forEach((b) =>
        b.addEventListener('click', () => {
            const id = b.dataset.delMember;
            if (!confirm('Delete this person? Their tasks will be left unassigned.')) return;
            state.members = state.members.filter((m) => m.id !== id);
            state.tasks.forEach((t) => {
                if (t.ownerId === id) t.ownerId = '';
            });
            save();
            window.officeScene.rebuild();
            renderTeam();
            renderMap();
        }),
    );
}

/* ---------- Leads ---------- */

function renderLeads() {
    $('#btnNewLead').style.display = isOwner() ? '' : 'none';
    $('#leads').innerHTML = state.leads
        .map(
            (l) => `<article class="card">
            <div class="card-head">
                <div><strong>${esc(l.name)}</strong><small>Stage: ${esc(l.stage)}</small></div>
                <span class="chip">${esc(l.stage)}</span>
            </div>
            <p>${esc(l.nextAction)}</p>
            <div class="meta">
                <span>Last contact: ${fmtDate(l.lastContact)}</span>
                <span>Next: ${fmtDate(l.nextAt)}</span>
            </div>
            ${isOwner() ? `<div class="actions">
                <button class="btn sm" type="button" data-edit-lead="${l.id}">Edit</button>
                <button class="btn sm ghost" type="button" data-del-lead="${l.id}">Delete</button>
            </div>` : ''}
        </article>`,
        )
        .join('');
    document.querySelectorAll('#view-leads [data-edit-lead]').forEach((b) => b.addEventListener('click', () => openLeadEditor(b.dataset.editLead)));
    document.querySelectorAll('#view-leads [data-del-lead]').forEach((b) =>
        b.addEventListener('click', () => {
            state.leads = state.leads.filter((l) => l.id !== b.dataset.delLead);
            save();
            renderLeads();
        }),
    );
}

/* ---------- Settings ---------- */

function renderSettings() {
    const projects = [...new Set(state.tasks.map((t) => t.project).filter(Boolean))];
    const integrations = [
        ['Google Calendar', 'Delivery dates and meetings'],
        ['Gmail', 'Client email'],
        ['CRM', 'Lead records'],
        ['Task management', 'Task sync'],
        ['Google Drive', 'Delivery files'],
        ['Slack', 'Team alerts'],
    ];
    $('#settings').innerHTML = `
        <div class="set-block">
            <h3>Company</h3>
            <div class="field"><span>Company name</span><input type="text" id="setCompany" value="${esc(state.company)}"></div>
        </div>

        <div class="set-block">
            <h3>Departments</h3>
            ${state.depts
                .map(
                    (d) => `<div class="set-row">
                        <div class="field"><span>Department name</span><input type="text" data-dept-name="${d.id}" value="${esc(d.name)}"></div>
                        <button class="btn sm ghost danger" type="button" data-del-dept="${d.id}">Delete</button>
                    </div>`,
                )
                .join('')}
            <div class="set-row">
                <div class="field"><span>New department</span><input type="text" id="newDeptName" placeholder="e.g. Legal advisory"></div>
                <button class="btn sm" type="button" id="btnAddDept">Add department</button>
            </div>
            <p class="muted">The office holds up to ${SLOTS.length} departments in this version.</p>
        </div>

        <div class="set-block">
            <h3>Goals and permissions</h3>
            <div class="field"><span>Lead records</span>
                <div class="pills" id="salesPills">
                    <button class="pill" type="button" data-sales="on" aria-pressed="${state.salesEnabled}">Shown</button>
                    <button class="pill" type="button" data-sales="off" aria-pressed="${!state.salesEnabled}">Hidden</button>
                </div>
            </div>
            <div class="field" style="margin-top:12px"><span>View as</span>
                <div class="pills" id="viewPills">
                    ${[['owner', 'Owner'], ['team', 'Team member'], ['client', 'Client']]
                        .map(([v, l]) => `<button class="pill" type="button" data-viewas="${v}" aria-pressed="${state.viewAs === v}">${l}</button>`)
                        .join('')}
                </div>
            </div>
            ${state.viewAs === 'client' ? `<div class="field" style="margin-top:12px"><span>Client project</span>
                <select id="clientProject">${projects.map((p) => `<option value="${esc(p)}" ${p === state.clientProject ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select>
            </div>` : ''}
            <p class="muted">This switch previews permissions. Real accounts and per-role sign-in need an external connection.</p>
        </div>

        <div class="set-block">
            <h3>Integrations</h3>
            <div class="integrations">
                ${integrations.map(([n, d]) => `<div class="integration"><div><strong>${n}</strong><small>${d}</small></div><span class="chip">Not connected</span></div>`).join('')}
            </div>
            <p class="muted">All integrations are off. No message is sent and no external data changes without explicit approval.</p>
        </div>

        <div class="set-block">
            <h3>Data</h3>
            <p class="muted">Changes save automatically in this browser on this device. To move to another device, copy the snapshot below and paste it into Import there.</p>
            <div class="field" style="margin-top:10px"><span>Backup (JSON)</span>
                <textarea class="json-box" id="exportBox" rows="4" readonly>${esc(JSON.stringify(state))}</textarea>
            </div>
            <div class="actions" style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">
                <button class="btn sm" type="button" id="btnCopy">Copy snapshot</button>
                <button class="btn sm ghost danger" type="button" id="btnReset">Reset demo data</button>
            </div>
            <div class="field" style="margin-top:14px"><span>Import snapshot</span>
                <textarea class="json-box" id="importBox" rows="3" placeholder="Paste the snapshot here"></textarea>
            </div>
            <div class="actions" style="margin-top:8px"><button class="btn sm" type="button" id="btnImport">Import</button></div>
        </div>`;

    $('#setCompany').addEventListener('change', (e) => {
        state.company = e.target.value;
        save();
    });
    document.querySelectorAll('[data-dept-name]').forEach((input) =>
        input.addEventListener('change', () => {
            const dept = deptById(input.dataset.deptName);
            if (dept) {
                dept.name = input.value;
                save();
                window.officeScene.rebuild();
                renderMap();
            }
        }),
    );
    document.querySelectorAll('[data-del-dept]').forEach((btn) =>
        btn.addEventListener('click', () => {
            const id = btn.dataset.delDept;
            if (state.members.some((m) => m.deptId === id)) {
                toast('This department still has people. Move them first.');
                return;
            }
            state.depts = state.depts.filter((d) => d.id !== id);
            save();
            window.officeScene.rebuild();
            renderSettings();
            renderMap();
        }),
    );
    $('#btnAddDept').addEventListener('click', () => {
        const name = $('#newDeptName').value.trim();
        if (!name) return;
        if (state.depts.length >= SLOTS.length) {
            toast('Limit is ' + SLOTS.length + ' departments in this office.');
            return;
        }
        state.depts.push({ id: uid('d'), name, note: '' });
        save();
        window.officeScene.rebuild();
        renderSettings();
        renderMap();
    });
    document.querySelectorAll('[data-sales]').forEach((b) =>
        b.addEventListener('click', () => {
            state.salesEnabled = b.dataset.sales === 'on';
            save();
            renderTabs();
            renderSettings();
        }),
    );
    document.querySelectorAll('[data-viewas]').forEach((b) =>
        b.addEventListener('click', () => {
            state.viewAs = b.dataset.viewas;
            save();
            renderTabs();
            renderSettings();
            if (state.viewAs !== 'owner' && (currentView === 'settings' || currentView === 'leads')) showView('office');
        }),
    );
    const cp = $('#clientProject');
    if (cp) cp.addEventListener('change', (e) => { state.clientProject = e.target.value; save(); });

    $('#btnCopy').addEventListener('click', async () => {
        const text = JSON.stringify(state);
        try {
            await navigator.clipboard.writeText(text);
            toast('Copied.');
        } catch {
            $('#exportBox').select();
            toast('Copy from the box (Ctrl/Cmd + C).');
        }
    });
    $('#btnReset').addEventListener('click', () => {
        if (!confirm('This restores demo data and drops your edits. Sure?')) return;
        state = seed();
        save();
        window.officeScene.rebuild();
        renderTabs();
        showView('office');
        toast('Demo data restored.');
    });
    $('#btnImport').addEventListener('click', () => {
        try {
            const parsed = JSON.parse($('#importBox').value);
            if (!parsed || !Array.isArray(parsed.members) || !Array.isArray(parsed.tasks)) throw new Error('bad');
            state = parsed;
            save();
            window.officeScene.rebuild();
            renderTabs();
            showView('office');
            toast('Imported.');
        } catch {
            toast('That text is not a valid snapshot.');
        }
    });
}

/* ---------- Panel ---------- */

function openPanel(html) {
    const panel = $('#panel');
    panel.innerHTML = html;
    panel.classList.remove('hidden');
    const close = panel.querySelector('.panel-close');
    if (close) close.addEventListener('click', closePanel);
    if (window.innerWidth <= 720) $('#scrim').classList.remove('hidden');
}

function closePanel() {
    $('#panel').classList.add('hidden');
    $('#scrim').classList.add('hidden');
    window.officeScene.select('');
    window.officeScene.selectDept('');
}

function openMemberPanel(id) {
    const m = memberById(id);
    if (!m) return;
    const open = state.tasks.filter((t) => t.ownerId === m.id && t.status !== 'done');
    window.officeScene.select(id);
    openPanel(`
        <div class="panel-head">
            <div>
                <h3>${esc(m.name)}</h3>
                <small>${esc(m.role)} · ${esc(deptName(m.deptId))}</small>
            </div>
            <button class="panel-close" type="button" aria-label="Close">×</button>
        </div>
        <div class="row" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">
            <span class="chip ${m.kind === 'demo' ? 'demo' : ''}">${KIND[m.kind].label}</span>
            <span class="chip ${m.avail === 'busy' ? 'today' : m.avail === 'away' ? '' : 'ok'}">${availLabel(m.avail)}</span>
        </div>
        <h4>Responsibilities</h4>
        <p style="margin:0;font-size:13px;color:var(--ink-2)">${esc(m.duties) || 'Not recorded.'}</p>
        <h4>Open tasks (${open.length})</h4>
        <ul class="list">
            ${open.length === 0 ? '<li>No open tasks for this person.</li>' : ''}
            ${open
                .map(
                    (t) => `<li>${esc(t.title)}<small>${esc(t.project)} · ${esc(dueLabel(t.due).text)} · ${statusLabel(t.status)}</small></li>`,
                )
                .join('')}
        </ul>
        <h4>Last update</h4>
        <p style="margin:0;font-size:12.5px;color:var(--ink-3)">${fmtDate(m.updated)}</p>
        ${isOwner() ? `<div class="actions">
            <button class="btn sm" type="button" id="panelEditMember">Edit details</button>
            <button class="btn sm ghost" type="button" id="panelFocus">Zoom in on them</button>
        </div>` : ''}
        <p class="muted" style="margin-top:14px">${KIND[m.kind].note}</p>
    `);
    const edit = $('#panelEditMember');
    if (edit) edit.addEventListener('click', () => openMemberEditor(m.id));
    const focus = $('#panelFocus');
    if (focus) focus.addEventListener('click', () => window.officeScene.focus(m.id));
}

function openDeptPanel(id) {
    const dept = deptById(id);
    if (!dept) return;
    window.officeScene.selectDept(id);
    const people = state.members.filter((m) => m.deptId === id);
    const tasks = state.tasks.filter((t) => t.deptId === id);
    openPanel(`
        <div class="panel-head">
            <div><h3>${esc(dept.name)}</h3><small>${esc(dept.note || '')}</small></div>
            <button class="panel-close" type="button" aria-label="Close">×</button>
        </div>
        <h4>People (${people.length})</h4>
        <ul class="list">
            ${people.length === 0 ? '<li>Nobody in this department.</li>' : ''}
            ${people.map((m) => `<li><button class="btn sm ghost" type="button" data-open-member="${m.id}">${esc(m.name)} — ${esc(m.role)}</button></li>`).join('')}
        </ul>
        <h4>Tasks (${tasks.length})</h4>
        <ul class="list">
            ${tasks.length === 0 ? '<li>No tasks linked to this department.</li>' : ''}
            ${tasks.map((t) => `<li>${esc(t.title)}<small>${statusLabel(t.status)} · ${esc(dueLabel(t.due).text)}</small></li>`).join('')}
        </ul>
        <div class="actions">
            <button class="btn sm" type="button" id="panelGoBoard">Open the task board</button>
        </div>
    `);
    document.querySelectorAll('#panel [data-open-member]').forEach((b) => b.addEventListener('click', () => openMemberPanel(b.dataset.openMember)));
    const go = $('#panelGoBoard');
    if (go) go.addEventListener('click', () => { closePanel(); showView('board'); });
}

function openTaskPanel(id) {
    const task = state.tasks.find((t) => t.id === id);
    if (!task) return;
    const due = dueLabel(task.due);
    const handoffs = task.handoffs || [];
    openPanel(`
        <div class="panel-head">
            <div><h3>${esc(task.title)}</h3><small>${esc(task.project)}</small></div>
            <button class="panel-close" type="button" aria-label="Close">×</button>
        </div>
        <div class="row" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">
            <span class="chip ${due.tone}">${esc(due.text)}</span>
            <span class="chip">${statusLabel(task.status)}</span>
            ${task.needsOwner ? '<span class="chip owner">Owner decision</span>' : ''}
        </div>
        <h4>Delivery owner</h4>
        <p style="margin:0;font-size:13px">${esc(memberName(task.ownerId))} · ${esc(deptName(task.deptId))}</p>
        <h4>Required output</h4>
        <p style="margin:0;font-size:13px;color:var(--ink-2)">${esc(task.output) || 'Not set'}</p>
        <h4>Delivery log</h4>
        <ul class="list">
            ${handoffs.length === 0 ? '<li>No handoffs on this task.</li>' : ''}
            ${handoffs
                .map(
                    (h) => `<li>${fmtDate(h.at)} — from ${esc(deptName(h.fromDept))} to ${esc(deptName(h.toDept))}
                        <small>delivered by ${esc(h.by)} · ${esc(h.delivered)}</small>
                        <small>next step at ${esc(h.nextOwner)}</small></li>`,
                )
                .join('')}
        </ul>
        ${isOwner() ? `<div class="actions">
            <button class="btn sm" type="button" id="panelEditTask">Edit task</button>
            <button class="btn sm" type="button" id="panelTransfer">Hand off to another department</button>
        </div>` : ''}
    `);
    const edit = $('#panelEditTask');
    if (edit) edit.addEventListener('click', () => openTaskEditor(id));
    const transfer = $('#panelTransfer');
    if (transfer) transfer.addEventListener('click', () => openTransfer(id));
}

/* ---------- Modals ---------- */

function openModal(html) {
    const wrap = $('#modalWrap');
    wrap.innerHTML = `<div class="modal">${html}</div>`;
    wrap.classList.remove('hidden');
    const closeBtn = wrap.querySelector('[data-close]');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
}

function closeModal() {
    $('#modalWrap').classList.add('hidden');
    $('#modalWrap').innerHTML = '';
}

function deptOptions(selected) {
    return state.depts.map((d) => `<option value="${d.id}" ${d.id === selected ? 'selected' : ''}>${esc(d.name)}</option>`).join('');
}
function memberOptions(selected) {
    return state.members.map((m) => `<option value="${m.id}" ${m.id === selected ? 'selected' : ''}>${esc(m.name)}</option>`).join('');
}

function openMemberEditor(id) {
    const m = id ? memberById(id) : { id: uid('m'), name: '', role: '', deptId: state.depts[0].id, duties: '', kind: 'demo', avail: 'available', updated: today() };
    if (!m) return;
    openModal(`
        <h3>${id ? 'Edit member' : 'New member'}</h3>
        <div class="field"><span>Name</span><input type="text" id="mName" value="${esc(m.name)}"></div>
        <div class="field" style="margin-top:10px"><span>Title</span><input type="text" id="mRole" value="${esc(m.role)}"></div>
        <div class="grid2" style="margin-top:10px">
            <div class="field"><span>Department</span><select id="mDept">${deptOptions(m.deptId)}</select></div>
            <div class="field"><span>Status</span><select id="mAvail">${AVAIL.map((a) => `<option value="${a.value}" ${a.value === m.avail ? 'selected' : ''}>${a.label}</option>`).join('')}</select></div>
        </div>
        <div class="field" style="margin-top:10px"><span>Responsibilities</span><textarea id="mDuties">${esc(m.duties)}</textarea></div>
        <div class="field" style="margin-top:10px"><span>Person type</span><select id="mKind">${Object.entries(KIND).map(([k, v]) => `<option value="${k}" ${k === m.kind ? 'selected' : ''}>${v.label}</option>`).join('')}</select></div>
        <p class="muted" style="margin-top:8px">Real accounts and a connected assistant need an external connection and are not available in this version.</p>
        <div class="actions">
            <button class="btn primary" type="button" id="mSave">${id ? 'Save' : 'Add member'}</button>
            <button class="btn ghost" type="button" data-close>Cancel</button>
        </div>
    `);
    $('#mSave').addEventListener('click', () => {
        const name = $('#mName').value.trim();
        if (!name) { toast('Enter a name.'); return; }
        const next = {
            id: m.id,
            name,
            role: $('#mRole').value.trim(),
            deptId: $('#mDept').value,
            duties: $('#mDuties').value.trim(),
            kind: $('#mKind').value,
            avail: $('#mAvail').value,
            updated: today(),
        };
        const exists = state.members.some((x) => x.id === m.id);
        state.members = exists ? state.members.map((x) => (x.id === m.id ? next : x)) : [...state.members, next];
        save();
        closeModal();
        window.officeScene.rebuild();
        renderMap();
        if (currentView === 'team') renderTeam();
        toast(exists ? 'Changes saved.' : 'Member added.');
    });
}

function openTaskEditor(id) {
    const t = id
        ? state.tasks.find((x) => x.id === id)
        : { id: uid('t'), title: '', project: '', ownerId: state.members[0].id, deptId: state.members[0].deptId, due: today(), status: 'new', output: '', needsOwner: false, handoffs: [], updated: today() };
    if (!t) return;
    openModal(`
        <h3>${id ? 'Edit task' : 'New task'}</h3>
        <div class="field"><span>Task title</span><input type="text" id="tTitle" value="${esc(t.title)}"></div>
        <div class="field" style="margin-top:10px"><span>Project</span><input type="text" id="tProject" value="${esc(t.project)}"></div>
        <div class="grid2" style="margin-top:10px">
            <div class="field"><span>Due date</span><input type="text" id="tDue" value="${esc(t.due)}" placeholder="2026-12-20"></div>
            <div class="field"><span>Status</span><select id="tStatus">${STATUS.map((s) => `<option value="${s.value}" ${s.value === t.status ? 'selected' : ''}>${s.label}</option>`).join('')}</select></div>
        </div>
        <div class="grid2" style="margin-top:10px">
            <div class="field"><span>Delivery owner</span><select id="tOwner">${memberOptions(t.ownerId)}</select></div>
            <div class="field"><span>Department</span><select id="tDept">${deptOptions(t.deptId)}</select></div>
        </div>
        <div class="field" style="margin-top:10px"><span>Required output</span><input type="text" id="tOutput" value="${esc(t.output)}"></div>
        <div class="field" style="margin-top:10px"><span>Needs your decision?</span>
            <select id="tNeeds"><option value="no" ${!t.needsOwner ? 'selected' : ''}>No</option><option value="yes" ${t.needsOwner ? 'selected' : ''}>Yes</option></select>
        </div>
        <div class="actions">
            <button class="btn primary" type="button" id="tSave">${id ? 'Save' : 'Add task'}</button>
            <button class="btn ghost" type="button" data-close>Cancel</button>
            ${id ? '<button class="btn ghost danger" type="button" id="tDelete">Delete task</button>' : ''}
        </div>
    `);
    $('#tSave').addEventListener('click', () => {
        const title = $('#tTitle').value.trim();
        if (!title) { toast('Enter a task title.'); return; }
        const next = {
            id: t.id,
            title,
            project: $('#tProject').value.trim(),
            ownerId: $('#tOwner').value,
            deptId: $('#tDept').value,
            due: $('#tDue').value.trim(),
            status: $('#tStatus').value,
            output: $('#tOutput').value.trim(),
            needsOwner: $('#tNeeds').value === 'yes',
            handoffs: t.handoffs || [],
            updated: today(),
        };
        const exists = state.tasks.some((x) => x.id === t.id);
        state.tasks = exists ? state.tasks.map((x) => (x.id === t.id ? next : x)) : [...state.tasks, next];
        save();
        closeModal();
        renderBoard();
        renderMap();
        toast(exists ? 'Task saved.' : 'Task added.');
    });
    const del = $('#tDelete');
    if (del)
        del.addEventListener('click', () => {
            if (!confirm('Delete this task?')) return;
            state.tasks = state.tasks.filter((x) => x.id !== t.id);
            save();
            closeModal();
            closePanel();
            renderBoard();
            renderMap();
        });
}

function openTransfer(id) {
    const t = state.tasks.find((x) => x.id === id);
    if (!t) return;
    const other = state.depts.find((d) => d.id !== t.deptId);
    openModal(`
        <h3>Hand the task to another department</h3>
        <p class="muted" style="margin-top:0">${esc(t.title)}</p>
        <div class="grid2">
            <div class="field"><span>Receiving department</span><select id="xDept">${deptOptions(other ? other.id : t.deptId)}</select></div>
            <div class="field"><span>next step at</span><select id="xOwner">${memberOptions(t.ownerId)}</select></div>
        </div>
        <div class="field" style="margin-top:10px"><span>What was delivered</span><textarea id="xDelivered" placeholder="e.g. Final report with the matrix appendix"></textarea></div>
        <div class="field" style="margin-top:10px"><span>Status after handoff</span><select id="xStatus">${STATUS.map((s) => `<option value="${s.value}" ${s.value === 'doing' ? 'selected' : ''}>${s.label}</option>`).join('')}</select></div>
        <div class="actions">
            <button class="btn primary" type="button" id="xSave">Record handoff</button>
            <button class="btn ghost" type="button" data-close>Cancel</button>
        </div>
    `);
    $('#xSave').addEventListener('click', () => {
        const delivered = $('#xDelivered').value.trim();
        if (!delivered) { toast('Say what was delivered.'); return; }
        const toDept = $('#xDept').value;
        const nextOwner = $('#xOwner').value;
        t.handoffs = t.handoffs || [];
        t.handoffs.push({
            at: today(),
            fromDept: t.deptId,
            toDept,
            by: memberName(t.ownerId),
            delivered,
            nextOwner: memberName(nextOwner),
        });
        t.deptId = toDept;
        t.ownerId = nextOwner;
        t.status = $('#xStatus').value;
        t.updated = today();
        save();
        closeModal();
        closePanel();
        renderBoard();
        renderMap();
        toast('Handoff recorded.');
    });
}

function openLeadEditor(id) {
    const l = id ? state.leads.find((x) => x.id === id) : { id: uid('l'), name: '', stage: STAGES[0], lastContact: today(), nextAction: '', nextAt: iso(3) };
    if (!l) return;
    openModal(`
        <h3>${id ? 'Edit lead' : 'New lead'}</h3>
        <div class="field"><span>Name or opportunity</span><input type="text" id="lName" value="${esc(l.name)}"></div>
        <div class="grid2" style="margin-top:10px">
            <div class="field"><span>Stage</span><select id="lStage">${STAGES.map((s) => `<option value="${s}" ${s === l.stage ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
            <div class="field"><span>Last contact</span><input type="text" id="lLast" value="${esc(l.lastContact)}"></div>
        </div>
        <div class="field" style="margin-top:10px"><span>Next action</span><input type="text" id="lNext" value="${esc(l.nextAction)}"></div>
        <div class="field" style="margin-top:10px"><span>Action date</span><input type="text" id="lNextAt" value="${esc(l.nextAt)}"></div>
        <div class="actions">
            <button class="btn primary" type="button" id="lSave">Save</button>
            <button class="btn ghost" type="button" data-close>Cancel</button>
        </div>
    `);
    $('#lSave').addEventListener('click', () => {
        const name = $('#lName').value.trim();
        if (!name) { toast('Enter a name.'); return; }
        const next = { id: l.id, name, stage: $('#lStage').value, lastContact: $('#lLast').value.trim(), nextAction: $('#lNext').value.trim(), nextAt: $('#lNextAt').value.trim() };
        const exists = state.leads.some((x) => x.id === l.id);
        state.leads = exists ? state.leads.map((x) => (x.id === l.id ? next : x)) : [...state.leads, next];
        save();
        closeModal();
        renderLeads();
        toast('Saved.');
    });
}

/* ---------- Wiring ---------- */

$('#btnNewTask').addEventListener('click', () => openTaskEditor(null));
$('#btnNewMember').addEventListener('click', () => openMemberEditor(null));
$('#btnNewLead').addEventListener('click', () => openLeadEditor(null));
$('#scrim').addEventListener('click', closePanel);
$('#modalWrap').addEventListener('click', (event) => {
    if (event.target.id === 'modalWrap') closeModal();
});
$('#btnHelp').addEventListener('click', () => {
    openModal(`
        <h3>How to use the office</h3>
        <ul class="list" style="list-style:none;padding:0;margin:0;display:grid;gap:8px;font-size:13px;color:var(--ink-2)">
            <li>Drag with the mouse or a finger to orbit the office, and zoom with the buttons above.</li>
            <li>Click any person to see their card and tasks, or any department to see its people and work.</li>
            <li>Every task has one owner, a required output and a status. Handoffs between departments are logged.</li>
            <li>All changes save automatically in this browser on this device.</li>
        </ul>
        <div class="actions"><button class="btn primary" type="button" data-close>Got it</button></div>
    `);
});
window.addEventListener('office:member', (e) => openMemberPanel(e.detail));
window.addEventListener('office:dept', (e) => openDeptPanel(e.detail));

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        closeModal();
        closePanel();
    }
});

if (!storageOk) {
    saveChip.textContent = 'Saving paused';
    saveChip.title = 'The browser is blocking storage. Edits will be lost if you close the page.';
}

let office = createOffice({ canvas: document.getElementById('scene'), getState: () => state });
window.officeScene = office;
window.addEventListener('resize', () => office.resize());

const initialView = new URLSearchParams(location.search).get('view');
renderTabs();
showView(initialView && document.getElementById('view-' + initialView) ? initialView : 'office');
