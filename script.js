// Data store - load from localStorage or use sample data
let members = JSON.parse(localStorage.getItem('fc_members') || '[]');

if (members.length === 0) {
  members = [
    { id: 'M001', name: 'Arjun Sharma',  age: 28, gender: 'Male',   type: 'Gold',   date: '2024-01-15' },
    { id: 'M002', name: 'Priya Singh',   age: 34, gender: 'Female', type: 'Silver', date: '2024-02-20' },
    { id: 'M003', name: 'Rahul Gupta',   age: 22, gender: 'Male',   type: 'Bronze', date: '2024-03-10' },
    { id: 'M004', name: 'Sneha Patel',   age: 29, gender: 'Female', type: 'Gold',   date: '2024-04-05' },
  ];
  save();
}

let editingId = null;

// Save to localStorage and refresh UI
function save() {
  localStorage.setItem('fc_members', JSON.stringify(members));
  updateAll();
}

// Show a small notification at bottom-right
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
}

// Return badge HTML based on membership type
function badgeHTML(type) {
  const cls =
    type === 'Gold'   ? 'badge-gold' :
    type === 'Silver' ? 'badge-silver' : 'badge-bronze';
  return `<span class="badge ${cls}">${type}</span>`;
}

// Update Dashboard tab
function updateDashboard() {
  document.getElementById('stat-total').textContent  = members.length;
  document.getElementById('stat-gold').textContent   = members.filter(m => m.type === 'Gold').length;
  document.getElementById('stat-silver').textContent = members.filter(m => m.type === 'Silver').length;
  document.getElementById('stat-bronze').textContent = members.filter(m => m.type === 'Bronze').length;

  const recent = [...members].slice(-4).reverse();
  const tb = document.getElementById('recent-tbody');
  tb.innerHTML = recent.length
    ? recent.map(m =>
        `<tr>
          <td>${m.id}</td>
          <td>${m.name}</td>
          <td>${badgeHTML(m.type)}</td>
          <td>${m.date}</td>
        </tr>`
      ).join('')
    : `<tr><td colspan="4" class="empty">No members yet</td></tr>`;
}

// Update All Members tab
function updateMembersTable() {
  const tb = document.getElementById('members-tbody');
  tb.innerHTML = members.length
    ? members.map(m =>
        `<tr>
          <td>${m.id}</td>
          <td>${m.name}</td>
          <td>${m.age}</td>
          <td>${m.gender}</td>
          <td>${badgeHTML(m.type)}</td>
          <td>${m.date}</td>
          <td>
            <button class="btn-edit"   onclick="openEdit('${m.id}')">Edit</button>
            <button class="btn-danger" onclick="deleteMember('${m.id}')">Delete</button>
          </td>
        </tr>`
      ).join('')
    : `<tr><td colspan="7" class="empty">No members found</td></tr>`;
}

// Refresh all views
function updateAll() {
  updateDashboard();
  updateMembersTable();
  searchMembers();
}

// Switch between tabs
function showTab(tab) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav button').forEach(b => b.classList.remove('active'));

  document.getElementById(tab).classList.add('active');

  // Mark the correct nav button as active
  const labels = { dashboard: 'Dashboard', members: 'All Members', add: 'Add Member', search: 'Search' };
  document.querySelectorAll('.nav button').forEach(b => {
    if (b.textContent.trim() === labels[tab]) b.classList.add('active');
  });

  updateAll();
}

// Add a new member
function addMember() {
  const id     = document.getElementById('add-id').value.trim();
  const name   = document.getElementById('add-name').value.trim();
  const age    = parseInt(document.getElementById('add-age').value);
  const gender = document.getElementById('add-gender').value;
  const type   = document.getElementById('add-type').value;
  const date   = document.getElementById('add-date').value;

  // Validation
  if (!id || !name || !age || !gender || !type || !date) {
    toast('Please fill all fields');
    return;
  }
  if (members.find(m => m.id === id)) {
    toast('Member ID already exists');
    return;
  }
  if (age < 1 || age > 120) {
    toast('Please enter a valid age (1-120)');
    return;
  }

  members.push({ id, name, age, gender, type, date });
  save();

  // Clear form
  ['add-id', 'add-name', 'add-age', 'add-date'].forEach(f => {
    document.getElementById(f).value = '';
  });
  document.getElementById('add-gender').value = '';
  document.getElementById('add-type').value   = '';

  toast('Member added successfully!');
}

// Delete a member by ID
function deleteMember(id) {
  if (!confirm('Are you sure you want to delete this member?')) return;
  members = members.filter(m => m.id !== id);
  save();
  toast('Member deleted');
}

// Open edit modal
function openEdit(id) {
  const m = members.find(m => m.id === id);
  if (!m) return;
  editingId = id;
  document.getElementById('edit-name').value   = m.name;
  document.getElementById('edit-age').value    = m.age;
  document.getElementById('edit-gender').value = m.gender;
  document.getElementById('edit-type').value   = m.type;
  document.getElementById('edit-modal').classList.add('open');
}

// Close edit modal
function closeModal() {
  document.getElementById('edit-modal').classList.remove('open');
  editingId = null;
}

// Save edited member
function saveEdit() {
  const m = members.find(m => m.id === editingId);
  if (!m) return;

  const age = parseInt(document.getElementById('edit-age').value);
  if (age < 1 || age > 120) { toast('Invalid age'); return; }

  m.name   = document.getElementById('edit-name').value.trim()   || m.name;
  m.age    = age;
  m.gender = document.getElementById('edit-gender').value;
  m.type   = document.getElementById('edit-type').value;

  save();
  closeModal();
  toast('Member updated successfully!');
}

// Search members by name or ID
function searchMembers() {
  const q = document.getElementById('search-input').value.toLowerCase();
  const results = members.filter(m =>
    m.name.toLowerCase().includes(q) ||
    m.id.toLowerCase().includes(q)
  );
  const tb = document.getElementById('search-tbody');
  tb.innerHTML = results.length
    ? results.map(m =>
        `<tr>
          <td>${m.id}</td>
          <td>${m.name}</td>
          <td>${m.age}</td>
          <td>${badgeHTML(m.type)}</td>
          <td>${m.date}</td>
        </tr>`
      ).join('')
    : `<tr><td colspan="5" class="empty">No results found</td></tr>`;
}

// Run on page load
updateAll();
