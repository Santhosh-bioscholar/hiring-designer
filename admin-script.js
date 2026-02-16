document.addEventListener('DOMContentLoaded', () => {
    const loginSection = document.getElementById('loginSection');
    const dashboardSection = document.getElementById('dashboardSection');
    const loginForm = document.getElementById('loginForm');
    const loginMessage = document.getElementById('loginMessage');
    const appsBody = document.getElementById('appsBody');
    const totalApps = document.getElementById('totalApps');
    const logoutBtn = document.getElementById('logoutBtn');

    const detailsModal = document.getElementById('detailsModal');
    const closeModal = document.querySelector('.close-modal');

    const API_BASE = 'http://localhost:5001/api';
    let applications = [];

    // Check for existing token
    const token = localStorage.getItem('adminToken');
    if (token) {
        showDashboard();
    }

    // Login logic
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = loginForm.username.value;
        const password = loginForm.password.value;

        try {
            const res = await fetch(`${API_BASE}/admin/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            const data = await res.json();
            if (data.success) {
                localStorage.setItem('adminToken', data.token);
                showDashboard();
            } else {
                loginMessage.textContent = data.message;
                loginMessage.className = 'message error';
            }
        } catch (err) {
            loginMessage.textContent = 'Server error. Please try again.';
            loginMessage.className = 'message error';
        }
    });

    // Dashboard logic
    async function showDashboard() {
        loginSection.style.display = 'none';
        dashboardSection.style.display = 'block';
        fetchApplications();
    }

    async function fetchApplications() {
        const token = localStorage.getItem('adminToken');
        try {
            const res = await fetch(`${API_BASE}/admin/applications`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const data = await res.json();
            if (data.success) {
                applications = data.applications;
                renderApplications();
            } else {
                handleLogout();
            }
        } catch (err) {
            console.error('Fetch error:', err);
        }
    }

    function renderApplications() {
        appsBody.innerHTML = '';
        totalApps.textContent = applications.length;

        applications.forEach(app => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${app.fullName}</td>
                <td>${app.email}</td>
                <td>${app.experience}</td>
                <td>${new Date(app.submittedAt).toLocaleDateString()}</td>
                <td>
                    <button class="btn outline small" onclick="viewDetails('${app._id}')">View Details</button>
                </td>
            `;
            appsBody.appendChild(row);
        });
    }

    window.viewDetails = (id) => {
        const app = applications.find(a => a._id === id);
        if (!app) return;

        document.getElementById('modalName').textContent = app.fullName;
        document.getElementById('detailEmail').textContent = app.email;
        document.getElementById('detailPhone').textContent = app.phone;

        const linkedinBtn = document.getElementById('detailLinkedin');
        linkedinBtn.href = app.linkedin;

        const portfolioBtn = document.getElementById('detailPortfolio');
        if (app.portfolio) {
            portfolioBtn.href = app.portfolio;
            portfolioBtn.style.display = 'inline';
        } else {
            portfolioBtn.style.display = 'none';
        }

        document.getElementById('detailWhy').textContent = app.why;

        const resumeBtn = document.getElementById('detailResume');
        if (app.resumePath) {
            resumeBtn.href = `${API_BASE.replace('/api', '')}/uploads/${app.resumePath}`;
            resumeBtn.style.display = 'inline-block';
        } else {
            resumeBtn.style.display = 'none';
        }

        detailsModal.style.display = 'flex';
    };

    // Close modal
    closeModal.onclick = () => detailsModal.style.display = 'none';
    window.onclick = (e) => {
        if (e.target === detailsModal) detailsModal.style.display = 'none';
    };

    // Logout logic
    logoutBtn.onclick = handleLogout;

    function handleLogout() {
        localStorage.removeItem('adminToken');
        dashboardSection.style.display = 'none';
        loginSection.style.display = 'flex';
        loginForm.reset();
        loginMessage.textContent = '';
    }
});
