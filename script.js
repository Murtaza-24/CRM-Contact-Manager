document.addEventListener('DOMContentLoaded', () => {

    // --- Hardcoded Contact Data (25 items) ---
    const RAW_CONTACTS = [
        { name: "Alice Johnson", company: "TechFlow", email: "alice@techflow.io", phone: "555-0101", status: "Lead", stage: "New Lead", source: "Organic" },
        { name: "Bob Smith", company: "AeroDynamics", email: "bob@aero.com", phone: "555-0102", status: "Customer", stage: "Closed", source: "Referral" },
        { name: "Charlie Davis", company: "DataSync", email: "charlie@datasync.net", phone: "555-0103", status: "Lead", stage: "Contacted", source: "Outbound" },
        { name: "Diana Evans", company: "CloudScale", email: "diana@cloudscale.io", phone: "555-0104", status: "Customer", stage: "Closed", source: "Organic" },
        { name: "Evan Wright", company: "NextGen Media", email: "evan@nextgen.co", phone: "555-0105", status: "Lead", stage: "Demo Scheduled", source: "Event" },
        { name: "Fiona Clark", company: "RetailHub", email: "fiona@retailhub.com", phone: "555-0106", status: "Churned", stage: "Closed", source: "Outbound" },
        { name: "George Hill", company: "FinServe", email: "george@finserve.net", phone: "555-0107", status: "Lead", stage: "Proposal Sent", source: "Referral" },
        { name: "Hannah Moore", company: "EduTech", email: "hannah@edutech.edu", phone: "555-0108", status: "Customer", stage: "Closed", source: "Organic" },
        { name: "Ian Scott", company: "LogisticsPro", email: "ian@logpro.com", phone: "555-0109", status: "Lead", stage: "New Lead", source: "Outbound" },
        { name: "Julia Adams", company: "HealthCare Plus", email: "julia@healthplus.org", phone: "555-0110", status: "Lead", stage: "Demo Scheduled", source: "Event" },
        { name: "Kevin Baker", company: "AutoMakers", email: "kevin@automakers.com", phone: "555-0111", status: "Customer", stage: "Closed", source: "Organic" },
        { name: "Laura Nelson", company: "EcoEnergy", email: "laura@ecoenergy.co", phone: "555-0112", status: "Lead", stage: "Contacted", source: "Referral" },
        { name: "Mike Carter", company: "BuildIt", email: "mike@buildit.io", phone: "555-0113", status: "Churned", stage: "Closed", source: "Outbound" },
        { name: "Nina Perez", company: "TravelGroup", email: "nina@travelgroup.com", phone: "555-0114", status: "Lead", stage: "Proposal Sent", source: "Organic" },
        { name: "Oscar Roberts", company: "FoodNet", email: "oscar@foodnet.co", phone: "555-0115", status: "Customer", stage: "Closed", source: "Event" },
        { name: "Paula Turner", company: "MarketPro", email: "paula@marketpro.net", phone: "555-0116", status: "Lead", stage: "New Lead", source: "Referral" },
        { name: "Quinn Phillips", company: "CyberSec", email: "quinn@cybersec.io", phone: "555-0117", status: "Customer", stage: "Closed", source: "Outbound" },
        { name: "Rachel Campbell", company: "DesignStudio", email: "rachel@designstudio.com", phone: "555-0118", status: "Lead", stage: "Contacted", source: "Organic" },
        { name: "Steve Parker", company: "AI Solutions", email: "steve@aisolutions.co", phone: "555-0119", status: "Lead", stage: "Demo Scheduled", source: "Referral" },
        { name: "Tina Murphy", company: "WebWorks", email: "tina@webworks.net", phone: "555-0120", status: "Churned", stage: "Closed", source: "Event" },
        { name: "Ulysses King", company: "BlockChain Inc", email: "ulysses@blockchain.io", phone: "555-0121", status: "Lead", stage: "Proposal Sent", source: "Outbound" },
        { name: "Victoria Green", company: "BioTech", email: "victoria@biotech.com", phone: "555-0122", status: "Customer", stage: "Closed", source: "Organic" },
        { name: "William Harris", company: "RealEstate Co", email: "william@realestate.com", phone: "555-0123", status: "Lead", stage: "New Lead", source: "Referral" },
        { name: "Xena Lee", company: "AppMakers", email: "xena@appmakers.io", phone: "555-0124", status: "Lead", stage: "Contacted", source: "Event" },
        { name: "Yusuf Ali", company: "GlobalTrade", email: "yusuf@globaltrade.net", phone: "555-0125", status: "Customer", stage: "Closed", source: "Organic" }
    ];

    const PIPELINE_STAGES = ["New Lead", "Contacted", "Demo Scheduled", "Proposal Sent", "Closed"];
    
    // Parse Contacts & Setup Dates
    let contacts = RAW_CONTACTS.map((c, i) => {
        const d = new Date();
        d.setDate(d.getDate() - Math.floor(Math.random() * 30));
        return {
            id: i + 1,
            ...c,
            lastContacted: d.toISOString().split('T')[0]
        };
    });

    // Local Storage State
    let notes = JSON.parse(localStorage.getItem('crm_notes')) || {};
    let tasks = JSON.parse(localStorage.getItem('crm_tasks')) || [];

    // --- DOM Elements ---
    const navItems = document.querySelectorAll('.nav-item');
    const views = document.querySelectorAll('.view');
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('sidebar');

    // Contacts View
    const contactsTableBody = document.getElementById('contactsTableBody');
    const contactSearch = document.getElementById('contactSearch');
    const statusFilter = document.getElementById('statusFilter');

    // Drawer
    const drawerOverlay = document.getElementById('drawerOverlay');
    const detailDrawer = document.getElementById('detailDrawer');
    const closeDrawerBtn = document.getElementById('closeDrawer');
    const noteInput = document.getElementById('noteInput');
    const addNoteBtn = document.getElementById('addNoteBtn');
    const notesList = document.getElementById('notesList');
    let currentContactId = null;

    // Pipeline View
    const kanbanBoard = document.getElementById('kanbanBoard');

    // Tasks View
    const taskForm = document.getElementById('taskForm');
    const taskContactSelect = document.getElementById('taskContact');
    const tasksContainer = document.getElementById('tasksContainer');
    const taskFilter = document.getElementById('taskFilter');

    // Reports View
    const barChartContainer = document.getElementById('barChartContainer');
    const donutChartContainer = document.getElementById('donutChartContainer');
    const donutLegend = document.getElementById('donutLegend');

    // --- Helpers ---
    const getInitials = (name) => name.split(' ').map(n => n[0]).join('').substring(0, 2);

    // --- Navigation ---
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            navItems.forEach(n => n.classList.remove('active'));
            item.classList.add('active');
            
            const target = item.getAttribute('data-view');
            views.forEach(v => v.classList.remove('active'));
            document.getElementById(`view-${target}`).classList.add('active');

            if (window.innerWidth <= 768) sidebar.classList.remove('mobile-open');

            // View-specific refreshes
            if (target === 'pipeline') renderPipeline();
            if (target === 'reports') renderReports();
        });
    });

    menuToggle.addEventListener('click', () => sidebar.classList.toggle('mobile-open'));

    // --- Contacts View ---
    const renderContacts = () => {
        const query = contactSearch.value.toLowerCase();
        const stat = statusFilter.value;

        const filtered = contacts.filter(c => {
            const matchQ = c.name.toLowerCase().includes(query) || c.company.toLowerCase().includes(query);
            const matchS = stat === 'All' || c.status === stat;
            return matchQ && matchS;
        });

        contactsTableBody.innerHTML = filtered.map(c => `
            <tr onclick="app.openContact(${c.id})">
                <td>
                    <div class="contact-cell">
                        <div class="avatar">${getInitials(c.name)}</div>
                        <strong>${c.name}</strong>
                    </div>
                </td>
                <td>${c.company}</td>
                <td>${c.email}</td>
                <td>${c.phone}</td>
                <td><span class="tag ${c.status}">${c.status}</span></td>
                <td>${c.lastContacted}</td>
            </tr>
        `).join('');
    };

    contactSearch.addEventListener('input', renderContacts);
    statusFilter.addEventListener('change', renderContacts);

    // --- Drawer Logic ---
    window.app = { openContact: (id) => {
        currentContactId = id;
        const c = contacts.find(x => x.id === id);
        
        document.getElementById('drwAvatar').textContent = getInitials(c.name);
        document.getElementById('drwName').textContent = c.name;
        document.getElementById('drwCompany').textContent = c.company;
        document.getElementById('drwStatus').textContent = c.status;
        document.getElementById('drwStatus').className = `tag mt-1 ${c.status}`;
        document.getElementById('drwEmail').textContent = c.email;
        document.getElementById('drwPhone').textContent = c.phone;

        // Fake Activity Timeline
        const timeline = document.getElementById('activityTimeline');
        timeline.innerHTML = `
            <div class="tl-item">
                <div class="tl-title">Moved to ${c.stage}</div>
                <div class="tl-date">${c.lastContacted}</div>
            </div>
            <div class="tl-item">
                <div class="tl-title">Added to CRM</div>
                <div class="tl-date">30 days ago</div>
            </div>
        `;

        renderNotes();

        drawerOverlay.classList.add('active');
        detailDrawer.classList.add('active');
    }};

    const closeDrawer = () => {
        drawerOverlay.classList.remove('active');
        detailDrawer.classList.remove('active');
        currentContactId = null;
    };

    closeDrawerBtn.addEventListener('click', closeDrawer);
    drawerOverlay.addEventListener('click', closeDrawer);

    // --- Notes Logic ---
    const renderNotes = () => {
        if (!currentContactId) return;
        const contactNotes = notes[currentContactId] || [];
        
        notesList.innerHTML = contactNotes.map(n => `
            <div class="note-item">
                <div class="note-text">${n.text}</div>
                <div class="note-meta">${n.date}</div>
                <button class="delete-note" onclick="app.deleteNote('${n.id}')">×</button>
            </div>
        `).join('');
    };

    addNoteBtn.addEventListener('click', () => {
        const text = noteInput.value.trim();
        if (!text || !currentContactId) return;

        if (!notes[currentContactId]) notes[currentContactId] = [];
        notes[currentContactId].unshift({
            id: Date.now().toString(),
            text: text,
            date: new Date().toLocaleString()
        });

        localStorage.setItem('crm_notes', JSON.stringify(notes));
        noteInput.value = '';
        renderNotes();
    });

    window.app.deleteNote = (noteId) => {
        if (!currentContactId) return;
        notes[currentContactId] = notes[currentContactId].filter(n => n.id !== noteId);
        localStorage.setItem('crm_notes', JSON.stringify(notes));
        renderNotes();
    };

    // --- Pipeline View (Drag and Drop) ---
    const renderPipeline = () => {
        kanbanBoard.innerHTML = PIPELINE_STAGES.map(stage => {
            const stageContacts = contacts.filter(c => c.stage === stage);
            
            const cardsHtml = stageContacts.map(c => `
                <div class="k-card" draggable="true" ondragstart="app.drag(event)" data-id="${c.id}">
                    <div class="k-card-title">${c.name}</div>
                    <div class="k-card-company">${c.company}</div>
                    <div class="k-card-footer">
                        <span>${c.status}</span>
                        <div class="avatar" style="width:24px;height:24px;font-size:10px;">${getInitials(c.name)}</div>
                    </div>
                </div>
            `).join('');

            return `
                <div class="k-column" ondragover="app.allowDrop(event)" ondrop="app.drop(event)" data-stage="${stage}">
                    <div class="k-header">
                        ${stage} <span class="k-count">${stageContacts.length}</span>
                    </div>
                    <div class="k-cards">
                        ${cardsHtml}
                    </div>
                </div>
            `;
        }).join('');
    };

    window.app.allowDrop = (ev) => ev.preventDefault();
    
    window.app.drag = (ev) => {
        ev.dataTransfer.setData("text", ev.target.getAttribute('data-id'));
    };
    
    window.app.drop = (ev) => {
        ev.preventDefault();
        const data = ev.dataTransfer.getData("text");
        const column = ev.target.closest('.k-column');
        
        if (column && data) {
            const newStage = column.getAttribute('data-stage');
            const contact = contacts.find(c => c.id == data);
            if (contact && contact.stage !== newStage) {
                contact.stage = newStage;
                // Re-render to update counts and UI
                renderPipeline();
            }
        }
    };

    // --- Tasks View ---
    const populateTaskContacts = () => {
        taskContactSelect.innerHTML = '<option value="">None</option>' + 
            contacts.map(c => `<option value="${c.name}">${c.name} - ${c.company}</option>`).join('');
    };

    const renderTasks = () => {
        const filter = taskFilter.value;
        let filtered = tasks;
        
        if (filter === 'complete') filtered = tasks.filter(t => t.completed);
        if (filter === 'incomplete') filtered = tasks.filter(t => !t.completed);

        tasksContainer.innerHTML = filtered.map(t => `
            <div class="task-item ${t.completed ? 'completed' : ''}">
                <input type="checkbox" ${t.completed ? 'checked' : ''} onchange="app.toggleTask(${t.id})">
                <div class="t-content">
                    <div class="t-title">${t.title}</div>
                    <div class="t-meta">
                        <span>Due: ${t.date}</span>
                        ${t.contact ? `<span>Contact: ${t.contact}</span>` : ''}
                        <span class="t-priority ${t.priority}">${t.priority}</span>
                    </div>
                </div>
                <button class="delete-note" onclick="app.deleteTask(${t.id})">×</button>
            </div>
        `).join('');
    };

    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        tasks.push({
            id: Date.now(),
            title: document.getElementById('taskTitle').value,
            date: document.getElementById('taskDate').value,
            contact: taskContactSelect.value,
            priority: document.getElementById('taskPriority').value,
            completed: false
        });
        localStorage.setItem('crm_tasks', JSON.stringify(tasks));
        taskForm.reset();
        renderTasks();
    });

    window.app.toggleTask = (id) => {
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            localStorage.setItem('crm_tasks', JSON.stringify(tasks));
            renderTasks();
        }
    };

    window.app.deleteTask = (id) => {
        tasks = tasks.filter(t => t.id !== id);
        localStorage.setItem('crm_tasks', JSON.stringify(tasks));
        renderTasks();
    };

    taskFilter.addEventListener('change', renderTasks);

    // --- Reports View (SVG Charts) ---
    const renderReports = () => {
        // 1. Pipeline Bar Chart
        const stageCounts = PIPELINE_STAGES.map(stage => contacts.filter(c => c.stage === stage).length);
        const maxStage = Math.max(...stageCounts) || 1;
        
        const svgW = 500;
        const chartH = 250;
        const barW = 40;
        const gap = svgW / PIPELINE_STAGES.length;

        let barHtml = `<svg viewBox="0 0 ${svgW} 300" width="100%" height="100%">`;
        PIPELINE_STAGES.forEach((stage, i) => {
            const h = (stageCounts[i] / maxStage) * chartH;
            const x = (i * gap) + (gap/2) - (barW/2);
            const y = chartH - h;
            
            barHtml += `<rect class="bar-rect" x="${x}" y="${y}" width="${barW}" height="${h}" rx="4"></rect>`;
            barHtml += `<text class="bar-val" x="${x + barW/2}" y="${y - 10}">${stageCounts[i]}</text>`;
            // Split long stage names
            const words = stage.split(' ');
            words.forEach((word, wi) => {
                barHtml += `<text class="bar-text" x="${x + barW/2}" y="${chartH + 20 + (wi*14)}">${word}</text>`;
            });
        });
        barHtml += `<line x1="0" y1="${chartH}" x2="${svgW}" y2="${chartH}" stroke="#E2E8F0" stroke-width="2"></line>`;
        barHtml += `</svg>`;
        barChartContainer.innerHTML = barHtml;

        // 2. Sources Donut Chart
        const sources = ["Organic", "Referral", "Outbound", "Event"];
        const sourceColors = ["#6366F1", "#10B981", "#F59E0B", "#EF4444"];
        const sourceCounts = sources.map(src => contacts.filter(c => c.source === src).length);
        const totalSources = sourceCounts.reduce((a,b)=>a+b, 0) || 1;

        let donutHtml = `<svg viewBox="0 0 40 40" width="200" height="200">`;
        let legendHtml = '';
        let offset = 25; // 12 o'clock

        sources.forEach((src, i) => {
            if (sourceCounts[i] > 0) {
                const percent = (sourceCounts[i] / totalSources) * 100;
                donutHtml += `<circle class="donut-segment" r="15.9155" cx="20" cy="20" fill="transparent" stroke="${sourceColors[i]}" stroke-width="6" stroke-dasharray="${percent} ${100 - percent}" stroke-dashoffset="${offset}"><title>${src}: ${sourceCounts[i]}</title></circle>`;
                offset -= percent;
                
                legendHtml += `
                    <div class="legend-item">
                        <div class="legend-color" style="background:${sourceColors[i]}"></div>
                        ${src} (${sourceCounts[i]})
                    </div>
                `;
            }
        });
        donutHtml += `</svg>`;
        
        donutChartContainer.innerHTML = donutHtml;
        donutLegend.innerHTML = legendHtml;
    };

    // --- Init ---
    renderContacts();
    populateTaskContacts();
    renderTasks();
});