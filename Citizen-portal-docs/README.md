# 🏛️ Citizen Complaint & Public Service Portal

<div align="center">

![Portal Banner](https://images.unsplash.com/photo-1597262975002-c5c3b14bbd62?w=900&h=300&fit=crop)

**Empowering Citizens. Bridging Governance. Driving Change.**

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-Click_Here-blue?style=for-the-badge)](https://codepen.io/MANSI-cse/pen/ZYpOVMX)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](LICENSE.txt)

</div>

---

## 📌 About The Project

The **Citizen Complaint & Public Service Portal** is a web-based grievance management system designed to bridge the communication gap between Indian citizens and government authorities — at every level from Gram Panchayat to Central Government.

> *"Your voice as a citizen helps build a stronger and better nation."*

This project was built with a focus on **accessibility, inclusivity, and real-world impact** — ensuring that both rural villagers and urban residents can raise their concerns and track resolution progress seamlessly.

---

## 🌟 Key Features

| Feature | Description |
|---|---|
| 🗂️ **Smart Complaint Registration** | Dynamic category system for Rural & Urban areas |
| 🎤 **Voice Assistant** | Speech-to-text input (Web Speech API, tuned for `en-IN`) |
| 🤖 **AI Complaint Generator** | Auto-generates formal complaint text from selections |
| 📍 **Live Location Detection** | Browser Geolocation API integration |
| 📊 **Analytics Dashboard** | Visual stats — Total, Resolved, Pending complaints |
| 🔄 **Status Tracker** | Step-by-step complaint progress tracker |
| 🗳️ **Community Voting** | Citizens upvote high-priority shared issues |
| 👤 **Anonymous Complaints** | Option to file complaints without identity |
| 📎 **Evidence Upload** | Photo/video attachment support |

---

## 🔄 System Workflow

```
┌────────────────────────────────────────────────────────────┐
│                    CITIZEN PORTAL FLOW                      │
└────────────────────────────────────────────────────────────┘

  [Citizen Visits Portal]
          │
          ▼
  ┌───────────────┐
  │  Select Area  │──── Rural ────┐
  │  Type         │               ├──► Dynamic Categories Load
  └───────────────┘──── Urban ───┘
          │
          ▼
  ┌───────────────────────────────────────────┐
  │            COMPLAINT INPUT                 │
  │  ┌──────────┐  ┌──────────┐  ┌─────────┐ │
  │  │ Manual   │  │ Voice 🎤 │  │ AI Bot  │ │
  │  │  Type    │  │ Input    │  │  🤖     │ │
  │  └──────────┘  └──────────┘  └─────────┘ │
  └───────────────────────────────────────────┘
          │
          ▼
  ┌───────────────┐
  │  Select Level │──► Gram Panchayat / District / State / Central
  └───────────────┘
          │
          ▼
  ┌───────────────────────┐
  │  Add Details          │
  │  • Location (GPS) 📍  │
  │  • Evidence Upload 📎  │
  │  • Anonymous Option 👤 │
  └───────────────────────┘
          │
          ▼
  ┌───────────────┐
  │    Submit     │
  └───────────────┘
          │
          ▼
  ┌──────────────────────────────────────────────┐
  │              STATUS TRACKER                   │
  │  [Submitted] → [Under Review] → [In Process] → [Resolved] │
  └──────────────────────────────────────────────┘
          │
          ▼
  ┌───────────────────────┐
  │  ANALYTICS DASHBOARD  │
  │  • Total Complaints   │
  │  • Resolved Count     │
  │  • Pending Count      │
  │  • Top Issues         │
  └───────────────────────┘
```

---

## 🗂️ Repositories

- `citizen-portal-frontend`: web pages
- `citizen-portal-backend`: Node.js API
- `citizen-portal-docs`: documentation

---

## 🖥️ Screenshots

### 🏠 Home Page
> Landing page with civic message and hero imagery

![Home](https://images.unsplash.com/photo-1597262975002-c5c3b14bbd62?w=700&h=350&fit=crop)

---

### 📝 Complaint Registration
> Smart form with Rural/Urban category switcher, voice input, and AI generator

![Complaint Form](https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=700&h=350&fit=crop)

---

### 📊 Analytics Dashboard
> At-a-glance view of complaint statistics

| Metric | Count |
|--------|-------|
| Total Complaints | 120 |
| ✅ Resolved | 85 |
| ⏳ Pending | 35 |
| 🔝 Top Issue | Road Damage |

---

## ⚙️ Tech Stack

```
Frontend
├── HTML5          → Semantic structure, form elements
├── CSS3           → Custom layout, responsive design, animations
└── JavaScript     → DOM manipulation, API integrations
    ├── Web Speech API    → Voice input (en-IN locale)
    ├── Geolocation API   → GPS-based location detection
    └── File API          → Evidence upload handling
```

**No frameworks. No dependencies. Pure Web APIs.** ✅

---

## 🚀 Getting Started

Run `npm start` in the backend repo, then open `index.html` from the frontend repo.

---

## 🧠 JavaScript Functions Reference

| Function | Purpose |
|----------|---------|
| `showPage(page)` | SPA-style navigation between sections |
| `loadAreaCategories()` | Dynamically populates categories based on Rural/Urban |
| `startVoice()` | Initiates Web Speech API voice recognition |
| `generateAIComplaint()` | Auto-generates complaint text from user selections |
| `getLocation()` | Fetches GPS coordinates via Geolocation API |
| `vote()` | Increments community vote counter |

---

## 🌍 Real-World Impact

This project addresses a critical gap in Indian civic infrastructure:

- 🏘️ **Rural inclusion** — categories like Water Supply, Agriculture, Health Center for village-level issues
- 🏙️ **Urban coverage** — Traffic, Garbage, Public Transport for city dwellers
- 🗣️ **Language accessibility** — Voice input in `en-IN` for low-literacy users
- 🔒 **Privacy-first** — Anonymous complaint filing option
- 📡 **Multi-level escalation** — From Gram Panchayat → District → State → Central

---

## 🔮 Future Enhancements

- [x] Backend integration (Node.js)
- [ ] Real database for complaint storage (MongoDB)
- [ ] SMS/Email notifications on status update
- [ ] Multilingual support (Hindi, Punjabi, Tamil...)
- [ ] Admin dashboard for government officials
- [ ] Real-time chart using Chart.js / D3.js
- [ ] PWA support for offline access
- [ ] OTP-based citizen authentication

---

## 👩‍💻 Author

**Mansi** — Computer Science & Engineering Student

[![GitHub](https://img.shields.io/badge/GitHub-100000?style=for-the-badge&logo=github&logoColor=white)](https://github.com/YOUR_USERNAME)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://linkedin.com/in/YOUR_PROFILE)
[![CodePen](https://img.shields.io/badge/CodePen-000000?style=for-the-badge&logo=codepen&logoColor=white)](https://codepen.io/MANSI-cse)

---

## 📄 License

This project is licensed under the **MIT License** — see [LICENSE.txt](LICENSE.txt) for details.

---

<div align="center">

⭐ **If this project inspired you, give it a star!** ⭐

*Built with ❤️ for Indian citizens*

</div>
