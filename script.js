/* FreshHire — front-end interactions */

const API = 'api'; // PHP endpoints folder (e.g. api/login.php)
let currentUser = null;

const categories = [
  { icon: '💻', name: 'IT & Software', count: 2450 },
  { icon: '📊', name: 'Data & Analytics', count: 980 },
  { icon: '🎨', name: 'Design', count: 540 },
  { icon: '📣', name: 'Marketing', count: 720 },
  { icon: '💼', name: 'Finance', count: 410 },
  { icon: '🤝', name: 'Sales/BD', count: 1120 },
  { icon: '🛠️', name: 'Engineering', count: 860 },
  { icon: '✍️', name: 'Content', count: 320 },
];

const jobs = [
  { id: 1, title: 'Software Engineer Trainee', company: 'Infosys', logo: 'I', location: 'Bengaluru', type: 'Full-time', salary: '₹4.5 LPA', tags: ['Java', 'Spring', 'SQL'], desc: 'Join our 2025 fresher batch as a software engineer trainee. 3-month training followed by project allocation.' },
  { id: 2, title: 'Frontend Developer Intern', company: 'Zomato', logo: 'Z', location: 'Remote', type: 'Internship', salary: '₹25K/mo', tags: ['React', 'CSS', 'TypeScript'], desc: 'Work on consumer-facing web experiences. 6-month internship with PPO opportunity.' },
  { id: 3, title: 'Data Analyst — Fresher', company: 'Microsoft', logo: 'M', location: 'Hyderabad', type: 'Full-time', salary: '₹8 LPA', tags: ['SQL', 'Python', 'PowerBI'], desc: 'Analyze product usage data to drive decisions across Microsoft 365 teams.' },
  { id: 4, title: 'UI/UX Design Intern', company: 'Swiggy', logo: 'S', location: 'Bengaluru', type: 'Internship', salary: '₹30K/mo', tags: ['Figma', 'UX', 'Prototyping'], desc: 'Design delightful customer experiences for the Swiggy app.' },
  { id: 5, title: 'Associate Product Manager', company: 'Flipkart', logo: 'F', location: 'Bengaluru', type: 'Full-time', salary: '₹18 LPA', tags: ['Product', 'Analytics', 'A/B'], desc: 'Drive product initiatives for Flipkart\'s commerce platform.' },
  { id: 6, title: 'Backend Engineer', company: 'Razorpay', logo: 'R', location: 'Bengaluru', type: 'Full-time', salary: '₹14 LPA', tags: ['Node.js', 'Go', 'Postgres'], desc: 'Build scalable payment infrastructure used by millions of merchants.' },
  { id: 7, title: 'Digital Marketing Trainee', company: 'Nykaa', logo: 'N', location: 'Mumbai', type: 'Full-time', salary: '₹5 LPA', tags: ['SEO', 'Ads', 'Content'], desc: 'Plan and execute digital marketing campaigns across paid and organic channels.' },
  { id: 8, title: 'QA Engineer — Entry Level', company: 'TCS', logo: 'T', location: 'Pune', type: 'Full-time', salary: '₹3.8 LPA', tags: ['Selenium', 'Manual QA'], desc: 'Test enterprise applications for global clients.' },
  { id: 9, title: 'Content Writer Intern', company: 'Cred', logo: 'C', location: 'Remote', type: 'Internship', salary: '₹20K/mo', tags: ['Copywriting', 'SEO'], desc: 'Craft witty, sharp copy across product and marketing surfaces.' },
];

let visibleCount = 6;

/* ---------- API helper ---------- */
function api(endpoint, data) {
  return $.ajax({
    url: `${API}/${endpoint}.php`,
    method: data ? 'POST' : 'GET',
    contentType: 'application/json',
    data: data ? JSON.stringify(data) : undefined,
    dataType: 'json',
    xhrFields: { withCredentials: true },
  }).then(r => r, xhr => {
    const msg = xhr.responseJSON?.error || 'Request failed. Make sure PHP+MySQL is running.';
    return $.Deferred().reject(msg).promise();
  });
}

/* ---------- Render categories ---------- */
function renderCategories() {
  const html = categories.map(c => `
    <div class="cat-card" data-cat="${c.name}">
      <div class="cat-icon">${c.icon}</div>
      <h3>${c.name}</h3>
      <p>${c.count} jobs</p>
    </div>`).join('');
  $('#catGrid').html(html);
}

/* ---------- Render jobs ---------- */
function renderJobs(list) {
  if (!list.length) {
    $('#jobsGrid').html('<p style="color:var(--muted)">No jobs match your filters.</p>');
    return;
  }
  const html = list.slice(0, visibleCount).map(j => `
    <div class="job-card" data-id="${j.id}">
      <div class="job-head">
        <div class="company-logo">${j.logo}</div>
        <div>
          <h3>${j.title}</h3>
          <p>${j.company} · ${j.location}</p>
        </div>
      </div>
      <div class="job-meta">
        <span class="tag">${j.type}</span>
        ${j.tags.map(t => `<span class="tag">${t}</span>`).join('')}
      </div>
      <div class="job-foot">
        <span class="salary">${j.salary}</span>
        <button class="btn btn-outline view-btn" data-id="${j.id}">View &amp; Apply</button>
      </div>
    </div>`).join('');
  $('#jobsGrid').html(html);
}

/* ---------- Filter ---------- */
function applyFilters() {
  const kw = $('#searchKeyword').val()?.toLowerCase() || '';
  const loc = $('#searchLocation').val()?.toLowerCase() || '';
  const type = $('#filterType').val();
  const locFilter = $('#filterLoc').val();

  const filtered = jobs.filter(j => {
    const matchKw = !kw || j.title.toLowerCase().includes(kw) || j.company.toLowerCase().includes(kw) || j.tags.some(t => t.toLowerCase().includes(kw));
    const matchLoc = !loc || j.location.toLowerCase().includes(loc);
    const matchType = !type || j.type === type;
    const matchLocSel = !locFilter || j.location === locFilter;
    return matchKw && matchLoc && matchType && matchLocSel;
  });
  renderJobs(filtered);
}

function populateLocations() {
  const locs = [...new Set(jobs.map(j => j.location))];
  locs.forEach(l => $('#filterLoc').append(`<option>${l}</option>`));
}

/* ---------- Modal helpers ---------- */
function openModal(id) { $('#' + id).addClass('open'); }
function closeModal(el) { $(el).removeClass('open'); }
function closeAllModals() { $('.modal').removeClass('open'); }

/* ---------- Job detail modal ---------- */
function openJobModal(id) {
  const j = jobs.find(x => x.id === id);
  if (!j) return;
  const html = `
    <h2>${j.title}</h2>
    <p class="company">${j.company} · ${j.location}</p>
    <div class="meta-row">
      <span class="tag">${j.type}</span>
      <span class="tag">${j.salary}</span>
      ${j.tags.map(t => `<span class="tag">${t}</span>`).join('')}
    </div>
    <h4>About the role</h4>
    <p style="color:var(--muted)">${j.desc}</p>
    <h4>What you'll do</h4>
    <ul>
      <li>Collaborate with cross-functional teams</li>
      <li>Own end-to-end delivery of assigned modules</li>
      <li>Learn from senior engineers via code reviews and mentoring</li>
    </ul>
    <h4>Eligibility</h4>
    <ul>
      <li>2024 / 2025 graduates from any discipline</li>
      <li>Strong fundamentals and willingness to learn</li>
    </ul>
    <div class="apply-row">
      <button class="btn btn-primary" id="applyNow" data-id="${j.id}" data-title="${j.title} — ${j.company}">Apply Now</button>
      <button class="btn btn-ghost" id="saveJob">Save Job</button>
    </div>`;
  $('#modalBody').html(html);
  openModal('jobModal');
}

/* ---------- Auth UI ---------- */
function renderAuthUI() {
  if (currentUser) {
    $('#navCta').hide();
    $('#navUser').css('display', 'flex');
    $('#userPill').text('Hi, ' + currentUser.full_name.split(' ')[0]);
  } else {
    $('#navCta').css('display', 'flex');
    $('#navUser').hide();
  }
}

function refreshSession() {
  return api('me').then(r => { currentUser = r.user; renderAuthUI(); })
                  .catch(() => { currentUser = null; renderAuthUI(); });
}

/* ---------- Bind events ---------- */
$(function () {
  renderCategories();
  populateLocations();
  renderJobs(jobs);
  refreshSession();

  // Search & filters
  $('#searchForm').on('submit', e => { e.preventDefault(); visibleCount = 6; applyFilters(); $('html,body').animate({ scrollTop: $('#jobs').offset().top - 70 }, 500); });
  $('#filterType, #filterLoc').on('change', applyFilters);
  $('#loadMore').on('click', () => { visibleCount += 3; applyFilters(); });

  // Job cards
  $(document).on('click', '.view-btn', function (e) { e.stopPropagation(); openJobModal(parseInt($(this).data('id'))); });
  $(document).on('click', '.job-card', function () { openJobModal(parseInt($(this).data('id'))); });

  // Category cards
  $(document).on('click', '.cat-card', function () {
    const name = $(this).data('cat');
    $('#searchKeyword').val(name.split(' ')[0]);
    visibleCount = 6;
    applyFilters();
    $('html,body').animate({ scrollTop: $('#jobs').offset().top - 70 }, 500);
  });

  // Modal close (backdrop + ×)
  $(document).on('click', '.modal', function (e) { if (e.target === this) closeModal(this); });
  $(document).on('click', '[data-close]', function () { closeModal($(this).closest('.modal')); });

  // Switch between login/signup
  $(document).on('click', '[data-switch]', function (e) {
    e.preventDefault();
    closeAllModals();
    openModal($(this).data('switch') + 'Modal');
  });
  $('#profileBtn').on('click', () => openModal('profileModal'));
  $('#logoutBtn').on('click', () => api('logout', {}).always(refreshSession));

  // "How it works" step actions
  function scrollToJobs() {
    $('html,body').animate({ scrollTop: $('#jobs').offset().top - 70 }, 500);
  }
  $(document).on('click keydown', '.how-step', function (e) {
    if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    const action = $(this).data('action');
    if (action === 'create-profile') {
      if (currentUser) openModal('profileModal');
      else openModal('signupModal');
    } else if (action === 'discover-jobs') {
      scrollToJobs();
    } else if (action === 'apply-easily') {
      // Open the first visible job's apply flow (login enforced on Apply click)
      const firstId = $('.job-card').first().data('id');
      if (firstId) openJobModal(parseInt(firstId));
      else scrollToJobs();
    }
  });

  // Signup
  $('#signupForm').on('submit', function (e) {
    e.preventDefault();
    $('#signupErr').text('');
    const data = Object.fromEntries(new FormData(this));
    api('signup', data).then(r => {
      currentUser = r.user; renderAuthUI(); closeAllModals();
      openModal('profileModal');
      alert('Welcome! Please complete your profile.');
    }, msg => $('#signupErr').text(msg));
  });

  // Login
  $('#loginForm').on('submit', function (e) {
    e.preventDefault();
    $('#loginErr').text('');
    const data = Object.fromEntries(new FormData(this));
    api('login', data).then(r => {
      currentUser = r.user; renderAuthUI(); closeAllModals();
    }, msg => $('#loginErr').text(msg));
  });

  // Profile save
  $('#profileForm').on('submit', function (e) {
    e.preventDefault();
    $('#profileErr').text('');
    const data = Object.fromEntries(new FormData(this));
    api('profile', data).then(() => {
      closeAllModals();
      alert('Profile saved!');
    }, msg => $('#profileErr').text(msg));
  });

  // Apply Now (inside job modal) → opens apply form
  $(document).on('click', '#applyNow', function () {
    if (!currentUser) { closeAllModals(); openModal('loginModal'); alert('Please login to apply.'); return; }
    $('#applyJobId').val($(this).data('id'));
    $('#applyJobTitle').text($(this).data('title'));
    $('#applyErr').text('');
    $('#applyForm')[0].reset();
    $('#applyJobId').val($(this).data('id'));
    closeModal('#jobModal');
    openModal('applyModal');
  });

  // Submit application
  $('#applyForm').on('submit', function (e) {
    e.preventDefault();
    $('#applyErr').text('');
    const data = Object.fromEntries(new FormData(this));
    data.job_id = parseInt(data.job_id);
    api('apply', data).then(r => {
      closeAllModals();
      alert('Application submitted! ID #' + r.application_id);
    }, msg => $('#applyErr').text(msg));
  });

  $(document).on('click', '#saveJob', () => alert('Job saved to your profile.'));
});
