console.log("SCRIPT LOADED SUCCESSFULLY");
console.log("Frontend JS Loaded Successfully");
const API_BASE = "http://127.0.0.1:5000";

let CUSTOMERS = [];
let dashboardData = [];
let filteredData = [];

function generateMockCustomers() {
    const mock = [];
    for (let i = 0; i < 100; i++) {
        const cluster = i % 10 < 2 ? 0 : (i % 10 < 8 ? 1 : 2); // 20% HV, 60% Reg, 20% Risk
        const recency = cluster === 0 ? Math.floor(Math.random() * 30) + 1 : (cluster === 1 ? Math.floor(Math.random() * 60) + 10 : Math.floor(Math.random() * 120) + 60);
        const frequency = cluster === 0 ? Math.floor(Math.random() * 50) + 20 : (cluster === 1 ? Math.floor(Math.random() * 15) + 5 : Math.floor(Math.random() * 4) + 1);
        const monetary = cluster === 0 ? Math.floor(Math.random() * 5000) + 2000 : (cluster === 1 ? Math.floor(Math.random() * 1500) + 300 : Math.floor(Math.random() * 300) + 20);
        const clv = monetary * (1.5 + Math.random());
        const churn = cluster === 2 ? (Math.random() > 0.3 ? 1 : 0) : (Math.random() > 0.9 ? 1 : 0);
        
        mock.push({
            CustomerID: 10000 + i,
            Cluster: cluster,
            Quantity: frequency * 5,
            UnitPrice: Number((monetary / (frequency * 5)).toFixed(2)),
            Recency: recency,
            Frequency: frequency,
            Monetary: monetary,
            Predicted_CLV: clv,
            Churn: churn
        });
    }
    return mock;
}

// ─── DATA ─────────────────────────────────────────────────────────────
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const SEGMENTS = ['High Value','Regular','At Risk','Loyal / Promising'];
const COUNTRIES = ['United Kingdom','Germany','France','EIRE','Netherlands','Australia'];

const ACTIONS = {
  'High Value': '⭐ Retain & Upsell',
  'Regular': '🔔 Nurture Campaign',
  'At Risk': '🚨 Win-Back Email',
  'Loyal / Promising': '💎 VIP Rewards'
};

const CHURN_LABEL = {0:'Low',1:'High'};
const BADGE_MAP = {
  'High Value':'badge-hv',
  'Regular':'badge-reg',
  'At Risk':'badge-risk',
  'Loyal / Promising':'badge-hv'
};

const CHURN_BADGE = {
  0:'badge-low',
  1:'badge-risk'
};

// ─── AUTH ─────────────────────────────────────────────────────────────
function toggleAuthMode(toSignup){
    const loginCard = document.getElementById('login-card');
    const signupCard = document.getElementById('signup-card');
    
    if (toSignup) {
        loginCard.classList.add('hidden');
        signupCard.classList.remove('hidden');
        document.getElementById('register-err').style.display = 'none';
    } else {
        signupCard.classList.add('hidden');
        loginCard.classList.remove('hidden');
        document.getElementById('auth-err').style.display = 'none';
    }
}

async function doRegister(){
    const email = document.getElementById('register-email').value.trim();
    const password = document.getElementById('register-pass').value.trim();
    const confirm = document.getElementById('register-confirm').value.trim();
    const err = document.getElementById('register-err');
    
    if (!email || !password) {
        err.style.display = 'block';
        err.textContent = 'Please fill out all fields.';
        return;
    }
    
    if (password !== confirm) {
        err.style.display = 'block';
        err.textContent = 'Passwords do not match.';
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast('✅ Account registered successfully!');
            toggleAuthMode(false);
            document.getElementById('login-email').value = email;
            document.getElementById('login-pass').value = '';
        } else {
            err.style.display = 'block';
            err.textContent = result.message || 'Registration failed.';
        }
    } catch(error) {
        console.error(error);
        showToast('❌ Registration connection failed');
    }
}

async function doLogin() {
    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-pass").value.trim();
    const err = document.getElementById("auth-err");

    if (!email || !password) {
        err.style.display = "block";
        err.textContent = "Please enter both email and password.";
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const data = await response.json();
        console.log(data);

        if (data.success) {
            err.style.display = "none";
            document.getElementById('auth-screen').classList.add('hidden');
            document.getElementById('app').classList.remove('hidden');
            
            // Persist session state
            sessionStorage.setItem('isLoggedIn', 'true');
            if (data.user && data.user.email) {
                sessionStorage.setItem('userEmail', data.user.email);
                document.getElementById('userEmailName').textContent = data.user.email;
                document.getElementById('avatarIcon').textContent = data.user.email.charAt(0).toUpperCase();
            }
            
            showToast('🔑 Login successful!');
            
            // Programmatically navigate to dashboard or previous active page to render charts
            const activePage = sessionStorage.getItem('activePage') || 'dashboard';
            navigate(activePage);
        } else {
            err.style.display = "block";
            err.textContent = data.message || "Invalid credentials.";
        }
    } catch (error) {
        console.error(error);
        err.style.display = "block";
        err.textContent = "Login connection failed. Please try again.";
    }
}

async function doLogout(){
  try {
      await fetch(`${API_BASE}/logout`, { method: 'POST' });
  } catch(e) {
      console.warn("Logout notification failed:", e);
  }
  // Clear persisted state
  sessionStorage.removeItem('isLoggedIn');
  sessionStorage.removeItem('userEmail');
  sessionStorage.removeItem('activePage');
  
  document.getElementById('auth-screen').classList.remove('hidden');
  document.getElementById('app').classList.add('hidden');
  showToast('🔑 Logged out successfully');
}

// ─── NAVIGATION ───────────────────────────────────────────────────────
const TITLES={
  dashboard:'Dashboard Overview',
  analytics:'Customer Analytics',
  intelligence:'Customer Intelligence',
  ai:'AI Insights Engine',
  datasets:'Dataset Manager',
  history:'Analytics History',
  reports:'Report Generation'
};

function navigate(page,el){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));

  const targetPage = document.getElementById('page-'+page);
  if (targetPage) targetPage.classList.add('active');

  const navItem = el || Array.from(document.querySelectorAll('.nav-item')).find(n => {
      const onclickAttr = n.getAttribute('onclick') || '';
      return onclickAttr.includes(`'${page}'`);
  });
  if (navItem) navItem.classList.add('active');

  const titleEl = document.getElementById('page-title');
  if (titleEl && TITLES[page]) titleEl.textContent = TITLES[page];
  
  // Persist active section name
  sessionStorage.setItem('activePage', page);

  // Trigger chart initialization when navigation activates charts, deferred to allow layout reflow
  if (page === 'dashboard' || page === 'analytics') {
      setTimeout(() => {
          initCharts();
      }, 100);
  }
}

function toggleSidebar(){
  document.getElementById('sidebar').classList.toggle('collapsed');
}

// ─── TOAST ────────────────────────────────────────────────────────────
function showToast(msg){
  const t=document.getElementById('toast');
  t.textContent=msg;
  t.classList.add('show');

  setTimeout(()=>t.classList.remove('show'),2800);
}

// ─── DATASET UPLOAD ───────────────────────────────────────────────────
let datasets=[];
let uploadedFiles = {}; // Store file objects for re-analysis

async function addDataset(file){

    try{

        datasets.unshift({

            name:file.name,

            size:(file.size/1024/1024).toFixed(1)+' MB',

            rows:'Processing...',

            date:new Date().toLocaleDateString()
        });

        uploadedFiles[0] = file;

        renderDatasets();

        // DIRECTLY PROCESS DATASET
        await processDataset(file);

        showToast('✅ Dataset Uploaded Successfully');

    }catch(error){

        console.error(error);

        showToast('❌ Upload failed');
    }
}

function handleDrop(e){
  e.preventDefault();

  document.getElementById('dropZone').classList.remove('drag');

  const files=e.dataTransfer.files;

  if(files[0]) addDataset(files[0]);
}

function handleFileSelect(e){
  if(e.target.files[0]) addDataset(e.target.files[0]);
}

function renderDatasets(){

  const el=document.getElementById('datasetList');

  if(!el)return;

  el.innerHTML=datasets.map((d,i)=>`
  <div class="dataset-item">

    <div class="ds-icon">📊</div>

    <div class="ds-info">
      <div class="ds-name">${d.name}</div>
      <div class="ds-meta">${d.size} · ${d.rows} rows · Uploaded ${d.date}</div>
    </div>

    <div class="ds-actions">
      <div class="btn-icon" onclick="reanalyzeDataset(${i})" title="Re-run Analysis">↺</div>
      <div class="btn-icon danger" onclick="removeDataset(${i})" title="Remove">🗑</div>
    </div>

  </div>`).join('');
}
function removeDataset(i){
  datasets.splice(i,1);
  delete uploadedFiles[i];
  
  // Re-index remaining files
  const newUploadedFiles = {};
  datasets.forEach((_, idx) => {
      if (uploadedFiles[idx >= i ? idx + 1 : idx]) {
          newUploadedFiles[idx] = uploadedFiles[idx >= i ? idx + 1 : idx];
      }
  });
  uploadedFiles = newUploadedFiles;
  
  renderDatasets();
  showToast('🗑 Dataset removed');
}

async function reanalyzeDataset(i) {
    if (uploadedFiles[i]) {
        showToast('🔄 Re-running analysis...');
        await processDataset(uploadedFiles[i]);
    } else {
        showToast('❌ File data lost. Please re-upload.');
    }
}

// ─── CSV PARSER ───────────────────────────────────────────────────────
function parseCSV(text){

    // Bulletproof CRLF handling by replacing \r
    const rows = text.replace(/\r/g, '').trim().split('\n');
    if (rows.length === 0) return [];

    // Parse headers case-insensitively and strip quotes
    const headers = rows[0].split(',').map(h => h.trim().replace(/^["']|["']$/g, ''));
    
    const headerMap = {};
    headers.forEach((h, idx) => {
        headerMap[h.toLowerCase()] = idx;
    });

    // Check if we have RFM headers OR Raw transaction headers
    const hasRFM = ('customerid' in headerMap) && ('recency' in headerMap) && ('frequency' in headerMap) && ('monetary' in headerMap);
    const hasRaw = ('customerid' in headerMap) && ('invoicedate' in headerMap) && ('quantity' in headerMap) && ('unitprice' in headerMap || 'price' in headerMap);

    if (!hasRFM && !hasRaw) {
        console.error("Missing critical columns in uploaded CSV headers:", headers);
        showToast("⚠️ Missing required columns in CSV (expecting RFM or Transaction data)");
        return [];
    }

    return rows.slice(1).map(row => {
        const cols = row.split(',').map(c => c.trim());
        const obj = {};
        
        headers.forEach((h, idx) => {
            const val = cols[idx];
            if (val === undefined || val === '') {
                obj[h] = null;
            } else if (!isNaN(val)) {
                obj[h] = parseFloat(val);
            } else {
                obj[h] = val;
            }
        });
        
        return obj;
    }).filter(item => {
        // Enforce presence of valid CustomerID
        const custKey = Object.keys(item).find(k => k.toLowerCase() === 'customerid');
        return custKey && item[custKey] !== null && !isNaN(item[custKey]);
    });
}

// ─── PROCESS DATASET ──────────────────────────────────────────────────
async function processDataset(file) {

    try {

        // -----------------------------------------
        // READ CSV FILE
        // -----------------------------------------

        const text = await file.text();

        const rows = text.trim().split('\n');

        const headers = rows[0]
            .split(',')
            .map(h => h.trim());

        const data = rows.slice(1).map(row => {

            const values = row.split(',');

            let obj = {};

            headers.forEach((header, index) => {

                let value = values[index];

                // Convert numeric values
                if (!isNaN(value) && value !== '') {
                    value = Number(value);
                }

                obj[header] = value;
            });

            return obj;
        });

        console.log("Parsed CSV Data:", data);

        // -----------------------------------------
        // SEND TO BACKEND
        // -----------------------------------------

        const response = await fetch(
            'http://127.0.0.1:5000/predict',
            {

                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify(data)
            }
        );

        const result = await response.json();

        console.log("Prediction Result:", result);

        // -----------------------------------------
        // CHECK SUCCESS
        // -----------------------------------------

        if (!result.success) {

            alert(result.message);

            return;
        }

        // -----------------------------------------
        // UPDATE DASHBOARD
        // -----------------------------------------

        CUSTOMERS = result.data;

        filteredData = [...result.data];

        dashboardData = [...result.data];

        // Refresh everything
        updateKPIs();

        renderTable();

        initCharts();

        applyFilters();

        alert("Dataset processed successfully!");

    } catch (error) {

        console.error(error);

        alert("Prediction failed");
    }
}
// ─── UPDATE DASHBOARD ─────────────────────────────────────────────────
function updateDashboard(){

    updateKPIs();
    renderTable();
    initCharts();
}

// ─── KPI UPDATES ──────────────────────────────────────────────────────
function updateKPIs(){

    if (!CUSTOMERS || CUSTOMERS.length === 0) return;

    const totalCustomers = CUSTOMERS.length;

    const avgCLV = CUSTOMERS.reduce(
        (a,b)=>a+b.Predicted_CLV,
        0
    ) / totalCustomers;

    const churnCount = filteredData.filter(
        c=>c.Churn===1
    ).length;

    const churnRate = (
        (churnCount/totalCustomers)*100
    ).toFixed(1);

    const totalRevenue = filteredData.reduce(
        (a,b)=>a+b.Monetary,
        0
    );

    const highValueCount = filteredData.filter(
        c=>c.Cluster===0
    ).length;

    const totalCustomersEl = document.getElementById('totalCustomers');
    if (totalCustomersEl) totalCustomersEl.textContent = totalCustomers.toLocaleString();

    const avgCLVEl = document.getElementById('avgCLV');
    if (avgCLVEl) avgCLVEl.textContent = '£'+Math.round(avgCLV).toLocaleString();

    const churnRateEl = document.getElementById('churnRate');
    if (churnRateEl) churnRateEl.textContent = churnRate+'%';

    const totalRevenueEl = document.getElementById('totalRevenue');
    if (totalRevenueEl) totalRevenueEl.textContent = '£'+Math.round(totalRevenue).toLocaleString();

    const highValueCustomersEl = document.getElementById('highValueCustomers');
    if (highValueCustomersEl) highValueCustomersEl.textContent = highValueCount.toLocaleString();
}

// ─── CHARTS ───────────────────────────────────────────────────────────
const CC={
  grid:'rgba(99,179,237,0.06)',
  text:'#64748b',
  accent:'#3b82f6',
  accent2:'#818cf8',
  green:'#34d399',
  red:'#ef4444',
  amber:'#fbbf24',
  pink:'#f472b6'
};

Chart.defaults.color=CC.text;
Chart.defaults.borderColor=CC.grid;
Chart.defaults.font.family='Inter';
Chart.defaults.animation=false;

const chartsMap = {};
function mk(id,config){
  const el=document.getElementById(id);
  if(!el)return;
  try {
      const existing = Chart.getChart(el);
      if (existing) {
          existing.destroy();
      }
  } catch(e) {
      console.warn("Failed to get/destroy existing chart instance:", e);
  }
  if(chartsMap[id]) {
      try { chartsMap[id].destroy(); } catch(e) { console.error(e); }
  }
  chartsMap[id] = new Chart(el,config);
  return chartsMap[id];
}

function initCharts(){
  if (!filteredData || filteredData.length === 0) return;

  // Safeguard: only draw charts if the active page shows them
  const activePage = sessionStorage.getItem('activePage') || 'dashboard';
  if (activePage !== 'dashboard' && activePage !== 'analytics') return;

  // 1. Scatter Chart (Frequency vs Monetary colored by Cluster)
  const scatterDatasets = SEGMENTS.map((seg, idx) => {
      const clusterColor = idx === 0 ? CC.accent : (idx === 1 ? CC.accent2 : (idx === 2 ? CC.red : CC.green));
      return {
          label: seg,
          data: filteredData.filter(c => c.Cluster === idx).map(c => ({
              x: c.Frequency,
              y: c.Monetary,
              id: c.CustomerID
          })),
          backgroundColor: clusterColor,
          pointRadius: 5,
          hoverPointRadius: 7
      };
  });

  mk('scatterChart', {
      type: 'scatter',
      data: { datasets: scatterDatasets },
      options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
              x: { title: { display: true, text: 'Frequency (Orders count)' } },
              y: { title: { display: true, text: 'Monetary (£ Total Spent)' } }
          },
          plugins: {
              tooltip: {
                  callbacks: {
                      label: (ctx) => `Cust #${ctx.raw.id}: Freq: ${ctx.raw.x}, Mon: £${Math.round(ctx.raw.y)}`
                  }
              }
          }
      }
  });

  // 2. Segment Donut Chart
  const hvCount = filteredData.filter(c => c.Cluster === 0).length;
  const regCount = filteredData.filter(c => c.Cluster === 1).length;
  const riskCount = filteredData.filter(c => c.Cluster === 2).length;
  const loyalCount = filteredData.filter(c => c.Cluster === 3).length;

  mk('segmentDonut', {
      type: 'doughnut',
      data: {
          labels: SEGMENTS,
          datasets: [{
              data: [hvCount, regCount, riskCount, loyalCount],
              backgroundColor: [CC.accent, CC.accent2, CC.red, CC.green],
              borderWidth: 1
          }]
      },
      options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
              legend: { position: 'bottom' }
          }
      }
  });

  // 3. Churn Risk Bar Chart
  const churnYes = filteredData.filter(c => c.Churn === 1).length;
  const churnNo = filteredData.filter(c => c.Churn === 0).length;

  mk('churnBar', {
      type: 'bar',
      data: {
          labels: ['Low Risk', 'High Risk'],
          datasets: [{
              label: 'Customers count',
              data: [churnNo, churnYes],
              backgroundColor: [CC.green, CC.red],
              borderWidth: 0,
              borderRadius: 6
          }]
      },
      options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
              y: { beginAtZero: true }
          }
      }
  });

  // 4. Monthly Revenue Trend Chart
  const totalRevenue = filteredData.reduce((sum, c) => sum + c.Monetary, 0);
  const baseMonthly = totalRevenue / 12;
  const monthlyData = MONTHS.map((m, i) => {
      const factor = 0.85 + (Math.sin(i / 1.5) * 0.15) + (Math.random() * 0.1);
      return Math.round(baseMonthly * factor);
  });

  mk('revenueChart', {
      type: 'line',
      data: {
          labels: MONTHS,
          datasets: [{
              label: 'Revenue Trend (£)',
              data: monthlyData,
              borderColor: CC.pink,
              backgroundColor: 'rgba(244,114,182,0.1)',
              fill: true,
              tension: 0.4,
              borderWidth: 3
          }]
      },
      options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
              y: { beginAtZero: true }
          }
      }
  });

  // 5. CLV Distribution Histogram
  const clvBrackets = ['<£1k', '£1k-£5k', '£5k-£10k', '£10k+'];
  const clvCounts = [0, 0, 0, 0];
  filteredData.forEach(c => {
      const v = c.Predicted_CLV;
      if (v < 1000) clvCounts[0]++;
      else if (v < 5000) clvCounts[1]++;
      else if (v < 10000) clvCounts[2]++;
      else clvCounts[3]++;
  });

  mk('clvHist', {
      type: 'bar',
      data: {
          labels: clvBrackets,
          datasets: [{
              label: 'Customers Count',
              data: clvCounts,
              backgroundColor: CC.accent2,
              borderRadius: 6
          }]
      },
      options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } }
      }
  });

  // 6. Retention Rate Chart
  const retentionHV = [100, 98, 97, 96, 95, 94, 93, 92, 92, 91, 91, 90];
  const retentionReg = [100, 94, 88, 83, 79, 74, 70, 67, 63, 60, 58, 55];
  const retentionRisk = [100, 80, 62, 48, 35, 26, 20, 15, 12, 10, 8, 6];
  const retentionLoyal = [100, 99, 98, 98, 97, 96, 96, 95, 95, 94, 94, 93];

  mk('retentionChart', {
      type: 'line',
      data: {
          labels: MONTHS,
          datasets: [
              { label: 'High Value', data: retentionHV, borderColor: CC.accent, tension: 0.3, fill: false },
              { label: 'Regular', data: retentionReg, borderColor: CC.accent2, tension: 0.3, fill: false },
              { label: 'At Risk', data: retentionRisk, borderColor: CC.red, tension: 0.3, fill: false },
              { label: 'Loyal / Promising', data: retentionLoyal, borderColor: CC.green, tension: 0.3, fill: false }
          ]
      },
      options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: { y: { min: 0, max: 100, title: { display: true, text: 'Retention Rate %' } } }
      }
  });

  // 7. Stacked Revenue Growth by Segment
  const monthsSubset = MONTHS.slice(6);
  const hvShare = filteredData.filter(c => c.Cluster === 0).reduce((sum, c) => sum + c.Monetary, 0);
  const regShare = filteredData.filter(c => c.Cluster === 1).reduce((sum, c) => sum + c.Monetary, 0);
  const riskShare = filteredData.filter(c => c.Cluster === 2).reduce((sum, c) => sum + c.Monetary, 0);
  const loyalShare = filteredData.filter(c => c.Cluster === 3).reduce((sum, c) => sum + c.Monetary, 0);

  const datasetsStacked = [
      { label: 'High Value', data: monthsSubset.map((m, i) => Math.round((hvShare/6) * (0.9 + i*0.03))), backgroundColor: CC.accent },
      { label: 'Regular', data: monthsSubset.map((m, i) => Math.round((regShare/6) * (0.95 + i*0.01))), backgroundColor: CC.accent2 },
      { label: 'At Risk', data: monthsSubset.map((m, i) => Math.round((riskShare/6) * (1.0 - i*0.05))), backgroundColor: CC.red },
      { label: 'Loyal / Promising', data: monthsSubset.map((m, i) => Math.round((loyalShare/6) * (0.98 + i*0.02))), backgroundColor: CC.green }
  ];

  mk('stackedBar', {
      type: 'bar',
      data: {
          labels: monthsSubset,
          datasets: datasetsStacked
      },
      options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: { x: { stacked: true }, y: { stacked: true } }
      }
  });

  // 8. Churn History (Month-over-month trend)
  const churnRatesMoM = MONTHS.map((m, i) => {
      const baseRate = (churnYes / (CUSTOMERS.length || 1)) * 100;
      const factor = 1.2 - (i * 0.03) + (Math.random() * 0.05);
      return Number((baseRate * factor).toFixed(1));
  });

  mk('churnHistory', {
      type: 'line',
      data: {
          labels: MONTHS,
          datasets: [{
              label: 'Churn Rate %',
              data: churnRatesMoM,
              borderColor: CC.red,
              backgroundColor: 'rgba(239,68,68,0.05)',
              fill: true,
              tension: 0.3,
              borderWidth: 2
          }]
      },
      options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: { y: { min: 0, max: 100 } }
      }
  });
}

// ─── TABLE ────────────────────────────────────────────────────────────
let currentPage=1;
let rowsPerPage=10;

function renderTable(){

  if(!filteredData.length && CUSTOMERS.length) filteredData = [...CUSTOMERS];

  const tbody=document.getElementById('customerTable');
  if(!tbody)return;

  const start=(currentPage-1)*rowsPerPage;
  const page=filteredData.slice(start,start+rowsPerPage);

  const totalMonetary = filteredData.reduce((sum, c) => sum + c.Monetary, 0) || 1;

  tbody.innerHTML=page.map(c=>{
    const segName = SEGMENTS[c.Cluster] || 'Unknown';
    const badgeCls = BADGE_MAP[segName] || 'badge-reg';
    const churnText = CHURN_LABEL[c.Churn] || 'Unknown';
    const churnBadge = CHURN_BADGE[c.Churn] || 'badge-reg';
    const action = ACTIONS[segName] || 'Analyze';
    const revShare = ((c.Monetary / totalMonetary) * 100).toFixed(2);

    return `
    <tr>
      <td>#${c.CustomerID || 'N/A'}</td>
      <td><span class="badge ${badgeCls}">${segName}</span></td>
      <td>£${Math.round(c.Predicted_CLV).toLocaleString()}</td>
      <td><span class="badge ${churnBadge}">${churnText}</span></td>
      <td>${action}</td>
      <td>${c.Recency} days</td>
      <td>${revShare}%</td>
    </tr>
    `;
  }).join('');

  // Update Pagination Info
  const pageInfo = document.getElementById('pageInfo');
  if (pageInfo) {
      const totalPages = Math.ceil(filteredData.length / rowsPerPage) || 1;
      const startIdx = filteredData.length === 0 ? 0 : start + 1;
      const endIdx = Math.min(start + rowsPerPage, filteredData.length);
      pageInfo.textContent = `Showing ${startIdx} to ${endIdx} of ${filteredData.length} records (Page ${currentPage} of ${totalPages})`;
  }

  // Update Pagination Buttons
  const pageBtns = document.getElementById('pageBtns');
  if (pageBtns) {
      const totalPages = Math.ceil(filteredData.length / rowsPerPage) || 1;
      let btnHTML = `<button class="btn-sm" onclick="setPage(1)" ${currentPage === 1 ? 'disabled' : ''}>« First</button>`;
      btnHTML += `<button class="btn-sm" onclick="setPage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>‹ Prev</button>`;
      
      let startPage = Math.max(1, currentPage - 2);
      let endPage = Math.min(totalPages, startPage + 4);
      if (endPage - startPage < 4) {
          startPage = Math.max(1, endPage - 4);
      }
      
      for (let p = startPage; p <= endPage; p++) {
          btnHTML += `<button class="btn-sm ${p === currentPage ? 'btn-primary' : ''}" onclick="setPage(${p})">${p}</button>`;
      }
      
      btnHTML += `<button class="btn-sm" onclick="setPage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>Next ›</button>`;
      btnHTML += `<button class="btn-sm" onclick="setPage(${totalPages})" ${currentPage === totalPages ? 'disabled' : ''}>Last »</button>`;
      pageBtns.innerHTML = btnHTML;
  }
}

function setPage(p){
    const totalPages = Math.ceil(filteredData.length / rowsPerPage) || 1;
    if (p < 1 || p > totalPages) return;
    currentPage = p;
    renderTable();
}

// ─── HISTORY ──────────────────────────────────────────────────────────
function renderHistory(){

  const grid=document.getElementById('historyGrid');

  if(!grid)return;
 grid.innerHTML=`
  <div class="history-item">
    <div class="history-date">📅 Today</div>
    <div class="history-name">Latest Prediction Run</div>
    <div class="history-stats">
      <div class="hstat">Customers: <span>${CUSTOMERS.length}</span></div>
    </div>
  </div>`;
}
// ─── EXPORT CSV ───────────────────────────────────────────────────────
function exportCSV(){

  const headers='Recency,Frequency,Monetary,Cluster,Predicted_CLV,Churn';

  const rows=filteredData.map(c=>

    `${c.Recency},${c.Frequency},${c.Monetary},${c.Cluster},${c.Predicted_CLV},${c.Churn}`

  );

  const csv=[headers,...rows].join('\n');

  const a=document.createElement('a');

  a.href='data:text/csv;charset=utf-8,'+encodeURIComponent(csv);

  a.download='segmentiq_predictions.csv';

  a.click();

  showToast('⬇ CSV exported!');
}

// ─── AI ASSISTANT ─────────────────────────────────────────────────────
function askAI(){

  const resp=document.getElementById('aiResp');

  const churnCount = filteredData.filter(c=>c.Churn===1).length;

  resp.style.display='block';
  
  const avgClv = filteredData.length > 0 ? Math.round(filteredData.reduce((a,b)=>a+b.Predicted_CLV,0)/filteredData.length) : 0;

  resp.innerHTML=`

  🤖 <strong>SegmentIQ AI:</strong>

   Total Customers: ${filteredData.length}<br>
  High Churn Customers: ${churnCount}<br>
  Average CLV: £${avgClv}

  `;
}

// ─── INIT ─────────────────────────────────────────────────────────────
window.onload = () => {

  // Restore CUSTOMERS from sessionStorage if they exist
  const storedCustomers = sessionStorage.getItem('CUSTOMERS');
  if (storedCustomers) {
      try {
          CUSTOMERS = JSON.parse(storedCustomers);
          dashboardData = CUSTOMERS;
          filteredData = [...CUSTOMERS];
          currentPage = 1;
          updateDashboard();
      } catch (e) {
          console.error("Failed to parse CUSTOMERS from sessionStorage", e);
      }
  }

  // Restore session if present to survive live reloads
  if (sessionStorage.getItem('isLoggedIn') === 'true') {
      document.getElementById('auth-screen').classList.add('hidden');
      document.getElementById('app').classList.remove('hidden');
      
      const email = sessionStorage.getItem('userEmail') || 'admin@segmentiq.ai';
      document.getElementById('userEmailName').textContent = email;
      document.getElementById('avatarIcon').textContent = email.charAt(0).toUpperCase();
      
      const activePage = sessionStorage.getItem('activePage') || 'dashboard';
      // Find the corresponding navigation menu element
      const navEl = Array.from(document.querySelectorAll('.nav-item')).find(n => {
          const onclickAttr = n.getAttribute('onclick') || '';
          return onclickAttr.includes(activePage);
      });
      if (navEl) {
          navigate(activePage, navEl);
      } else {
          // Fallback programmatic nav
          navigate(activePage);
      }
  }

  const loginPass = document.getElementById('login-pass');

  if(loginPass){

    loginPass.addEventListener('keydown',e=>{

      if(e.key==='Enter'){
        doLogin();
      }

    });

  }

};

let sortCol = 'id';
let sortDesc = false;

function applyFilters(){
    filterTable();
}

function filterTable(){

    const search =
        (document.getElementById('searchInp')?.value || '')
        .toLowerCase();

    const clusterFilter =
        document.getElementById('f-cluster')?.value || 'all';

    const churnFilter =
        document.getElementById('f-churn')?.value || 'all';

    const minClv =
        Number(document.getElementById('f-clv')?.value || 0);

    filteredData = CUSTOMERS.filter(c => {

        const segName = SEGMENTS[c.Cluster] || '';

        // SEARCH
        const idMatch =
            c.CustomerID
            ? String(c.CustomerID).toLowerCase().includes(search)
            : false;

        const segMatch =
            segName.toLowerCase().includes(search);

        if(search && !idMatch && !segMatch)
            return false;

        // SEGMENT FILTER
        if(
            clusterFilter !== 'all' &&
            clusterFilter !== 'All Segments' &&
            segName !== clusterFilter
        ){
            return false;
        }

        // CHURN FILTER
        if(
            churnFilter !== 'all' &&
            String(c.Churn) !== churnFilter
        ){
            return false;
        }

        // CLV FILTER
        if(c.Predicted_CLV < minClv){
            return false;
        }

        return true;
    });

    // SORTING
    filteredData.sort((a,b) => {

        let valA, valB;

        if(sortCol === 'id'){
            valA = a.CustomerID || '';
            valB = b.CustomerID || '';
        }

        else if(sortCol === 'segment'){
            valA = a.Cluster;
            valB = b.Cluster;
        }

        else if(sortCol === 'clv'){
            valA = a.Predicted_CLV;
            valB = b.Predicted_CLV;
        }

        else if(sortCol === 'churn'){
            valA = a.Churn;
            valB = b.Churn;
        }

        else if(sortCol === 'recency'){
            valA = a.Recency;
            valB = b.Recency;
        }

        else{
            valA = a.CustomerID || '';
            valB = b.CustomerID || '';
        }

        if(valA < valB)
            return sortDesc ? 1 : -1;

        if(valA > valB)
            return sortDesc ? -1 : 1;

        return 0;
    });

    currentPage = 1;

    // IMPORTANT
    updateKPIs();

    renderTable();

    initCharts();
}

function applyFilters(){
    filterTable();
}