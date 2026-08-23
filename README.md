# Campus Lost & Found Matcher

An explainable, multi-factor Lost & Found matching system designed for university campuses. Built with a **Node.js/Express** backend, **Next.js 14** (App Router + Tailwind CSS) frontend, and **SQLite** database.

---

## 1. Executive Summary & Assessment Overview

In a campus environment, students and faculty frequently lose and discover items across classrooms, libraries, dining halls, and athletic facilities. Manually reading through hundreds of unstructured reports to find matching pairs is slow, error-prone, and inconsistent.

The **Campus Lost & Found Matcher** automates candidate discovery using a **deterministic, transparent 100-point weighted scoring model** that evaluates:
- Item aliases and category compatibility
- Natural language descriptive keywords and distinguishing markings (stickers, scratches, engravings)
- Campus landmark zones and proximity
- Temporal order and date gap proximity
- Color family clustering
- Brand verification and conflict penalties

Crucially, rather than treating matching as a "black box" or asserting false certainty, every match produces a **human-readable explanation** outlining *why* the items matched, *what contradictions* were penalized, and *what details* remain unverified.

---

## 2. System Architecture

```
nemm_project/
├── backend/                  # Node.js + Express + TypeScript + SQLite
│   ├── src/
│   │   ├── config/           # Database setup & schema initialization (better-sqlite3)
│   │   ├── controllers/      # HTTP request controllers (Reports, Matches, Seed)
│   │   ├── data/             # Benchmark test scenario seed data
│   │   ├── repositories/     # SQLite database CRUD operations & indexing
│   │   ├── routes/           # REST API route endpoints
│   │   ├── services/
│   │   │   ├── candidateFilter.ts       # Hard candidate filters (opposite types, category barriers)
│   │   │   ├── explanationGenerator.ts  # Natural language rationale synthesizer
│   │   │   ├── matching.service.ts      # Match pipeline orchestrator
│   │   │   ├── normalizer.ts            # Text, synonym, color, and landmark normalizers
│   │   │   └── scoringEngine.ts         # 100-point weighted scoring algorithm
│   │   ├── validation/       # Zod schemas for input validation
│   │   └── __tests__/        # Automated Vitest suite covering all 12 benchmark scenarios
│   └── package.json
│
├── frontend/                 # Next.js 14 (App Router) + React + Tailwind CSS
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx                 # Dashboard, stats, algorithm model overview
│   │   │   ├── reports/page.tsx         # Filterable report directory
│   │   │   ├── reports/new/page.tsx     # Lost & Found report creation form
│   │   │   ├── reports/[id]/page.tsx    # Report detail view & instant match solver
│   │   │   └── matches/page.tsx         # Global system-wide match explorer
│   │   ├── components/       # Reusable UI (Navbar, MatchCard, ScoreRing, Badges)
│   │   └── lib/              # Centralized API client & utility helpers
│   └── package.json
│
├── README.md                 # Complete system documentation
└── package.json              # Root project scripts
```

---

## 3. The Matching System & Algorithm

### A. Pipeline Overview

```mermaid
flowchart TD
    A[Target Report] --> B[Candidate Hard Filter]
    B -->|Check 1: Opposite Type Lost ↔ Found| C{Opposite Type?}
    C -- No --> X[Disqualify]
    C -- Yes --> D{Open Status?}
    D -- No --> X
    D -- Yes --> E{Category Compatible?}
    E -- No --> X
    E -- Yes --> F[Deterministic Normalization]
    F --> G[100-Point Weighted Scoring Engine]
    G --> H[Contradiction & Penalty Deductions]
    H --> I[Score Thresholding >= 30%]
    I -- Below 30% --> X
    I -- Above 30% --> J[Natural Language Rationale Synthesizer]
    J --> K[Ranked Candidate Matches]
```

---

### B. Scoring Weights (100 Points Total)

| Factor | Weight | Evaluation Method & Logic |
|---|:---:|---|
| **Item & Category** | **30 pts** | Exact item group (30 pts), closely related aliases e.g. *AirPods ↔ Wireless Earbuds* (26 pts), shared category with token overlap (22 pts), broad category match (15 pts). Fundamentally mismatched categories (e.g. Phone vs Backpack) are disqualified in the hard filter. |
| **Description Details** | **20 pts** | Jaccard token overlap of stemmed descriptive keywords after stop-word removal. High overlap gives 20 pts; presence of shared distinctive words (*charger*, *zipper*, *sticker*, *cable*, *crack*) awards up to 20 pts. |
| **Location Proximity** | **20 pts** | Exact campus landmark match e.g. *Library* (20 pts); related campus zone e.g. *Cafeteria ↔ Coffee Shop* (16 pts); partial token overlap (12 pts). Unrelated locations yield 0 pts. |
| **Date & Time Proximity** | **15 pts** | Same day with logical time period (15 pts); same day without time (14 pts); 1 day later (12 pts); 2–3 days later (10 pts); within 1 week (7 pts); within 2 weeks (4 pts). Large date gaps receive 2 pts. |
| **Color Family** | **10 pts** | Exact color match (10 pts); compatible color family e.g. *Navy ↔ Dark Blue*, *Silver ↔ Grey*, *Burgundy ↔ Red* (8 pts). Missing color is neutral (0 pts earned, no penalty). |
| **Brand & Distinctive Details** | **5 pts** | Matching brand or distinctive details e.g. *NASA astronaut sticker* (5 pts). |

---

### C. Missing Information vs. Conflicting Information (Core Philosophy)

A fundamental principle of this design is that **missing information is not the same as conflicting information**:

1. **Missing Information (Neutral)**:
   - If a student reports losing a bag without specifying a color, and a blue backpack is found, the system awards 0 points for color but **does not penalize** the report.
   - Real users often forget details; incomplete reports must remain matchable with appropriate humility in confidence.

2. **Conflicting Information (Penalties Applied)**:
   - **Conflicting Colors**: If the lost report specifies *Bright Red* and the found report specifies *Blue*, a **-5 point penalty** is deducted and flagged as a contradiction.
   - **Conflicting Brands**: If the lost report specifies *Nike* and the found report specifies *Adidas*, an **-8 point penalty** is deducted.
   - **Chronological Violation**: If an item is reported *found before it was lost*, a **-15 point penalty** is applied and flagged as a temporal contradiction.

---

### D. Confidence Thresholds

- **75 – 100% (Strong Match)**: High alignment across item type, location, date, and color. High likelihood of being the same item.
- **50 – 74% (Possible Match)**: Matches on primary attributes with minor variations (e.g., adjacent location or several days gap). Worth reviewing.
- **30 – 49% (Weak Match)**: Plausible but limited overlap (e.g., vague descriptions or significant date gap). Displayed with low confidence.
- **< 30% (Filtered Out)**: Not presented to the user to avoid noise.

---

### E. Explainability Output

Every match candidate returns a structured explanation:
```json
{
  "totalScore": 88,
  "confidence": "strong",
  "matchingFactors": [
    "Exact item match: Both identify as \"earbuds case\"",
    "High description overlap (black, airpods, case)",
    "Nearby campus zone: \"cafeteria\" and \"coffee shop beside cafeteria\"",
    "Reported on the same day (2026-08-22) with aligned time periods (afternoon → evening)",
    "Compatible color family: \"black\" and \"dark\""
  ],
  "conflictingFactors": [],
  "missingFactors": [],
  "summary": "Strong potential match (88%): Reports share compatible item category, matching or related colors, same or adjacent campus location, closely aligned date/time, high descriptive keyword similarity."
}
```

---

## 4. Benchmark Assessment Scenarios Matrix

All 12 evaluation scenarios are validated in the automated test suite (`backend/src/__tests__/scenarios.test.ts`):

| # | Scenario Description | Algorithm Response | Test Status |
|---|---|---|:---:|
| 1 | Same category, color, location, and date | Strong Match (&ge; 75%) with full factor breakdown | `PASSED` |
| 2 | Similar item names using synonyms (*AirPods ↔ Wireless Earbuds*) | Recognized via item aliases; awards item match points | `PASSED` |
| 3 | Same item but distant location (*Library vs Football field*) | Location awarded 0 pts; score drops to possible/weak without crashing | `PASSED` |
| 4 | Same item and location, but 2-week date gap | Date proximity reduced to 4 pts; remains possible match | `PASSED` |
| 5 | Different items sharing same color (*Black phone case vs Black backpack*) | Hard category barrier filters out before scoring | `PASSED` |
| 6 | Incomplete report (*Missing color & location*) | Treated as neutral; missing factors noted in explanation | `PASSED` |
| 7 | Conflicting brand (*Red Nike backpack vs Red Adidas backpack*) | -8 pt brand penalty deducted; conflict surfaced in explanation | `PASSED` |
| 8 | Chronological error (*Found date before lost date*) | -15 pt penalty applied; temporal conflict explicitly flagged | `PASSED` |
| 9 | Multiple possible matches | Candidates ranked in descending score order | `PASSED` |
| 10 | No suitable matches | Clean empty array returned when candidates are < 30% | `PASSED` |
| 11 | Duplicate or near-identical submissions | Both stored with unique IDs; self-matching strictly prevented | `PASSED` |
| 12 | Invalid form submissions (*Future dates, empty descriptions*) | Zod validator returns clear 400 Bad Request error details | `PASSED` |

---

## 5. Major Technical Decisions & Architecture Trade-offs

1. **Deterministic Rule Engine over Black-Box ML**:
   - For an assessment and MVP, rule-based matching with normalization and synonym dictionaries is 100% explainable, deterministic, testable, and has zero cold-start latency or training overhead.
2. **On-Demand Match Calculation**:
   - Matches are computed dynamically when requested. This ensures that new reports immediately reflect across all potential matches without requiring complex background sync workers or stale cache invalidation.
3. **Normalized Color Families and Landmark Zones**:
   - Color terms (*navy*, *midnight blue*, *dark blue*) and location strings (*outside library*, *main library 2nd floor*) are grouped into semantic zones, allowing realistic university phrasing to match cleanly.
4. **SQLite with Repository Pattern**:
   - Embedded, zero-configuration database that works seamlessly in local development while maintaining clean SQL queries and indexes.

---

## 6. Features Intentionally Excluded for MVP

To focus on a rock-solid matching engine within the assessment scope, the following were intentionally deferred:
- User authentication and role-based permissions (admin vs student)
- Image recognition / visual embeddings
- Live GPS / interactive campus map polygon rendering
- Automated email / SMS notification dispatchers
- Automated final ownership transfer / legal liability sign-off

---

## 7. Future Production Roadmap

If advancing this to a university-wide production platform:
1. **Vector Embeddings for Description**: Augment rule-based keywords with sentence embeddings (e.g. OpenAI `text-embedding-3-small` or local MiniLM) for semantic nuances in descriptions.
2. **Geospatial Distance Queries**: Use PostGIS / SQLite SpatiaLite to calculate exact walking distances between campus buildings.
3. **Automated Verification Challenge**: When an owner claims an item, generate challenge questions based on unrevealed distinctive details (e.g. "What was the lock screen wallpaper?").
4. **Automated Notification Triggers**: Webhooks/WebSockets to alert students when a &ge; 75% match is submitted.

---

## 8. AI Usage Disclosure

In compliance with the assessment guidelines:
- **AI Tools Used**: Antigravity AI Coding Assistant.
- **Workflow**: Used AI to scaffold the TypeScript type models, implement the normalization tables, construct the Next.js UI layout, and generate comprehensive Vitest test cases for the 12 evaluation scenarios.
- **Verification**: All matching weights, contradiction penalty formulas, threshold cutoffs, and edge cases were verified through 26 automated unit and scenario tests.

---

## 9. Getting Started & Running the Application

### Prerequisites
- **Node.js**: v18+ (tested on v20.19.0)
- **npm**: v9+ (tested on v10.8.2)

### Step 1: Install Dependencies
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Step 2: Run Automated Tests
```bash
# Run all 26 backend unit & scenario tests
cd backend
npm test
```

### Step 3: Start the Backend Server
```bash
cd backend
npm run dev
```
*Backend runs on `http://localhost:5000` with SQLite DB initialized automatically.*

### Step 4: Start the Frontend Application
In a separate terminal:
```bash
cd frontend
npm run dev
```
*Frontend runs on `http://localhost:3000`.*

### Step 5: Load Benchmark Sample Data
- Open `http://localhost:3000` in your browser.
- Click the **"Load Sample Data"** button in the navigation bar, or run:
```bash
curl -X POST http://localhost:5000/api/seed
```
- Navigate to **"Browse Reports"** or **"All Matches"** to inspect the benchmark scenarios.
