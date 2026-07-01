// --- Global Database State ---
const db = {
  skills: [],
  students: [],
  internships: []
};

const state = {
  activeView: "home",
  selectedStudentId: null
};

// --- Initialization ---
document.addEventListener("DOMContentLoaded", () => {
  initDatabase();
  initRouter();
  initForms();
  initRecommendationsSearch();
  
  renderSkillsData();
  renderStudentsData();
  renderInternshipsData();
  refreshFormSkillsCheckboxes();
});

// --- LocalStorage Integration ---
function initDatabase() {
  const savedSkills = localStorage.getItem("internconnect_v4_skills");
  if (savedSkills) {
    try { db.skills = JSON.parse(savedSkills); } catch { db.skills = [...window.DEFAULT_SKILLS]; }
  } else {
    db.skills = [...window.DEFAULT_SKILLS];
    saveSkills();
  }
  
  const savedStudents = localStorage.getItem("internconnect_v4_students");
  if (savedStudents) {
    try { db.students = JSON.parse(savedStudents); } catch { db.students = [...window.DEFAULT_STUDENTS]; }
  } else {
    db.students = [...window.DEFAULT_STUDENTS];
    saveStudents();
  }
  
  const savedInternships = localStorage.getItem("internconnect_v4_internships");
  if (savedInternships) {
    try { db.internships = JSON.parse(savedInternships); } catch { db.internships = [...window.DEFAULT_INTERNSHIPS]; }
  } else {
    db.internships = [...window.DEFAULT_INTERNSHIPS];
    saveInternships();
  }
}

function saveSkills() { localStorage.setItem("internconnect_v4_skills", JSON.stringify(db.skills)); }
function saveStudents() { localStorage.setItem("internconnect_v4_students", JSON.stringify(db.students)); }
function saveInternships() { localStorage.setItem("internconnect_v4_internships", JSON.stringify(db.internships)); }

// --- Helpers ---
function getSkillName(skillObj) {
  if (!skillObj) return "";
  if (typeof skillObj === "string") return skillObj;
  return skillObj.name || "";
}

function getRandomColor() {
  const colors = ["#4f46e5", "#06b6d4", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];
  return colors[Math.floor(Math.random() * colors.length)];
}

// --- SPA Router ---
function initRouter() {
  const navItems = document.querySelectorAll(".nav-item");
  const views = document.querySelectorAll(".app-view");
  
  function switchView(viewId) {
    state.activeView = viewId;
    
    navItems.forEach(item => {
      if (item.getAttribute("data-view") === viewId) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }
    });
    
    views.forEach(view => {
      if (view.id === `view-${viewId}`) {
        view.classList.add("active");
      } else {
        view.classList.remove("active");
      }
    });
    
    if (viewId === "student") {
      refreshFormSkillsCheckboxes();
      renderStudentsData();
    } else if (viewId === "skills") {
      renderSkillsData();
    } else if (viewId === "internships") {
      refreshFormSkillsCheckboxes();
      renderInternshipsData();
    } else if (viewId === "recommendations") {
      if (state.selectedStudentId) {
        recalculateRecommendations();
      }
    }
  }
  
  navItems.forEach(item => {
    item.addEventListener("click", () => switchView(item.getAttribute("data-view")));
  });
  
  const menuCards = document.querySelectorAll(".menu-card");
  menuCards.forEach(card => {
    card.addEventListener("click", () => switchView(card.getAttribute("data-shortcut")));
  });
  
  window.routerSwitch = switchView;
}

// --- Form Handlers ---
function initForms() {
  const addStudentForm = document.getElementById("add-student-form");
  addStudentForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const nameInput = document.getElementById("student-name");
    const emailInput = document.getElementById("student-email");
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    
    const checkedSkills = [];
    const activeBadges = document.querySelectorAll("#student-skills-pool .badge-skill.active");
    activeBadges.forEach(badge => checkedSkills.push(badge.textContent));
    
    if (name && email) {
      let maxNum = 0;
      db.students.forEach(s => {
        const parts = s.id.split("-");
        if (parts.length === 2) {
          const num = parseInt(parts[1]);
          if (!isNaN(num) && num > maxNum) maxNum = num;
        }
      });
      const nextId = `STU-${maxNum + 1}`;
      
      const newStudent = {
        id: nextId,
        name: name,
        email: email,
        skills: checkedSkills
      };
      
      db.students.push(newStudent);
      saveStudents();
      
      nameInput.value = "";
      emailInput.value = "";
      document.querySelectorAll("#student-skills-pool .badge-skill").forEach(b => b.classList.remove("active"));
      
      renderStudentsData();
      alert(`Student profile successfully registered with ID: ${nextId}`);
    }
  });
  
  const addSkillForm = document.getElementById("add-skill-form");
  addSkillForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const skillNameInput = document.getElementById("skill-name");
    const skillCatInput = document.getElementById("skill-category");
    const name = skillNameInput.value.trim();
    const category = skillCatInput.value.trim();
    
    if (name && category) {
      const duplicate = db.skills.some(s => getSkillName(s).toLowerCase() === name.toLowerCase());
      if (duplicate) {
        alert("Skill already exists in database!");
        return;
      }
      
      db.skills.push({ name, category });
      saveSkills();
      
      skillNameInput.value = "";
      skillCatInput.value = "";
      
      renderSkillsData();
      refreshFormSkillsCheckboxes();
      alert(`New skill badge "${name}" logged under category "${category}".`);
    }
  });
  
  const addIntForm = document.getElementById("add-internship-form");
  addIntForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("int-title").value.trim();
    const company = document.getElementById("int-company").value.trim();
    const domain = document.getElementById("int-domain").value.trim();
    const desc = document.getElementById("int-desc").value.trim();
    
    const checkedSkills = [];
    const activeBadges = document.querySelectorAll("#int-skills-pool .badge-skill.active");
    activeBadges.forEach(badge => checkedSkills.push(badge.textContent));
    
    if (checkedSkills.length === 0) {
      alert("Please select at least one required skill!");
      return;
    }
    
    let maxNum = 0;
    db.internships.forEach(o => {
      const parts = o.id.split("-");
      if (parts.length === 2) {
        const num = parseInt(parts[1]);
        if (!isNaN(num) && num > maxNum) maxNum = num;
      }
    });
    const nextId = `INT-${maxNum + 1}`;
    
    const newInt = {
      id: nextId,
      title: title,
      company: company,
      domain: domain,
      logoText: company.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase(),
      logoColor: getRandomColor(),
      category: domain,
      duration: "6 Months",
      stipend: "$1,500/mo",
      location: "Remote",
      description: desc,
      requiredSkills: checkedSkills
    };
    
    db.internships.push(newInt);
    saveInternships();
    
    document.getElementById("int-title").value = "";
    document.getElementById("int-company").value = "";
    document.getElementById("int-domain").value = "";
    document.getElementById("int-desc").value = "";
    document.querySelectorAll("#int-skills-pool .badge-skill").forEach(b => b.classList.remove("active"));
    
    renderInternshipsData();
    alert(`Internship vacancy "${title}" posted successfully.`);
  });
}

// --- Dynamic Badge Generation ---
function refreshFormSkillsCheckboxes() {
  const studPool = document.getElementById("student-skills-pool");
  const intPool = document.getElementById("int-skills-pool");
  
  studPool.innerHTML = "";
  intPool.innerHTML = "";
  
  db.skills.forEach(skillObj => {
    const skillName = getSkillName(skillObj);
    
    const badgeStud = document.createElement("span");
    badgeStud.className = "badge badge-skill";
    badgeStud.textContent = skillName;
    badgeStud.addEventListener("click", () => badgeStud.classList.toggle("active"));
    studPool.appendChild(badgeStud);
    
    const badgeInt = document.createElement("span");
    badgeInt.className = "badge badge-skill";
    badgeInt.textContent = skillName;
    badgeInt.addEventListener("click", () => badgeInt.classList.toggle("active"));
    intPool.appendChild(badgeInt);
  });
}

// --- Data Renderers ---
function renderSkillsData() {
  const pool = document.getElementById("skills-database-pool");
  pool.innerHTML = "";
  
  db.skills.forEach(skillObj => {
    const name = getSkillName(skillObj);
    const category = skillObj.category || "General";
    
    const badge = document.createElement("span");
    badge.className = "badge badge-skill";
    badge.textContent = name;
    badge.title = `Category: ${category}`;
    pool.appendChild(badge);
  });
}

function renderStudentsData() {
  const container = document.getElementById("student-roster-list");
  container.innerHTML = "";
  
  if (db.students.length === 0) {
    container.innerHTML = `<div class="roster-empty">No students added yet.</div>`;
    return;
  }
  
  db.students.forEach(student => {
    const item = document.createElement("div");
    item.className = "roster-item";
    
    const badgesHtml = student.skills.map(s => `<span class="badge badge-success" style="font-size: 0.65rem;">${s}</span>`).join(" ");
    
    item.innerHTML = `
      <div>
        <div class="roster-item-title">${student.name} <span style="font-size: 0.72rem; color: var(--color-cyan); font-weight: normal; margin-left: 8px;">(${student.id})</span></div>
        <div class="roster-item-subtitle" style="margin-bottom: 8px;">📧 ${student.email}</div>
        <div class="badge-container">${badgesHtml || '<span style="color: var(--text-dark); font-size: 0.75rem;">No skills registered</span>'}</div>
      </div>
      <div>
        <button class="btn btn-danger btn-small" onclick="deleteStudent('${student.id}')">Delete</button>
      </div>
    `;
    container.appendChild(item);
  });
}

window.deleteStudent = function(studentId) {
  if (confirm("Are you sure you want to remove this student profile?")) {
    db.students = db.students.filter(s => s.id !== studentId);
    saveStudents();
    renderStudentsData();
    
    if (state.selectedStudentId === studentId) {
      state.selectedStudentId = null;
      document.getElementById("recommendations-dashboard").style.display = "none";
    }
  }
};

function renderInternshipsData() {
  const container = document.getElementById("internship-directory-list");
  container.innerHTML = "";
  
  if (db.internships.length === 0) {
    container.innerHTML = `<div class="roster-empty">No internships added yet.</div>`;
    return;
  }
  
  db.internships.forEach(opp => {
    const item = document.createElement("div");
    item.className = "roster-item";
    
    const badgesHtml = opp.requiredSkills.map(s => `<span class="badge badge-skill" style="font-size: 0.65rem;">${s}</span>`).join(" ");
    
    item.innerHTML = `
      <div>
        <div class="roster-item-title">${opp.title} <span style="font-size: 0.72rem; color: var(--color-cyan); font-weight: normal; margin-left: 8px;">(${opp.id})</span></div>
        <div class="roster-item-subtitle" style="margin-bottom: 8px;">🏢 ${opp.company} • 📍 ${opp.location} • 💼 Domain: ${opp.domain}</div>
        <div class="badge-container">${badgesHtml}</div>
      </div>
      <div>
        <button class="btn btn-danger btn-small" onclick="deleteInternship('${opp.id}')">Remove</button>
      </div>
    `;
    container.appendChild(item);
  });
}

window.deleteInternship = function(id) {
  if (confirm("Are you sure you want to delete this internship vacancy?")) {
    db.internships = db.internships.filter(o => o.id !== id);
    saveInternships();
    renderInternshipsData();
  }
};

// --- Recommendations Search ---
function initRecommendationsSearch() {
  const searchBtn = document.getElementById("student-search-btn");
  const searchInput = document.getElementById("student-search-id");
  
  function performLookup() {
    const query = searchInput.value.trim().toLowerCase();
    
    if (!query) {
      alert("Please enter a Student ID to search!");
      return;
    }
    
    const student = db.students.find(s => 
      s.id.toLowerCase() === query || 
      s.name.toLowerCase() === query || 
      s.email.toLowerCase() === query
    );
    
    const dashboard = document.getElementById("recommendations-dashboard");
    
    if (student) {
      state.selectedStudentId = student.id;
      
      document.getElementById("sidebar-student-id").textContent = student.id;
      document.getElementById("sidebar-student-name").textContent = student.name;
      document.getElementById("sidebar-student-email").textContent = student.email;
      
      renderStudentSkillsSidebar(student);
      dashboard.style.display = "grid";
      recalculateRecommendations();
    } else {
      dashboard.style.display = "none";
      alert("Student ID not found! Try searching your registered Student ID.");
    }
  }
  
  searchBtn.addEventListener("click", performLookup);
  searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") performLookup();
  });

  const shortcutStu1 = document.getElementById("shortcut-stu1");
  const shortcutStu2 = document.getElementById("shortcut-stu2");
  const shortcutStu3 = document.getElementById("shortcut-stu3");

  if (shortcutStu1) shortcutStu1.onclick = () => { searchInput.value = "STU-1"; performLookup(); };
  if (shortcutStu2) shortcutStu2.onclick = () => { searchInput.value = "STU-2"; performLookup(); };
  if (shortcutStu3) shortcutStu3.onclick = () => { searchInput.value = "STU-3"; performLookup(); };
}

function renderStudentSkillsSidebar(student) {
  const skillsBadgeContainer = document.getElementById("sidebar-student-skills");
  skillsBadgeContainer.innerHTML = student.skills.map(s => `<span class="badge badge-success" style="font-size: 0.65rem;">${s}</span>`).join(" ");
  if (student.skills.length === 0) {
    skillsBadgeContainer.innerHTML = `<span style="font-size: 0.75rem; color: var(--text-dark);">No skills acquired</span>`;
  }
}

// --- Matchmaking Compatibility Algorithm ---
function recalculateRecommendations() {
  const list = document.getElementById("ranked-recommendations-list");
  list.innerHTML = "";
  
  const student = db.students.find(s => s.id === state.selectedStudentId);
  if (!student) return;
  
  if (db.internships.length === 0) {
    list.innerHTML = `<div class="glass-panel" style="text-align: center; color: var(--text-muted); padding: 30px;">No active internships posted in the directory.</div>`;
    return;
  }
  
  const ranked = db.internships.map(opp => {
    const matching = opp.requiredSkills.filter(s => student.skills.includes(s));
    const score = opp.requiredSkills.length > 0 ? Math.round((matching.length / opp.requiredSkills.length) * 100) : 100;
    return {
      ...opp,
      matchScore: score,
      matchingSkills: matching,
      missingSkills: opp.requiredSkills.filter(s => !student.skills.includes(s))
    };
  });
  
  ranked.sort((a, b) => b.matchScore - a.matchScore);
  
  ranked.forEach(opp => {
    const card = document.createElement("div");
    card.className = "rec-match-card";
    
    let barColor = "var(--color-danger)";
    let badgeClass = "badge-danger";
    if (opp.matchScore >= 80) {
      barColor = "var(--color-success)";
      badgeClass = "badge-success";
    } else if (opp.matchScore >= 50) {
      barColor = "var(--color-warning)";
      badgeClass = "badge-warning";
    } else if (opp.matchScore >= 20) {
      barColor = "var(--color-cyan)";
      badgeClass = "badge-info";
    }
    
    card.innerHTML = `
      <div class="rec-card-header">
        <div class="rec-logo-area">
          <div class="rec-card-logo" style="background-color: ${opp.logoColor};">${opp.logoText}</div>
          <div>
            <h3 class="rec-card-title">${opp.title}</h3>
            <div class="rec-card-company">${opp.company} • 📍 ${opp.location} • ⏱️ ${opp.duration}</div>
          </div>
        </div>
        <div class="rec-card-meta">
          <div style="font-size: 1.15rem; font-weight: 700; color: #fff; margin-bottom: 2px;">${opp.stipend}</div>
          <span style="font-size: 0.72rem; color: var(--text-muted);">Domain: ${opp.domain}</span>
        </div>
      </div>

      <div class="rec-card-progress-section">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; font-size: 0.8rem;">
          <span style="font-weight: 600; color: #fff;">Compatibility Index</span>
          <span class="badge ${badgeClass}">${opp.matchScore}% Match</span>
        </div>
        <div class="rating-progress-bar">
          <div class="rec-progress-bar-fill" style="width: ${opp.matchScore}%; background-color: ${barColor};"></div>
        </div>
      </div>

      <div style="font-size: 0.85rem; color: var(--text-muted); line-height: 1.5; margin: 4px 0;">
        <strong>Description:</strong> ${opp.description}
      </div>

      <div class="rec-skills-grid">
        <div>
          <span class="form-label" style="font-size: 0.75rem; margin-bottom: 6px;">Skills Acquired (${opp.matchingSkills.length})</span>
          <div class="badge-container">
            ${opp.matchingSkills.map(s => `<span class="badge badge-success">✓ ${s}</span>`).join('') || '<span style="color: var(--text-dark); font-size: 0.75rem;">None</span>'}
          </div>
        </div>
        <div>
          <span class="form-label" style="font-size: 0.75rem; margin-bottom: 6px;">Missing Skills Gap (${opp.missingSkills.length})</span>
          <div class="badge-container">
            ${opp.missingSkills.map(s => `<span class="badge badge-warning" style="cursor:pointer;" onclick="simulateAcquireSkill('${student.id}', '${s}')" title="Click to simulate learning this skill!">+ ${s}</span>`).join('') || '<span class="badge badge-success">✓ Perfect Match!</span>'}
          </div>
        </div>
      </div>

      <div style="display: flex; justify-content: flex-end; margin-top: 4px; border-top: 1px solid var(--border-glass); padding-top: 14px;">
        <button class="btn btn-primary" onclick="alert('Congratulations! Application requested for ${opp.title} at ${opp.company}.')">Apply Instantly</button>
      </div>
    `;
    
    list.appendChild(card);
  });
}

window.simulateAcquireSkill = function(studentId, skillName) {
  const student = db.students.find(s => s.id === studentId);
  if (student && !student.skills.includes(skillName)) {
    student.skills.push(skillName);
    saveStudents();
    
    renderStudentSkillsSidebar(student);
    recalculateRecommendations();
  }
};
