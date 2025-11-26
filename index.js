const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const app = express();
const PORT = 6000;

app.use(cors());
app.use(express.json());

// Mock user credentials
const users = {
  'testuser': 'password123',
  'admin': 'admin123',
  'doctor1': 'doctor123'
};

// Mock tokens storage (in production, use Redis or database)
const tokens = new Map();

// Mock lab reports database
const labReports = {
  'A238191': [
    { rn: "1", visit_id: "IP-2023-001", collected_date: "2023-07-25 11:43" },
    { rn: "2", visit_id: "OP-2022-045", collected_date: "2022-10-02 12:10" },
    { rn: "3", visit_id: "OP-2023-012", collected_date: "2023-01-20 12:15" },
    { rn: "4", visit_id: "OP-2023-089", collected_date: "2023-05-10 09:30" }
  ],
  'A187450': [
    { rn: "1", visit_id: "OP-2023-156", collected_date: "2023-06-15 14:20" },
    { rn: "2", visit_id: "IP-2023-034", collected_date: "2023-08-22 08:45" }
  ],
  'A654321': [
    { rn: "1", visit_id: "OP-2023-201", collected_date: "2023-09-05 10:15" }
  ],
  'A402981': [
    { rn: "1", visit_id: "OP-2022-301", collected_date: "2022-11-18 16:30" },
    { rn: "2", visit_id: "OP-2023-067", collected_date: "2023-03-14 11:00" }
  ]
};

// Mock detailed lab report data
const reportDetails = {
  '2023-07-25 11:43': {
    visit_no: "IP-2023-001",
    visit_type: "Inpatient",
    sample_date: "2023-07-25 11:43",
    completed_on: "2023-07-25 15:30",
    completed_by: "Dr. Ahmed Hassan",
    patient: {
      patient_id: "IGMH0000000001",
      name: "Test Patient One",
      dob: "2000-12-01",
      gender: "MALE",
      national_id: "A238191",
      passport_no: null
    },
    investigations: [
      {
        investigation_type: "Profile",
        profile_name: "Complete Blood Count (CBC)",
        tests: [
          {
            test_name: "Hemoglobin",
            parameters: [
              {
                name: "",
                result_type: "Numeric",
                result: 14.2,
                unit: "g/dL",
                reference_range: { low: "13.5", high: "17.5" },
                microscopy: null,
                comments: null
              }
            ],
            footer: null
          },
          {
            test_name: "White Blood Cell Count",
            parameters: [
              {
                name: "",
                result_type: "Numeric",
                result: 7.5,
                unit: "10*3/uL",
                reference_range: { low: "4.5", high: "11.0" },
                microscopy: null,
                comments: null
              }
            ],
            footer: null
          },
          {
            test_name: "Platelet Count",
            parameters: [
              {
                name: "",
                result_type: "Numeric",
                result: 250,
                unit: "10*3/uL",
                reference_range: { low: "150", high: "400" },
                microscopy: null,
                comments: null
              }
            ],
            footer: null
          }
        ]
      }
    ]
  },
  '2022-10-02 12:10': {
    visit_no: "OP-2022-045",
    visit_type: "Outpatient",
    sample_date: "2022-10-02 12:10",
    completed_on: "2022-10-02 16:45",
    completed_by: "Dr. Sarah Mohamed",
    patient: {
      patient_id: "IGMH0000000001",
      name: "Test Patient One",
      dob: "2000-12-01",
      gender: "MALE",
      national_id: "A238191",
      passport_no: null
    },
    investigations: [
      {
        investigation_type: "Profile",
        profile_name: "Liver Function Test",
        tests: [
          {
            test_name: "Serum Bilirubin - Total",
            parameters: [
              {
                name: "",
                result_type: "Numeric",
                result: 2.1,
                unit: "mg/dL",
                reference_range: { low: ".2", high: "1.2" },
                microscopy: null,
                comments: "Slightly elevated"
              }
            ],
            footer: null
          },
          {
            test_name: "Serum Bilirubin - Direct",
            parameters: [
              {
                name: "",
                result_type: "Numeric",
                result: 1.0,
                unit: "mg/dL",
                reference_range: { low: "0", high: ".5" },
                microscopy: null,
                comments: null
              }
            ],
            footer: null
          },
          {
            test_name: "ALT (SGPT)",
            parameters: [
              {
                name: "",
                result_type: "Numeric",
                result: 35,
                unit: "U/L",
                reference_range: { low: "0", high: "41" },
                microscopy: null,
                comments: null
              }
            ],
            footer: null
          }
        ]
      }
    ]
  },
  '2023-01-20 12:15': {
    visit_no: "OP-2023-012",
    visit_type: "Outpatient",
    sample_date: "2023-01-20 12:15",
    completed_on: "2023-01-20 18:20",
    completed_by: "Dr. Ali Ibrahim",
    patient: {
      patient_id: "IGMH0000000001",
      name: "Test Patient One",
      dob: "2000-12-01",
      gender: "MALE",
      national_id: "A238191",
      passport_no: null
    },
    investigations: [
      {
        investigation_type: "Single Service",
        test_name: "Blood Glucose - Fasting",
        parameters: [
          {
            name: "",
            result_type: "Numeric",
            result: 95,
            unit: "mg/dL",
            reference_range: { low: "70", high: "100" },
            microscopy: null,
            comments: "Normal fasting glucose"
          }
        ],
        footer: null
      },
      {
        investigation_type: "Single Service",
        test_name: "HbA1c",
        parameters: [
          {
            name: "",
            result_type: "Numeric",
            result: 5.6,
            unit: "%",
            reference_range: { low: "4.0", high: "5.6" },
            microscopy: null,
            comments: null
          }
        ],
        footer: null
      }
    ]
  },
  '2023-05-10 09:30': {
    visit_no: "OP-2023-089",
    visit_type: "Outpatient",
    sample_date: "2023-05-10 09:30",
    completed_on: "2023-05-10 14:15",
    completed_by: "Dr. Aminath Zeena",
    patient: {
      patient_id: "IGMH0000000001",
      name: "Test Patient One",
      dob: "2000-12-01",
      gender: "MALE",
      national_id: "A238191",
      passport_no: null
    },
    investigations: [
      {
        investigation_type: "Single Service",
        test_name: "Urine Culture & Sensitivity",
        parameters: [
          {
            name: "",
            result_type: "Form",
            result: null,
            unit: null,
            reference_range: { low: null, high: null },
            microscopy: "Culture: Growth of E. coli",
            comments: "Interpretive criteria as per CLSI guidelines",
            organisms: [
              {
                sequenceno: "1",
                organismname: "Escherichia coli",
                lookupvalue: ">100,000 CFU/ml"
              }
            ],
            antibiotics: [
              {
                organism_name: "Escherichia coli",
                antibiotics_name: "Ciprofloxacin",
                mic: "<=0.25",
                interpretation: "S"
              },
              {
                organism_name: "Escherichia coli",
                antibiotics_name: "Amoxicillin/Clavulanic acid",
                mic: "8.0",
                interpretation: "S"
              },
              {
                organism_name: "Escherichia coli",
                antibiotics_name: "Ceftriaxone",
                mic: "<=1.0",
                interpretation: "S"
              }
            ]
          }
        ],
        footer: "S=Sensitive, I=Intermediate, R=Resistant"
      }
    ]
  },
  '2023-06-15 14:20': {
    visit_no: "OP-2023-156",
    visit_type: "Outpatient",
    sample_date: "2023-06-15 14:20",
    completed_on: "2023-06-15 17:30",
    completed_by: "Dr. Mohamed Nasheed",
    patient: {
      patient_id: "IGMH0000000002",
      name: "Test Patient Two",
      dob: "1985-05-20",
      gender: "FEMALE",
      national_id: "A187450",
      passport_no: null
    },
    investigations: [
      {
        investigation_type: "Profile",
        profile_name: "Lipid Profile",
        tests: [
          {
            test_name: "Total Cholesterol",
            parameters: [
              {
                name: "",
                result_type: "Numeric",
                result: 195,
                unit: "mg/dL",
                reference_range: { low: "0", high: "200" },
                microscopy: null,
                comments: "Desirable"
              }
            ],
            footer: null
          },
          {
            test_name: "HDL Cholesterol",
            parameters: [
              {
                name: "",
                result_type: "Numeric",
                result: 55,
                unit: "mg/dL",
                reference_range: { low: "40", high: "60" },
                microscopy: null,
                comments: null
              }
            ],
            footer: null
          },
          {
            test_name: "LDL Cholesterol",
            parameters: [
              {
                name: "",
                result_type: "Numeric",
                result: 120,
                unit: "mg/dL",
                reference_range: { low: "0", high: "100" },
                microscopy: null,
                comments: "Borderline high"
              }
            ],
            footer: null
          },
          {
            test_name: "Triglycerides",
            parameters: [
              {
                name: "",
                result_type: "Numeric",
                result: 100,
                unit: "mg/dL",
                reference_range: { low: "0", high: "150" },
                microscopy: null,
                comments: null
              }
            ],
            footer: null
          }
        ]
      }
    ]
  }
};

// Generate a random token
function generateToken() {
  return `1|${crypto.randomBytes(32).toString('hex')}`;
}

// Middleware to verify token
function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: "Unauthorized",
      message: "Missing or invalid token"
    });
  }

  const token = authHeader.substring(7);
  
  if (!tokens.has(token)) {
    return res.status(401).json({
      error: "Unauthorized",
      message: "Invalid or expired token"
    });
  }

  // Check if token is expired
  const tokenData = tokens.get(token);
  if (new Date() > new Date(tokenData.expires_at)) {
    tokens.delete(token);
    return res.status(401).json({
      error: "Unauthorized",
      message: "Token has expired"
    });
  }

  req.user = tokenData.username;
  next();
}

// POST /generate-token - Generate access token
app.post('/generate-token', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(422).json({
      error: "Unprocessable Content",
      message: "Username and password are required"
    });
  }

  if (users[username] !== password) {
    return res.status(401).json({
      error: "Unauthorized",
      message: "Invalid credentials"
    });
  }

  const token = generateToken();
  const expiresAt = new Date();
  expiresAt.setMonth(expiresAt.getMonth() + 8); // Token valid for 8 months

  tokens.set(token, {
    username,
    expires_at: expiresAt.toISOString()
  });

  res.json({
    access_token: token,
    token_type: "Bearer",
    expires_at: expiresAt.toISOString()
  });
});

// GET /api/lab-results/get-list - Get list of lab reports
app.get('/api/lab-results/get-list', verifyToken, (req, res) => {
  const { identity_number, per_page = 15 } = req.query;

  if (!identity_number) {
    return res.status(422).json({
      error: "Unprocessable Content",
      message: "identity_number is required"
    });
  }

  const reports = labReports[identity_number];

  if (!reports) {
    return res.status(404).json({
      error: "Not Found",
      message: "No reports found for this identity number"
    });
  }

  const perPageNum = parseInt(per_page);
  const baseUrl = `${req.protocol}://${req.get('host')}${req.path}`;

  res.json({
    current_page: 1,
    data: reports,
    first_page_url: `${baseUrl}?page=1`,
    from: 1,
    last_page: 1,
    last_page_url: `${baseUrl}?page=1`,
    links: [
      { url: null, label: "&laquo; Previous", active: false },
      { url: `${baseUrl}?page=1`, label: "1", active: true },
      { url: null, label: "Next &raquo;", active: false }
    ],
    next_page_url: null,
    path: baseUrl,
    per_page: perPageNum,
    prev_page_url: null,
    to: reports.length,
    total: reports.length
  });
});

// GET /api/lab-results/get-report - Get detailed lab report
app.get('/api/lab-results/get-report', verifyToken, (req, res) => {
  const { identity_number, collected_at } = req.query;

  if (!identity_number || !collected_at) {
    return res.status(422).json({
      error: "Unprocessable Content",
      message: "identity_number and collected_at are required"
    });
  }

  const report = reportDetails[collected_at];

  if (!report) {
    return res.status(404).json({
      error: "Not Found",
      message: "Report not found for this collection date"
    });
  }

  // Verify the identity number matches the report
  if (report.patient.national_id !== identity_number) {
    return res.status(404).json({
      error: "Not Found",
      message: "Report not found for this identity number and collection date"
    });
  }

  res.json(report);
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: "OK",
    message: "IGMH Lab Mock API is running",
    timestamp: new Date().toISOString()
  });
});

// Root endpoint with API info
app.get('/', (req, res) => {
  res.json({
    name: "IGMH Lab Results Mock API",
    version: "1.0.0",
    description: "Mock API for testing IGMH ePortal Lab Results integration",
    base_url: `${req.protocol}://${req.get('host')}`,
    endpoints: {
      "POST /generate-token": "Generate access token",
      "GET /api/lab-results/get-list": "Get list of lab reports (requires auth)",
      "GET /api/lab-results/get-report": "Get detailed lab report (requires auth)",
      "GET /health": "Health check endpoint"
    },
    test_credentials: {
      users: Object.keys(users),
      note: "Check README.md for passwords"
    },
    test_data: {
      identity_numbers: Object.keys(labReports),
      note: "Use these IDs to test the API"
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: "Not Found",
    message: "The requested endpoint does not exist"
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: "Internal Server Error",
    message: "An unexpected error occurred"
  });
});

app.listen(PORT, () => {
  console.log(`🏥 IGMH Lab Mock API server running at http://localhost:${PORT}`);
  console.log(`📚 API documentation available at http://localhost:${PORT}`);
  console.log(`✅ Health check: http://localhost:${PORT}/health`);
});