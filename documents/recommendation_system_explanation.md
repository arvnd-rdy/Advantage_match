# Insight Advantage Recommendation System

## Overview

The Insight Advantage platform features an AI-powered recommendation engine that intelligently matches consultants with relevant consulting opportunities based on their profiles, skills, and preferences.

## How It Works

The recommendation system analyzes multiple factors to calculate a compatibility score (0-100%) between consultants and consulting requests:

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│  Consultant     │    │ Recommendation  │    │  Consulting     │
│  Profile        │───▶│    Engine       │◀───│  Requests       │
│                 │    │                 │    │                 │
│ • Specialization│    │ ┌─────────────┐ │    │ • Project Type  │
│ • Experience    │    │ │   Scoring   │ │    │ • Budget Range  │
│ • Hourly Rate   │    │ │  Algorithm  │ │    │ • Requirements  │
│ • Location      │    │ │             │ │    │ • Timeline      │
│ • Work Prefs    │    │ └─────────────┘ │    │ • Location      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │ Filtered Results │
                       │   (≥40% Match)   │
                       │                 │
                       │ • Ranked List   │
                       │ • Match Reasons │
                       │ • Compatibility │
                       └─────────────────┘
```

## Scoring Algorithm

The system uses a weighted scoring approach:

| Factor | Weight | Description |
|--------|--------|-------------|
| **Specialization** | 35% | Direct skill/expertise matching |
| **Experience Level** | 25% | Seniority and qualification alignment |
| **Budget Compatibility** | 20% | Hourly rate vs. project budget |
| **Work Mode** | 10% | Remote/hybrid/on-site preferences |
| **Location** | 5% | Geographic proximity |
| **Urgency** | 5% | Application deadline proximity |

### Scoring Formula
```
Total Score = (Specialization × 0.35) + (Experience × 0.25) + 
              (Budget × 0.20) + (Work Mode × 0.10) + 
              (Location × 0.05) + (Urgency × 0.05)
```

## Filtering Logic

The system only shows recommendations with a **minimum 40% compatibility score** to ensure quality matches. This prevents overwhelming consultants with irrelevant opportunities.

## Real Examples

### Example 1: High Match (55% Score)

**Consultant Profile (Demo1):**
- Specialization: Vocational Rehabilitation, Career Assessment, Disability Services
- Experience: Expert (15+ years)
- Hourly Rate: $175/hr
- Location: Boston, MA
- Work Preference: Hybrid

**Consulting Request:**
- Project: "Vocational Assessment Program Implementation"
- Type: Vocational Assessment Services
- Budget: $150-$200/hr
- Location: Massachusetts
- Duration: 3-4 months

**Why it matches:**
- ✅ **Perfect specialization match** (35 points)
- ✅ **Budget within range** ($175 fits $150-$200) (20 points)
- ✅ **Expert level qualification** - No scoring details provided in requirements

**Match Reasons Generated:**
- "Budget range matches your $175/hr rate"
- "Your Expert level fits perfectly"
- "Hybrid work option available"

### Example 2: Moderate Match (45% Score)

**Consultant Profile (Demo1):**
- Same profile as above

**Consulting Request:**
- Project: "Workplace Accommodation Assessment for Manufacturing"
- Type: Disability Accommodation Consulting
- Budget: $160-$180/hr
- Location: Connecticut
- Duration: 2-3 months

**Why it matches:**
- ✅ **Related specialization** (Disability Services experience) (24.5 points - 70% of 35)
- ✅ **Budget compatible** ($175 in range) (20 points)
- ✅ **Expert qualification** matches requirements

**Match Reasons Generated:**
- "Related to your Vocational Rehabilitation, Career Assessment, Disability Services expertise"
- "Budget range matches your $175/hr rate"
- "Your Expert level fits perfectly"

