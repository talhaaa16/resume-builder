const axios = require('axios');

const JOB_TYPE_PARAMS = {
    full_time: { full_time: 1 },
    part_time: { part_time: 1 },
    contract: { contract: 1 },
    permanent: { permanent: 1 }
};

const isConfigured = () => Boolean(
    (process.env.ADZUNA_APP_ID || process.env.REACT_APP_ADZUNA_ID) &&
    (process.env.ADZUNA_APP_KEY || process.env.REACT_APP_ADZUNA_KEY)
);

const formatSalary = (min, max) => {
    if (!min) return null;
    const lo = Math.round(min).toLocaleString('en-IN');
    const hi = Math.round(max || min).toLocaleString('en-IN');
    return lo === hi ? `₹${lo}` : `₹${lo} – ₹${hi}`;
};

const DEMO_COMPANIES = [
    'Tata Consultancy Services (TCS)',
    'Infosys',
    'Wipro Technologies',
    'Tech Mahindra',
    'HCLTech',
    'Cognizant Technology Solutions',
    'Accenture Solutions',
    'Reliance Jio Platforms',
    'L&T Technology Services',
    'Persistent Systems',
    'Zomato Engineering',
    'Paytm Technologies'
];

const DEMO_LOCATIONS = [
    'Ahmedabad, Gujarat',
    'Bengaluru, Karnataka',
    'Pune, Maharashtra',
    'Hyderabad, Telangana',
    'Noida / Delhi NCR',
    'Mumbai, Maharashtra',
    'Gurugram, Haryana',
    'Chennai, Tamil Nadu'
];

const DEMO_SALARIES = [
    '₹6,50,000 – ₹12,00,000',
    '₹8,00,000 – ₹15,00,000',
    '₹5,00,000 – ₹9,50,000',
    '₹10,00,000 – ₹18,00,000',
    '₹7,20,000 – ₹13,00,000',
    '₹4,20,000 – ₹7,80,000',
    '₹12,00,000 – ₹22,00,000',
    '₹9,00,000 – ₹16,50,000'
];

// Generates realistic, query-matched Indian job postings when Adzuna API is not configured or fails
function generateDemoJobs({ query = '', location = '', limit = 12 }) {
    const cleanQ = (query || '').trim();
    const cleanLoc = (location || '').trim();

    const titleTemplates = cleanQ
        ? [
            `Senior ${cleanQ}`,
            `${cleanQ}`,
            `Lead ${cleanQ}`,
            `Full Stack ${cleanQ}`,
            `Associate ${cleanQ}`,
            `${cleanQ} (Cloud & Distributed Systems)`,
            `Junior ${cleanQ}`,
            `${cleanQ} - Engineering Team`,
            `Staff ${cleanQ}`,
            `${cleanQ} (Hybrid / Remote)`
        ]
        : [
            'Software Development Engineer',
            'Full Stack Web Developer',
            'Frontend React Developer',
            'Python Backend Engineer',
            'Data Analyst & Reporting Specialist',
            'Business Development Executive',
            'Human Resources (HR) Specialist',
            'DevOps & Cloud Engineer',
            'Product Operations Specialist',
            'QA Automation Engineer'
        ];

    const results = [];
    const count = Math.min(Math.max(limit || 12, 1), 24);

    for (let i = 0; i < count; i++) {
        const title = titleTemplates[i % titleTemplates.length];
        const company = DEMO_COMPANIES[i % DEMO_COMPANIES.length];
        const jobLoc = cleanLoc
            ? `${cleanLoc}${cleanLoc.toLowerCase().includes('gujarat') || cleanLoc.toLowerCase().includes('india') ? '' : ', India'}`
            : DEMO_LOCATIONS[i % DEMO_LOCATIONS.length];
        const salary = DEMO_SALARIES[i % DEMO_SALARIES.length];
        const contract = (i % 5 === 0) ? 'contract' : 'full_time';
        const roleTerm = cleanQ || title;

        const fullDescription = `We are looking for a dedicated and skilled ${title} to join our technology and product team at ${company} in ${jobLoc}.

Key Responsibilities:
• Build, optimize, and maintain high-quality features and backend/frontend architectures.
• Collaborate closely with cross-functional team members including software architects, designers, and product owners.
• Design modular, scalable code adhering to security, testability, and performance standards.
• Debug complex technical issues, optimize system latency, and streamline deployment pipelines.

Requirements & Qualifications:
• Practical experience working with ${roleTerm} or relevant modern software development stacks.
• Strong foundation in algorithms, databases, REST APIs, Git workflows, and system architecture.
• Excellent analytical, debugging, and problem-solving abilities.
• Strong written and verbal communication skills with a collaborative mindset.
• Bachelor’s or Master’s degree in Computer Science, IT, or equivalent practical hands-on experience.`;

        const shortDescription = `Join ${company} as a ${title} in ${jobLoc}. Work with modern technologies, develop scalable features, and collaborate with high-impact teams…`;

        const applyUrl = `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(roleTerm)}&location=${encodeURIComponent(cleanLoc || 'India')}`;

        results.push({
            id: `demo-${i + 1}-${i * 137}`,
            title,
            company,
            location: jobLoc,
            salary,
            contract,
            description: shortDescription,
            fullDescription,
            applyUrl,
            category: 'IT / Software Development',
            created: new Date(Date.now() - i * 86400000).toISOString()
        });
    }

    return results;
}

// ── Small in-memory cache so repeated searches (dashboard reloads, chat
// follow-ups) don't hit the Adzuna API every time. ──────────────────────────
const CACHE_TTL_MS = 30 * 60 * 1000;
const CACHE_MAX_ENTRIES = 300;
const searchCache = new Map();

const cacheGet = (key) => {
    const hit = searchCache.get(key);
    if (!hit) return null;
    if (Date.now() - hit.at > CACHE_TTL_MS) {
        searchCache.delete(key);
        return null;
    }
    return hit.jobs;
};

const cacheSet = (key, jobs) => {
    if (searchCache.size >= CACHE_MAX_ENTRIES) {
        searchCache.delete(searchCache.keys().next().value);
    }
    searchCache.set(key, { at: Date.now(), jobs });
};

// Searches live Indian job listings on Adzuna and returns a list.
async function searchJobs({ query, location = '', jobType, postedWithinDays, limit = 12 }) {
    const appId = process.env.ADZUNA_APP_ID || process.env.REACT_APP_ADZUNA_ID;
    const appKey = process.env.ADZUNA_APP_KEY || process.env.REACT_APP_ADZUNA_KEY;

    if (!appId || !appKey) {
        return generateDemoJobs({ query, location, limit });
    }

    const cacheKey = JSON.stringify([
        (query || '').toLowerCase().trim(),
        (location || '').toLowerCase().trim(),
        jobType || '',
        postedWithinDays || 0,
        limit
    ]);
    const cached = cacheGet(cacheKey);
    if (cached) return cached;

    const jobs = await fetchAdzuna({ appId, appKey, query, location, jobType, postedWithinDays, limit });
    cacheSet(cacheKey, jobs);
    return jobs;
}

async function fetchAdzuna({ appId, appKey, query, location, jobType, postedWithinDays, limit }) {

    const params = {
        app_id: appId,
        app_key: appKey,
        results_per_page: Math.min(Math.max(limit, 1), 50),
        what: query,
        sort_by: 'relevance',
        ...(location ? { where: location } : {}),
        ...(postedWithinDays ? { max_days_old: postedWithinDays } : {}),
        ...(JOB_TYPE_PARAMS[jobType] || {})
    };

    const res = await axios.get('https://api.adzuna.com/v1/api/jobs/in/search/1', { params, timeout: 10000 });

    return (res.data?.results || []).map(job => {
        const fullDescription = job.description ? job.description.replace(/<[^>]+>/g, '').trim() : '';
        return {
            id: String(job.id),
            title: (job.title || '').replace(/<[^>]+>/g, ''),
            company: job.company?.display_name || 'Not disclosed',
            location: job.location?.display_name || 'Not specified',
            salary: formatSalary(job.salary_min, job.salary_max),
            contract: job.contract_time || job.contract_type || null,
            description: fullDescription ? fullDescription.slice(0, 160) + '…' : '',
            fullDescription,
            applyUrl: job.redirect_url,
            category: job.category?.label || '',
            created: job.created || null
        };
    });
}

// ── Resume ↔ job matching (pure string logic, no AI tokens) ───────────────

const INDIAN_CITIES = [
    ['Bengaluru', 'bangalore', 'bengaluru'],
    ['Mumbai', 'mumbai', 'bombay', 'navi mumbai', 'thane'],
    ['Delhi', 'delhi', 'new delhi'],
    ['Noida', 'noida', 'greater noida'],
    ['Gurugram', 'gurgaon', 'gurugram'],
    ['Hyderabad', 'hyderabad', 'secunderabad'],
    ['Chennai', 'chennai', 'madras'],
    ['Pune', 'pune', 'pimpri', 'chinchwad'],
    ['Kolkata', 'kolkata', 'calcutta'],
    ['Ahmedabad', 'ahmedabad', 'gandhinagar'],
    ['Surat', 'surat'],
    ['Vadodara', 'vadodara', 'baroda'],
    ['Rajkot', 'rajkot'],
    ['Jaipur', 'jaipur'],
    ['Indore', 'indore'],
    ['Bhopal', 'bhopal'],
    ['Lucknow', 'lucknow'],
    ['Kanpur', 'kanpur'],
    ['Chandigarh', 'chandigarh', 'mohali', 'panchkula'],
    ['Kochi', 'kochi', 'cochin', 'ernakulam'],
    ['Thiruvananthapuram', 'thiruvananthapuram', 'trivandrum'],
    ['Coimbatore', 'coimbatore'],
    ['Mysuru', 'mysore', 'mysuru'],
    ['Mangaluru', 'mangalore', 'mangaluru'],
    ['Nagpur', 'nagpur'],
    ['Nashik', 'nashik'],
    ['Visakhapatnam', 'visakhapatnam', 'vizag'],
    ['Vijayawada', 'vijayawada'],
    ['Bhubaneswar', 'bhubaneswar'],
    ['Patna', 'patna'],
    ['Ranchi', 'ranchi'],
    ['Guwahati', 'guwahati'],
    ['Dehradun', 'dehradun'],
    ['Ludhiana', 'ludhiana'],
    ['Goa', 'goa', 'panaji'],
];

// Pulls a known Indian city out of a free-form address such as
// "Flat 4, Andheri East, Mumbai 400069". Returns '' when none is found, so
// we never send a full street address to the job API.
function extractCity(address) {
    if (!address) return '';
    const text = ` ${String(address).toLowerCase().replace(/[^a-z\s]/g, ' ')} `;
    for (const [canonical, ...aliases] of INDIAN_CITIES) {
        if (aliases.some(a => text.includes(` ${a} `))) return canonical;
    }
    return '';
}

const STOP_WORDS = new Set(['and', 'the', 'for', 'with', 'of', 'in', 'at', 'to', 'a', 'an', '&']);

// "Full Stack Developer | MERN, React" → "Full Stack Developer"
function cleanDesignation(designation) {
    if (!designation) return '';
    const first = String(designation).split(/[|,/()\n]|\s[-–—]\s/)[0];
    return first.replace(/\s+/g, ' ').trim().split(' ').slice(0, 4).join(' ');
}

function normalizeSkills(skills = []) {
    const seen = new Set();
    const out = [];
    for (const raw of skills) {
        const s = String(raw || '').trim();
        const key = s.toLowerCase();
        if (!s || s.length > 30 || seen.has(key)) continue;
        seen.add(key);
        out.push(s);
        if (out.length >= 15) break;
    }
    return out;
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Word-ish boundary that still works for skills like "C++", "C#", "Node.js".
const containsTerm = (haystack, term) =>
    new RegExp(`(^|[^a-z0-9+#])${escapeRe(term.toLowerCase())}($|[^a-z0-9+#])`).test(haystack);

// Scores each job 0-100 against a resume profile:
//   45 pts — how many designation words appear in the job title
//   45 pts — how many resume skills appear in the title/description
//   10 pts — freshness (posted in the last 7 / 14 days)
function rankJobs(jobs, { designation = '', skills = [] } = {}) {
    const titleTokens = cleanDesignation(designation).toLowerCase().split(/\s+/)
        .filter(t => t.length > 1 && !STOP_WORDS.has(t));
    const skillList = normalizeSkills(skills);
    const skillTarget = Math.min(skillList.length, 6);
    const now = Date.now();

    return jobs
        .map(job => {
            const title = (job.title || '').toLowerCase();
            const body = `${title} ${(job.fullDescription || job.description || '').toLowerCase()}`;

            const titleHits = titleTokens.filter(t => containsTerm(title, t)).length;
            const titleScore = titleTokens.length ? titleHits / titleTokens.length : 0;

            const matchedSkills = skillList.filter(s => containsTerm(body, s));
            const skillScore = skillTarget ? Math.min(matchedSkills.length / skillTarget, 1) : 0;

            const ageDays = job.created ? (now - new Date(job.created).getTime()) / 86400000 : Infinity;
            const freshScore = ageDays <= 7 ? 1 : ageDays <= 14 ? 0.5 : 0;

            // With no skills on the resume, let the title carry the weight.
            const matchScore = skillTarget
                ? Math.round(titleScore * 45 + skillScore * 45 + freshScore * 10)
                : Math.round(titleScore * 90 + freshScore * 10);

            return { ...job, matchScore, matchedSkills: matchedSkills.slice(0, 6) };
        })
        .sort((a, b) => b.matchScore - a.matchScore);
}

// Finds jobs for a resume. Tries progressively broader searches until enough
// listings are found, then ranks them locally by how well they fit.
async function recommendJobs({ designation, skills = [], address, limit = 6 }) {
    const role = cleanDesignation(designation);
    const skillList = normalizeSkills(skills);
    const city = extractCity(address);
    const primary = role || skillList[0] || '';

    if (!primary) {
        return { jobs: [], isDemo: false, query: '', location: '', reason: 'missing_profile' };
    }

    const attempts = [];
    if (city) attempts.push({ query: primary, location: city, postedWithinDays: 14 });
    attempts.push({ query: primary, postedWithinDays: 14 });
    if (role && skillList[0]) attempts.push({ query: skillList[0], location: city, postedWithinDays: 14 });
    attempts.push({ query: primary });

    const isDemo = !isConfigured();
    const pool = new Map();
    let used = attempts[0];

    for (const attempt of attempts) {
        used = attempt;
        let found;
        try {
            found = await searchJobs({ ...attempt, limit: 20 });
        } catch (err) {
            // Keep whatever earlier attempts found; only fail if we have nothing.
            if (!pool.size) throw err;
            break;
        }
        found.forEach(j => { if (!pool.has(j.id)) pool.set(j.id, j); });
        if (pool.size >= limit * 2 || isDemo) break;
    }

    const ranked = rankJobs([...pool.values()], { designation: role, skills: skillList });
    return {
        jobs: ranked.slice(0, limit),
        isDemo,
        query: used.query,
        location: used.location || '',
        city,
        totalFound: pool.size
    };
}

module.exports = {
    searchJobs,
    isConfigured,
    generateDemoJobs,
    rankJobs,
    recommendJobs,
    extractCity,
    cleanDesignation,
    normalizeSkills
};
