// Clave para almacenar el estado local en el navegador.
const STORAGE_KEY = 'escribania_data_v1';

// Datos precargados para la demo: clientes, documentos, firmas, agenda e historial.
const defaultState = {
  clients: [
    { id: 'c1', name: 'María Pérez', document: 'DNI 23.456.789', email: 'maria.perez@mail.com', status: 'Activo' },
    { id: 'c2', name: 'Empresa Soluciones S.A.', document: 'CUIT 30-12345678-9', email: 'contacto@soluciones.com', status: 'Activo' },
    { id: 'c3', name: 'Juan Ramírez', document: 'DNI 34.567.890', email: 'juan.ramirez@mail.com', status: 'Inactivo' }
  ],
  documents: [
    { id: 'd1', title: 'Contrato de compraventa', clientId: 'c1', type: 'Contrato', status: 'signed', date: '2026-05-02', fileName: 'contrato_compraventa.pdf' },
    { id: 'd2', title: 'Poder Notarial', clientId: 'c2', type: 'Poder', status: 'pending', date: '2026-05-12', fileName: 'poder_notarial.pdf' },
    { id: 'd3', title: 'Testamento', clientId: 'c3', type: 'Documento', status: 'rejected', date: '2026-04-28', fileName: 'testamento.pdf' },
    { id: 'd4', title: 'Declaración Jurada', clientId: 'c1', type: 'Declaración', status: 'expired', date: '2026-04-15', fileName: 'declaracion_jurada.pdf' },
    { id: 'd5', title: 'Escritura de hipoteca', clientId: 'c2', type: 'Escritura', status: 'pending', date: '2026-05-18', fileName: 'escritura_hipoteca.pdf' }
  ],
  signatures: [
    { id: 's1', documentId: 'd1', clientId: 'c1', assignedAt: '2026-05-02', status: 'Firmado', image: null },
    { id: 's2', documentId: 'd2', clientId: 'c2', assignedAt: '2026-05-12', status: 'Pendiente', image: null },
    { id: 's3', documentId: 'd3', clientId: 'c3', assignedAt: '2026-04-28', status: 'Rechazado', image: null }
  ],
  agenda: [
    { id: 'a1', title: 'Firma de poder notarial', when: '2026-05-20', clientId: 'c2', status: 'Confirmado' },
    { id: 'a2', title: 'Revisión de contrato', when: '2026-05-22', clientId: 'c1', status: 'Pendiente' },
    { id: 'a3', title: 'Entrega de testamento', when: '2026-05-25', clientId: 'c3', status: 'Confirmado' }
  ],
  history: [
    { id: 'h1', action: 'Documento firmado', documentId: 'd1', clientId: 'c1', date: '2026-05-02', outcome: 'Éxito' },
    { id: 'h2', action: 'Firma solicitada', documentId: 'd2', clientId: 'c2', date: '2026-05-12', outcome: 'Pendiente' },
    { id: 'h3', action: 'Documento rechazado', documentId: 'd3', clientId: 'c3', date: '2026-04-28', outcome: 'Rechazado' }
  ]
};

const state = loadState();
const elements = {
  pagePanels: document.querySelectorAll('.page-panel'),
  navLinks: document.querySelectorAll('.nav-link'),
  mainSearch: document.getElementById('mainSearch'),
  themeToggle: document.getElementById('themeToggle'),
  notificationCount: document.getElementById('notificationCount'),
  btnNewDocument: document.getElementById('btnNewDocument'),
  btnAddDocumentMobile: document.getElementById('btnAddDocumentMobile'),
  btnNewClient: document.getElementById('btnNewClient'),
  btnAddSignature: document.getElementById('btnAddSignature'),
  btnViewHistory: document.getElementById('btnViewHistory'),
  mobileMenuToggle: document.getElementById('mobileMenuToggle'),
  mobileBackdrop: document.getElementById('mobileBackdrop'),
  btnResetData: document.getElementById('btnResetData'),
  modalOverlay: document.getElementById('modalOverlay'),
  modalDialog: document.getElementById('modalDialog'),
  modalTitle: document.getElementById('modalTitle'),
  modalContent: document.getElementById('modalContent'),
  modalClose: document.getElementById('modalClose'),
  toastContainer: document.getElementById('toastContainer'),
  documentTable: document.querySelector('#documentTable tbody'),
  fullDocsTable: document.querySelector('#fullDocsTable tbody'),
  clientsTable: document.querySelector('#clientsTable tbody'),
  activityList: document.getElementById('activityList'),
  agendaList: document.getElementById('agendaList'),
  recentDocs: document.getElementById('recentDocs'),
  signatureGrid: document.getElementById('signatureGrid'),
  historyTable: document.querySelector('#historyTable tbody'),
  agendaBoard: document.getElementById('agendaBoard'),
  statSigned: document.getElementById('statSigned'),
  statPending: document.getElementById('statPending'),
  statClients: document.getElementById('statClients'),
  statExpired: document.getElementById('statExpired'),
  quickAlert: document.getElementById('quickAlert'),
  statusFilter: document.getElementById('statusFilter'),
  sortFilter: document.getElementById('sortFilter')
};

let currentSection = 'dashboard';
let activeTheme = localStorage.getItem('escribania_theme') || 'light';

function initializeApp() {
  applyTheme();
  updateDeviceMode();
  bindEvents();
  renderAllViews();
}

function bindEvents() {
  elements.themeToggle.addEventListener('click', toggleTheme);
  elements.modalClose.addEventListener('click', closeModal);
  elements.modalOverlay.addEventListener('click', (event) => {
    if (event.target === elements.modalOverlay) closeModal();
  });
  elements.navLinks.forEach((link) => {
    link.addEventListener('click', () => changeSection(link.dataset.section));
  });
  elements.btnNewDocument.addEventListener('click', () => openDocumentForm());
  elements.btnAddDocumentMobile.addEventListener('click', () => openDocumentForm());
  elements.btnNewClient.addEventListener('click', () => openClientForm());
  elements.btnAddSignature.addEventListener('click', openSignatureModal);
  elements.mobileMenuToggle.addEventListener('click', toggleMobileMenu);
  elements.mobileBackdrop.addEventListener('click', closeMobileMenu);
  window.addEventListener('resize', updateDeviceMode);
  elements.btnViewHistory.addEventListener('click', () => changeSection('historial'));
  elements.btnResetData.addEventListener('click', resetDemoData);
  elements.statusFilter.addEventListener('change', renderDocumentTable);
  elements.sortFilter.addEventListener('change', renderDocumentTable);
  elements.mainSearch.addEventListener('input', handleSearch);
  document.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.chip').forEach((btn) => btn.classList.remove('active'));
      chip.classList.add('active');
      elements.statusFilter.value = chip.dataset.filter;
      renderDocumentTable();
    });
  });
}

function changeSection(section) {
  currentSection = section;
  elements.pagePanels.forEach((panel) => panel.classList.remove('active'));
  document.getElementById(section).classList.add('active');
  elements.navLinks.forEach((link) => link.classList.toggle('active', link.dataset.section === section));
  closeMobileMenu();
}

function loadState() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (error) {
      console.error('Error al cargar localStorage:', error);
    }
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultState));
  return JSON.parse(JSON.stringify(defaultState));
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function applyTheme() {
  document.documentElement.classList.toggle('dark-mode', activeTheme === 'dark');
  localStorage.setItem('escribania_theme', activeTheme);
}

function toggleTheme() {
  activeTheme = activeTheme === 'light' ? 'dark' : 'light';
  applyTheme();
}

function renderAllViews() {
  renderStats();
  renderDocumentTable();
  renderClientsTable();
  renderActivity();
  renderAgenda();
  renderRecentDocs();
  renderSignatures();
  renderHistory();
  renderAgendaBoard();
  updateNotifications();
}

function renderStats() {
  const signed = state.documents.filter((doc) => doc.status === 'signed').length;
  const pending = state.documents.filter((doc) => doc.status === 'pending').length;
  const activeClients = state.clients.filter((client) => client.status === 'Activo').length;
  const expired = state.documents.filter((doc) => doc.status === 'expired').length;

  elements.statSigned.textContent = signed;
  elements.statPending.textContent = pending;
  elements.statClients.textContent = activeClients;
  elements.statExpired.textContent = expired;
  elements.quickAlert.textContent = expired > 0 ? `Tienes ${expired} documento(s) vencido(s). Atiende los plazos hoy.` : 'Las operaciones se mantienen estables. Todos los sistemas operativos funcionan correctamente.';
}

function renderDocumentTable() {
  const status = elements.statusFilter.value;
  const sort = elements.sortFilter.value;
  const searchTerm = elements.mainSearch.value.trim().toLowerCase();

  let filtered = [...state.documents];
  if (status !== 'all') {
    filtered = filtered.filter((doc) => doc.status === status);
  }

  if (searchTerm) {
    filtered = filtered.filter((doc) => {
      const client = findClient(doc.clientId);
      return doc.title.toLowerCase().includes(searchTerm) || doc.type.toLowerCase().includes(searchTerm) || client?.name.toLowerCase().includes(searchTerm);
    });
  }

  filtered.sort((a, b) => {
    if (sort === 'dateAsc') return new Date(a.date) - new Date(b.date);
    if (sort === 'nameAsc') return a.title.localeCompare(b.title);
    return new Date(b.date) - new Date(a.date);
  });

  elements.documentTable.innerHTML = '';
  elements.fullDocsTable.innerHTML = '';

  filtered.forEach((doc) => {
    const client = findClient(doc.clientId) || { name: 'Sin cliente' };
    const date = formatDate(doc.date);
    const statusLabel = buildStatusBadge(doc.status);

    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${doc.title}</td>
      <td>${client.name}</td>
      <td>${statusLabel}</td>
      <td>${date}</td>
      <td>${buildDocumentActions(doc.id)}</td>
    `;
    elements.documentTable.appendChild(row);

    const fullRow = document.createElement('tr');
    fullRow.innerHTML = `
      <td>${doc.title}</td>
      <td>${client.name}</td>
      <td>${doc.type}</td>
      <td>${statusLabel}</td>
      <td>${date}</td>
      <td>${buildDocumentActions(doc.id)}</td>
    `;
    elements.fullDocsTable.appendChild(fullRow);
  });
}

function buildDocumentActions(id) {
  return `
    <button class="btn-secondary" data-action="preview" data-id="${id}">Previsualizar</button>
    <button class="btn-secondary" data-action="sign" data-id="${id}">Firmar</button>
    <button class="btn-secondary" data-action="edit" data-id="${id}">Editar</button>
    <button class="btn-secondary" data-action="delete" data-id="${id}">Eliminar</button>
  `;
}

function renderClientsTable() {
  elements.clientsTable.innerHTML = '';
  state.clients.forEach((client) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${client.name}</td>
      <td>${client.document}</td>
      <td>${client.email}</td>
      <td>${client.status}</td>
      <td>
        <button class="btn-secondary" data-action="edit-client" data-id="${client.id}">Editar</button>
        <button class="btn-secondary" data-action="delete-client" data-id="${client.id}">Eliminar</button>
      </td>
    `;
    elements.clientsTable.appendChild(row);
  });
}

function renderActivity() {
  elements.activityList.innerHTML = '';
  const recent = state.history.slice().reverse().slice(0, 5);
  recent.forEach((event) => {
    const client = findClient(event.clientId) || { name: 'Sin cliente' };
    const item = document.createElement('li');
    item.className = 'activity-item';
    item.innerHTML = `
      <strong>${event.action}</strong>
      <span>${event.documentId} · ${client.name}</span>
      <span>${formatDate(event.date)} · ${event.outcome}</span>
    `;
    elements.activityList.appendChild(item);
  });
}

function renderAgenda() {
  elements.agendaList.innerHTML = '';
  const upcoming = state.agenda.slice(0, 5);
  upcoming.forEach((event) => {
    const client = findClient(event.clientId) || { name: 'Cliente' };
    const item = document.createElement('li');
    item.className = 'agenda-item';
    item.innerHTML = `
      <strong>${event.title}</strong>
      <span>${client.name}</span>
      <span>${formatDate(event.when)} · ${event.status}</span>
    `;
    elements.agendaList.appendChild(item);
  });
}

function renderRecentDocs() {
  elements.recentDocs.innerHTML = '';
  const recent = state.documents.slice().sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 4);
  recent.forEach((doc) => {
    const item = document.createElement('li');
    item.className = 'info-item';
    item.innerHTML = `
      <strong>${doc.title}</strong>
      <span>${findClient(doc.clientId)?.name || 'Sin cliente'}</span>
      <span>${buildStatusBadge(doc.status)}</span>
    `;
    elements.recentDocs.appendChild(item);
  });
}

function renderSignatures() {
  elements.signatureGrid.innerHTML = '';
  state.signatures.forEach((signature) => {
    const documentItem = findDocument(signature.documentId) || { title: 'Documento desconocido' };
    const client = findClient(signature.clientId) || { name: 'Cliente' };
    const preview = signature.image
      ? `<div class="signature-preview"><img src="${signature.image}" alt="Firma guardada" /></div>`
      : `<div class="signature-placeholder">No hay firma digital guardada.</div>`;

    const card = document.createElement('article');
    card.className = 'signature-card';
    card.innerHTML = `
      <div>
        <span class="eyebrow">${signature.status}</span>
        <h4>${documentItem.title}</h4>
        <div class="signature-info">
          <span>Cliente: ${client.name}</span>
          <span>Solicitud: ${formatDate(signature.assignedAt)}</span>
        </div>
      </div>
      ${preview}
      <div class="signature-actions">
        <button class="btn-primary" data-action="replace-signature" data-id="${signature.id}">${signature.image ? 'Reemplazar firma' : 'Agregar firma'}</button>
        <button class="btn-secondary" data-action="download-sign" data-id="${signature.id}">Descargar comprobante</button>
      </div>
    `;
    elements.signatureGrid.appendChild(card);
  });
}

function renderHistory() {
  elements.historyTable.innerHTML = '';
  state.history.slice().reverse().forEach((event) => {
    const client = findClient(event.clientId) || { name: 'Sin cliente' };
    const doc = findDocument(event.documentId) || { title: event.documentId };
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${event.action}</td>
      <td>${doc.title}</td>
      <td>${client.name}</td>
      <td>${formatDate(event.date)}</td>
      <td>${event.outcome}</td>
    `;
    elements.historyTable.appendChild(row);
  });
}

function renderAgendaBoard() {
  elements.agendaBoard.innerHTML = '';
  state.agenda.forEach((event) => {
    const client = findClient(event.clientId) || { name: 'Cliente' };
    const card = document.createElement('article');
    card.className = 'agenda-card';
    card.innerHTML = `
      <h4>${formatDate(event.when)}</h4>
      <p>${event.title}</p>
      <span>${client.name}</span>
      <span>${event.status}</span>
    `;
    elements.agendaBoard.appendChild(card);
  });
}

function updateNotifications() {
  const unread = state.documents.filter((doc) => doc.status === 'pending').length;
  elements.notificationCount.textContent = unread;
}

function handleSearch() {
  renderDocumentTable();
}

function findClient(id) {
  return state.clients.find((client) => client.id === id);
}

function findDocument(id) {
  return state.documents.find((doc) => doc.id === id);
}

function buildStatusBadge(status) {
  const mapping = {
    pending: '<span class="status-badge badge-pending">Pendiente</span>',
    signed: '<span class="status-badge badge-signed">Firmado</span>',
    rejected: '<span class="status-badge badge-rejected">Rechazado</span>',
    expired: '<span class="status-badge badge-expired">Vencido</span>'
  };
  return mapping[status] || `<span class="status-badge badge-pending">${status}</span>`;
}

function formatDate(date) {
  const parsed = new Date(date);
  return parsed.toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' });
}

function openDocumentForm(existingDoc = null) {
  elements.modalTitle.textContent = existingDoc ? 'Editar documento' : 'Nuevo documento';
  elements.modalContent.innerHTML = `
    <form id="documentForm" class="form-grid">
      <label>Título</label>
      <input type="text" name="title" required value="${existingDoc?.title || ''}" />
      <label>Cliente</label>
      <select name="clientId" required>${buildClientOptions(existingDoc?.clientId)}</select>
      <label>Tipo de documento</label>
      <input type="text" name="type" required value="${existingDoc?.type || ''}" />
      <label>Fecha de entrega</label>
      <input type="date" name="date" required value="${existingDoc?.date || ''}" />
      <label>Archivo PDF</label>
      <input type="file" name="file" accept="application/pdf" ${existingDoc ? '' : 'required'} />
      <div class="form-row">
        <button class="btn-primary" type="submit">Guardar documento</button>
        <button class="btn-secondary" type="button" id="cancelDoc">Cancelar</button>
      </div>
    </form>
  `;
  openModal();
  const form = document.getElementById('documentForm');
  form.addEventListener('submit', (event) => saveDocument(event, existingDoc));
  document.getElementById('cancelDoc').addEventListener('click', closeModal);
}

function buildClientOptions(selectedId = '') {
  return state.clients
    .map((client) => `<option value="${client.id}" ${client.id === selectedId ? 'selected' : ''}>${client.name}</option>`)
    .join('');
}

function saveDocument(event, existingDoc) {
  event.preventDefault();
  const form = event.target;
  const title = form.title.value.trim();
  const clientId = form.clientId.value;
  const type = form.type.value.trim();
  const date = form.date.value;
  const fileInput = form.file;
  const fileName = existingDoc?.fileName || (fileInput.files[0]?.name || 'documento.pdf');

  if (!title || !clientId || !type || !date) {
    toast('Completa todos los campos del formulario.', 'danger');
    return;
  }

  if (existingDoc) {
    existingDoc.title = title;
    existingDoc.clientId = clientId;
    existingDoc.type = type;
    existingDoc.date = date;
    existingDoc.fileName = fileName;
    toast('Documento actualizado correctamente.', 'success');
  } else {
    const newDocument = {
      id: `d${Date.now()}`,
      title,
      clientId,
      type,
      status: 'pending',
      date,
      fileName
    };
    state.documents.push(newDocument);
    state.history.push({ id: `h${Date.now()}`, action: 'Documento creado', documentId: newDocument.id, clientId, date: new Date().toISOString().slice(0, 10), outcome: 'Pendiente' });
    toast('Documento creado y asignado correctamente.', 'success');
  }

  saveState();
  renderAllViews();
  closeModal();
}

function openClientForm(existingClient = null) {
  elements.modalTitle.textContent = existingClient ? 'Editar cliente' : 'Nuevo cliente';
  elements.modalContent.innerHTML = `
    <form id="clientForm" class="form-grid">
      <label>Nombre completo o empresa</label>
      <input type="text" name="name" required value="${existingClient?.name || ''}" />
      <label>Documento</label>
      <input type="text" name="document" required value="${existingClient?.document || ''}" />
      <label>Correo electrónico</label>
      <input type="email" name="email" required value="${existingClient?.email || ''}" />
      <label>Estado</label>
      <select name="status">
        <option value="Activo" ${existingClient?.status === 'Activo' ? 'selected' : ''}>Activo</option>
        <option value="Inactivo" ${existingClient?.status === 'Inactivo' ? 'selected' : ''}>Inactivo</option>
      </select>
      <div class="form-row">
        <button class="btn-primary" type="submit">Guardar cliente</button>
        <button class="btn-secondary" type="button" id="cancelClient">Cancelar</button>
      </div>
    </form>
  `;
  openModal();
  const form = document.getElementById('clientForm');
  form.addEventListener('submit', (event) => saveClient(event, existingClient));
  document.getElementById('cancelClient').addEventListener('click', closeModal);
}

function saveClient(event, existingClient) {
  event.preventDefault();
  const form = event.target;
  const name = form.name.value.trim();
  const documentValue = form.document.value.trim();
  const email = form.email.value.trim();
  const status = form.status.value;

  if (!name || !documentValue || !email) {
    toast('Completa todos los campos del cliente.', 'danger');
    return;
  }

  if (existingClient) {
    existingClient.name = name;
    existingClient.document = documentValue;
    existingClient.email = email;
    existingClient.status = status;
    toast('Cliente actualizado correctamente.', 'success');
  } else {
    const newClient = { id: `c${Date.now()}`, name, document: documentValue, email, status };
    state.clients.push(newClient);
    toast('Cliente agregado a la escribanía.', 'success');
  }

  saveState();
  renderAllViews();
  closeModal();
}

let signatureCanvas = null;
let signatureContext = null;
let isSigning = false;
let currentSignatureId = null;

function isMobileDevice() {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

function updateDeviceMode() {
  document.body.classList.toggle('mobile-device', isMobileDevice());
  if (isMobileDevice()) document.body.classList.remove('sidebar-open');
}

function openSignatureModal(signatureId = null) {
  currentSignatureId = signatureId || state.signatures[0]?.id || null;
  const documentOptions = buildSignatureDocumentOptions(currentSignatureId);
  const selectedSignature = state.signatures.find((item) => item.id === currentSignatureId);
  elements.modalTitle.textContent = signatureId ? 'Agregar o reemplazar firma' : 'Agregar firma';
  elements.modalContent.innerHTML = `
    <div class="signature-modal">
      <div class="signature-form-row">
        <label for="signatureDocSelect">Documento asociado</label>
        <select id="signatureDocSelect">${documentOptions}</select>
      </div>
      <div class="signature-canvas-container">
        <div class="canvas-label">Firmar aquí</div>
        <canvas id="signatureCanvas"></canvas>
      </div>
      ${selectedSignature?.image ? `<div class="signature-preview-large-container"><span>Vista previa</span><img class="signature-preview-large" src="${selectedSignature.image}" alt="Firma guardada" /></div>` : ''}
      <div class="form-row signature-actions-row">
        <button class="btn-secondary" id="clearSignature">Limpiar firma</button>
        <button class="btn-secondary" id="cancelSignature">Cancelar</button>
        <button class="btn-primary" id="saveSignature">Guardar firma</button>
      </div>
    </div>
  `;
  openModal();
  initSignaturePad();
  document.getElementById('signatureDocSelect').addEventListener('change', (event) => {
    currentSignatureId = event.target.value;
  });
  document.getElementById('clearSignature').addEventListener('click', clearSignaturePad);
  document.getElementById('cancelSignature').addEventListener('click', closeModal);
  document.getElementById('saveSignature').addEventListener('click', saveCurrentSignature);
}

function buildSignatureDocumentOptions(selectedId = '') {
  return state.signatures
    .map((signature) => {
      const documentItem = findDocument(signature.documentId) || { title: 'Documento desconocido' };
      return `<option value="${signature.id}" ${signature.id === selectedId ? 'selected' : ''}>${documentItem.title} · ${signature.status}</option>`;
    })
    .join('');
}

function initSignaturePad() {
  signatureCanvas = document.getElementById('signatureCanvas');
  signatureContext = signatureCanvas.getContext('2d');
  resizeSignatureCanvas();
  window.removeEventListener('resize', resizeSignatureCanvas);
  window.addEventListener('resize', resizeSignatureCanvas);
  signatureCanvas.addEventListener('pointerdown', startSignature);
  signatureCanvas.addEventListener('pointermove', drawSignature);
  signatureCanvas.addEventListener('pointerup', endSignature);
  signatureCanvas.addEventListener('pointerleave', endSignature);
  signatureCanvas.addEventListener('pointercancel', endSignature);
  signatureCanvas.style.touchAction = 'none';
  clearSignaturePad();
}

function resizeSignatureCanvas() {
  if (!signatureCanvas || !signatureContext) return;
  const container = signatureCanvas.parentElement;
  const width = Math.max(280, Math.min(720, container.clientWidth));
  const height = isMobileDevice() ? 260 : 320;
  const ratio = window.devicePixelRatio || 1;
  signatureCanvas.width = width * ratio;
  signatureCanvas.height = height * ratio;
  signatureCanvas.style.width = `${width}px`;
  signatureCanvas.style.height = `${height}px`;
  signatureContext.setTransform(ratio, 0, 0, ratio, 0, 0);
  signatureContext.strokeStyle = '#0f74ff';
  signatureContext.lineWidth = isMobileDevice() ? 4 : 3;
  signatureContext.lineCap = 'round';
  signatureContext.lineJoin = 'round';
  clearSignaturePad();
}

function startSignature(event) {
  isSigning = true;
  const point = getCanvasEventPosition(event);
  signatureContext.beginPath();
  signatureContext.moveTo(point.x, point.y);
  event.preventDefault();
}

function drawSignature(event) {
  if (!isSigning) return;
  const point = getCanvasEventPosition(event);
  signatureContext.lineTo(point.x, point.y);
  signatureContext.stroke();
  event.preventDefault();
}

function endSignature() {
  if (!isSigning) return;
  isSigning = false;
  signatureContext.closePath();
}

function getCanvasEventPosition(event) {
  const rect = signatureCanvas.getBoundingClientRect();
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top
  };
}

function clearSignaturePad() {
  if (!signatureCanvas || !signatureContext) return;
  signatureContext.clearRect(0, 0, signatureCanvas.width, signatureCanvas.height);
  signatureContext.fillStyle = 'rgba(255,255,255,0)';
  signatureContext.fillRect(0, 0, signatureCanvas.width, signatureCanvas.height);
}

function saveCurrentSignature() {
  if (!currentSignatureId || !signatureCanvas) {
    toast('Selecciona un documento válido para firmar.', 'danger');
    return;
  }

  const imageData = signatureCanvas.toDataURL('image/png');
  if (imageData.length < 2000) {
    toast('Dibuja tu firma antes de guardar.', 'danger');
    return;
  }

  const signature = state.signatures.find((item) => item.id === currentSignatureId);
  if (!signature) {
    toast('No se encontró la firma seleccionada.', 'danger');
    return;
  }

  signature.image = imageData;
  saveState();
  renderAllViews();
  closeModal();
  toast('Firma guardada correctamente.', 'success');
}

function toggleMobileMenu() {
  document.body.classList.toggle('sidebar-open');
}

function closeMobileMenu() {
  document.body.classList.remove('sidebar-open');
}

function openModal() {
  elements.modalOverlay.classList.add('active');
  elements.modalOverlay.setAttribute('aria-hidden', 'false');
}

function closeModal() {
  elements.modalOverlay.classList.remove('active');
  elements.modalOverlay.setAttribute('aria-hidden', 'true');
  elements.modalContent.innerHTML = '';
}

function toast(message, type = 'info') {
  const notification = document.createElement('div');
  notification.className = 'toast';
  notification.innerHTML = `
    <span>${message}</span>
    <button aria-label="Cerrar">✕</button>
  `;

  if (type === 'success') notification.style.background = '#0b69ff';
  if (type === 'danger') notification.style.background = '#dc2626';
  if (type === 'warning') notification.style.background = '#f59e0b';

  const closeBtn = notification.querySelector('button');
  closeBtn.addEventListener('click', () => notification.remove());
  elements.toastContainer.appendChild(notification);
  setTimeout(() => notification.remove(), 4200);
}

function generateRandomSignature() {
  const pendingDocs = state.documents.filter((doc) => doc.status === 'pending');
  if (!pendingDocs.length) {
    toast('No hay documentos pendientes para firmar.', 'warning');
    return;
  }

  const doc = pendingDocs[0];
  const client = findClient(doc.clientId);
  const newSignature = {
    id: `s${Date.now()}`,
    documentId: doc.id,
    clientId: doc.clientId,
    assignedAt: new Date().toISOString().slice(0, 10),
    status: 'Pendiente'
  };
  state.signatures.push(newSignature);
  state.history.push({ id: `h${Date.now() + 1}`, action: 'Firma digital generada', documentId: doc.id, clientId: doc.clientId, date: new Date().toISOString().slice(0, 10), outcome: 'Pendiente' });
  saveState();
  renderAllViews();
  toast(`Firma generada para ${client?.name || 'el cliente'}`, 'success');
}

function setupGlobalActions() {
  document.body.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    const action = button.dataset.action;
    const id = button.dataset.id;

    if (!action || !id) return;
    switch (action) {
      case 'preview':
        previewDocument(id);
        break;
      case 'sign':
        confirmDocumentSignature(id);
        break;
      case 'edit':
        editDocument(id);
        break;
      case 'delete':
        confirmDeletion(id, 'document');
        break;
      case 'edit-client':
        editClient(id);
        break;
      case 'delete-client':
        confirmDeletion(id, 'client');
        break;
      case 'confirm-sign':
        confirmSignature(id);
        break;
      case 'replace-signature':
        openSignatureModal(id);
        break;
      case 'download-sign':
        downloadReceipt(id);
        break;
      default:
        break;
    }
  });
}

function previewDocument(documentId) {
  const doc = findDocument(documentId);
  const client = findClient(doc.clientId);
  elements.modalTitle.textContent = `Previsualizar — ${doc.title}`;
  elements.modalContent.innerHTML = `
    <div class="form-grid">
      <p><strong>Cliente:</strong> ${client?.name || 'Sin cliente'}</p>
      <p><strong>Tipo:</strong> ${doc.type}</p>
      <p><strong>Estado:</strong> ${doc.status}</p>
      <p><strong>Archivo:</strong> ${doc.fileName}</p>
      <div class="form-row">
        <p>Esta vista previa simula un documento PDF. En el futuro puede reemplazarse con un visor real.</p>
      </div>
      <div class="form-row">
        <button class="btn-primary" data-action="sign" data-id="${doc.id}">Firmar documento</button>
      </div>
    </div>
  `;
  openModal();
}

function confirmDocumentSignature(documentId) {
  const doc = findDocument(documentId);
  elements.modalTitle.textContent = `Firmar documento — ${doc.title}`;
  elements.modalContent.innerHTML = `
    <div class="form-grid">
      <p>Confirma la firma digital del documento seleccionado.</p>
      <div class="form-row">
        <button class="btn-primary" id="confirmSignButton">Confirmar firma</button>
        <button class="btn-secondary" id="cancelSignButton">Cancelar</button>
      </div>
    </div>
  `;
  openModal();
  document.getElementById('confirmSignButton').addEventListener('click', () => {
    signDocument(documentId);
    closeModal();
  });
  document.getElementById('cancelSignButton').addEventListener('click', closeModal);
}

function signDocument(documentId) {
  const doc = findDocument(documentId);
  if (!doc) return;
  doc.status = 'signed';
  const signatureEntry = state.signatures.find((item) => item.documentId === documentId && item.status === 'Pendiente');
  if (signatureEntry) signatureEntry.status = 'Firmado';

  state.history.push({ id: `h${Date.now()}`, action: 'Documento firmado', documentId, clientId: doc.clientId, date: new Date().toISOString().slice(0, 10), outcome: 'Firmado' });
  saveState();
  renderAllViews();
  toast('Documento firmado con éxito.', 'success');
}

function editDocument(documentId) {
  const doc = findDocument(documentId);
  if (!doc) return;
  openDocumentForm(doc);
}

function editClient(clientId) {
  const client = findClient(clientId);
  if (!client) return;
  openClientForm(client);
}

function confirmDeletion(itemId, type) {
  const title = type === 'client' ? 'Eliminar cliente' : 'Eliminar documento';
  elements.modalTitle.textContent = title;
  elements.modalContent.innerHTML = `
    <div class="form-grid">
      <p>¿Estás seguro de que deseas eliminar este ${type}? Esta acción no se puede deshacer.</p>
      <div class="form-row">
        <button class="btn-primary" id="confirmDelete">Sí, eliminar</button>
        <button class="btn-secondary" id="cancelDelete">Cancelar</button>
      </div>
    </div>
  `;
  openModal();
  document.getElementById('confirmDelete').addEventListener('click', () => {
    if (type === 'client') removeClient(itemId);
    else removeDocument(itemId);
    closeModal();
  });
  document.getElementById('cancelDelete').addEventListener('click', closeModal);
}

function removeDocument(documentId) {
  state.documents = state.documents.filter((doc) => doc.id !== documentId);
  state.history.push({ id: `h${Date.now()}`, action: 'Documento eliminado', documentId, clientId: '', date: new Date().toISOString().slice(0, 10), outcome: 'Eliminado' });
  saveState();
  renderAllViews();
  toast('Documento eliminado correctamente.', 'success');
}

function removeClient(clientId) {
  state.clients = state.clients.filter((client) => client.id !== clientId);
  state.documents = state.documents.filter((doc) => doc.clientId !== clientId);
  state.signatures = state.signatures.filter((signature) => signature.clientId !== clientId);
  saveState();
  renderAllViews();
  toast('Cliente eliminado junto a sus documentos vinculados.', 'success');
}

function confirmSignature(signatureId) {
  const signature = state.signatures.find((item) => item.id === signatureId);
  if (!signature) return;
  const doc = findDocument(signature.documentId);
  if (doc) doc.status = 'signed';
  signature.status = 'Firmado';
  state.history.push({ id: `h${Date.now()}`, action: 'Firma confirmada', documentId: signature.documentId, clientId: signature.clientId, date: new Date().toISOString().slice(0, 10), outcome: 'Firmado' });
  saveState();
  renderAllViews();
  toast('Firma confirmada y guardada.', 'success');
}

function downloadReceipt(signatureId) {
  const signature = state.signatures.find((item) => item.id === signatureId);
  if (!signature) {
    toast('No se encontró el comprobante.', 'danger');
    return;
  }
  const doc = findDocument(signature.documentId);
  const client = findClient(signature.clientId);
  const content = `Comprobante de firma\nDocumento: ${doc?.title || 'Desconocido'}\nCliente: ${client?.name || 'Desconocido'}\nEstado: ${signature.status}\nFecha: ${formatDate(signature.assignedAt)}`;
  const file = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = `comprobante_${signature.id}.txt`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  toast('Comprobante descargado.', 'success');
}

function resetDemoData() {
  if (!confirm('Deseas restablecer los datos de demostración?')) return;
  Object.assign(state, JSON.parse(JSON.stringify(defaultState)));
  saveState();
  renderAllViews();
  toast('Datos de demostración restaurados.', 'success');
}

function init() {
  setupGlobalActions();
  initializeApp();
  registerServiceWorker();
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js')
        .then((registration) => {
          console.log('Service Worker registrado con éxito en scope:', registration.scope);
        })
        .catch((error) => {
          console.warn('Error al registrar el Service Worker:', error);
        });
    });
  }
}

init();
