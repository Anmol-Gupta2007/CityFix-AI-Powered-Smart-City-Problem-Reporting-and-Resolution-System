const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Simulated Department Mapping
const DEPARTMENT_MAP = {
  'Road damage': 'Public Works Department (PWD)',
  'Garbage': 'Sanitation & Waste Management',
  'Water': 'Water Supply Board',
  'Electricity': 'Municipal Electrical Dept',
  'Drainage': 'Stormwater & Sewerage Dept',
  'Public infrastructure': 'Civic Assets & Parks Dept'
};

// In-memory Database with sample complaints
let complaints = [
  {
    id: 'CF-1042',
    citizenId: 'CIT-001',
    title: 'Deep pothole near Main Market crossing',
    description: 'Large pothole causing traffic congestion and two-wheeler accidents.',
    category: 'Road damage',
    department: DEPARTMENT_MAP['Road damage'],
    location: 'Sector 12, Main Market Rd',
    status: 'In Progress',
    priority: 'High',
    createdAt: '2026-12-20T09:30:00Z',
    updatedAt: '2026-12-22T14:15:00Z',
    updates: [
      { time: '2026-12-20T09:30:00Z', note: 'Complaint submitted. AI categorized as Road damage (High Priority).' },
      { time: '2026-12-21T11:00:00Z', note: 'Assigned to Public Works Department (PWD).' },
      { time: '2026-12-22T14:15:00Z', note: 'Field crew dispatched for asphalt patching.' }
    ]
  },
  {
    id: 'CF-1041',
    citizenId: 'CIT-001',
    title: 'Overflowing garbage bin outside Park Gate 2',
    description: 'Waste has not been collected for 3 days, foul smell spreading.',
    category: 'Garbage',
    department: DEPARTMENT_MAP['Garbage'],
    location: 'Central Park, Gate 2',
    status: 'Pending',
    priority: 'Medium',
    createdAt: '2026-12-22T08:00:00Z',
    updatedAt: '2026-12-22T08:00:00Z',
    updates: [
      { time: '2026-12-22T08:00:00Z', note: 'Complaint logged. Awaiting department assignment.' }
    ]
  },
  {
    id: 'CF-1038',
    citizenId: 'CIT-001',
    title: 'Streetlight flickering and dead on 4th Avenue',
    description: 'Three consecutive streetlights are non-functional creating safety risk.',
    category: 'Electricity',
    department: DEPARTMENT_MAP['Electricity'],
    location: '4th Avenue, Block C',
    status: 'Resolved',
    priority: 'High',
    createdAt: '2026-12-15T18:45:00Z',
    updatedAt: '2026-12-18T16:20:00Z',
    updates: [
      { time: '2026-12-15T18:45:00Z', note: 'Complaint submitted via Citizen Portal.' },
      { time: '2026-12-18T16:20:00Z', note: 'LED fixtures replaced and verified by field supervisor.' }
    ]
  },
  {
    id: 'CF-1035',
    citizenId: 'CIT-001',
    title: 'Blocked roadside drain causing waterlogging',
    description: 'Plastic debris blocking stormwater inlet.',
    category: 'Drainage',
    department: DEPARTMENT_MAP['Drainage'],
    location: 'Station Road, Near Bus Stop',
    status: 'In Progress',
    priority: 'Medium',
    createdAt: '2026-12-19T10:10:00Z',
    updatedAt: '2026-12-21T12:00:00Z',
    updates: [
      { time: '2026-12-21T12:00:00Z', note: 'Desilting team scheduled for clearance.' }
    ]
  },
  {
    id: 'CF-1030',
    citizenId: 'CIT-001',
    title: 'Broken park bench near jogging track',
    description: 'Wooden slats snapped, sharp nails exposed.',
    category: 'Public infrastructure',
    department: DEPARTMENT_MAP['Public infrastructure'],
    location: 'Greenwood Community Park',
    status: 'Resolved',
    priority: 'Low',
    createdAt: '2026-12-10T07:20:00Z',
    updatedAt: '2026-12-14T15:00:00Z',
    updates: [
      { time: '2026-12-14T15:00:00Z', note: 'Bench repaired and repainted.' }
    ]
  },
  {
    id: 'CF-1029',
    citizenId: 'CIT-001',
    title: 'Main water pipeline leakage',
    description: 'Clean drinking water gushing out onto the footpath.',
    category: 'Water',
    department: DEPARTMENT_MAP['Water'],
    location: 'Civil Lines, Opp. Post Office',
    status: 'Pending',
    priority: 'High',
    createdAt: '2026-12-23T07:15:00Z',
    updatedAt: '2026-12-23T07:15:00Z',
    updates: [
      { time: '2026-12-23T07:15:00Z', note: 'Flagged as High Priority by AI triage engine.' }
    ]
  }
];

// Simple AI Triage Helper (Keyword-based simulation for hackathon)
function aiAnalyzeComplaint(title, description) {
  const text = `${title} ${description}`.toLowerCase();
  let category = 'Public infrastructure';
  let priority = 'Low';

  if (text.includes('pothole') || text.includes('road') || text.includes('asphalt')) {
    category = 'Road damage';
    priority = 'High';
  } else if (text.includes('garbage') || text.includes('bin') || text.includes('waste') || text.includes('trash')) {
    category = 'Garbage';
    priority = 'Medium';
  } else if (text.includes('water') || text.includes('pipe') || text.includes('leak')) {
    category = 'Water';
    priority = 'High';
  } else if (text.includes('light') || text.includes('wire') || text.includes('electric') || text.includes('pole')) {
    category = 'Electricity';
    priority = 'High';
  } else if (text.includes('drain') || text.includes('manhole') || text.includes('sewer') || text.includes('waterlog')) {
    category = 'Drainage';
    priority = 'Medium';
  }

  return { category, priority, department: DEPARTMENT_MAP[category] };
}

// Check for potential duplicate complaint
function checkDuplicate(title, location) {
  const loc = location.toLowerCase();
  const words = title.toLowerCase().split(' ').filter(w => w.length > 4);
  return complaints.find(c =>
    c.status !== 'Resolved' &&
    c.location.toLowerCase().includes(loc.slice(0, 8)) &&
    words.some(w => c.title.toLowerCase().includes(w))
  );
}

// GET Citizen Dashboard Summary & Complaints
app.get('/api/citizen/dashboard', (req, res) => {
  const citizenComplaints = complaints
    .filter(c => c.citizenId === 'CIT-001')
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  const stats = {
    total: citizenComplaints.length,
    pending: citizenComplaints.filter(c => c.status === 'Pending').length,
    inProgress: citizenComplaints.filter(c => c.status === 'In Progress').length,
    resolved: citizenComplaints.filter(c => c.status === 'Resolved').length
  };

  // Breakdown by category
  const categories = Object.keys(DEPARTMENT_MAP).reduce((acc, cat) => {
    acc[cat] = citizenComplaints.filter(c => c.category === cat).length;
    return acc;
  }, {});

  // Recent updates feed
  const recentUpdates = citizenComplaints
    .flatMap(c => c.updates.map(u => ({
      complaintId: c.id,
      title: c.title,
      status: c.status,
      time: u.time,
      note: u.note
    })))
    .sort((a, b) => new Date(b.time) - new Date(a.time))
    .slice(0, 6);

  res.json({
    citizen: { id: 'CIT-001', name: 'Aarav Sharma', ward: 'Ward 12 - Central' },
    stats,
    categories,
    recentUpdates,
    complaints: citizenComplaints
  });
});

// POST Submit a new complaint
app.post('/api/complaints', (req, res) => {
  const { title, description, location, categoryOverride } = req.body;

  if (!title || !description || !location) {
    return res.status(400).json({ error: 'Title, description, and location are required.' });
  }

  const aiResult = aiAnalyzeComplaint(title, description);
  const finalCategory = categoryOverride || aiResult.category;
  const finalDepartment = DEPARTMENT_MAP[finalCategory] || aiResult.department;
  const duplicate = checkDuplicate(title, location);

  const newComplaint = {
    id: `CF-${1043 + complaints.length}`,
    citizenId: 'CIT-001',
    title,
    description,
    category: finalCategory,
    department: finalDepartment,
    location,
    status: 'Pending',
    priority: aiResult.priority,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    updates: [
      {
        time: new Date().toISOString(),
        note: `Complaint submitted. Auto-assigned to ${finalDepartment} (${aiResult.priority} Priority).`
      }
    ]
  };

  complaints.unshift(newComplaint);

  res.status(201).json({
    message: 'Complaint submitted successfully',
    complaint: newComplaint,
    aiInsight: {
      detectedCategory: aiResult.category,
      recommendedPriority: aiResult.priority,
      possibleDuplicate: duplicate ? { id: duplicate.id, title: duplicate.title } : null
    }
  });
});

app.listen(PORT, () => {
  console.log(`CityFix Backend running at http://localhost:${PORT}`);
});
