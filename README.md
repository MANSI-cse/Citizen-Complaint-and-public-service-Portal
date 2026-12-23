# 🏛️ Citizen Complaint & Public Service Portal

<p align="center"><strong>Your Voice, Your Community.</strong></p>
<p align="center">A front-end prototype for reporting rural and urban civic issues.</p>

<p align="center">
<img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5"/>
<img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3"/>
<img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript"/>
<img src="https://img.shields.io/badge/Status-Prototype-blue?style=for-the-badge" alt="Prototype"/>
</p>

---

## 📌 About the Project
This portal guides citizens through raising a civic complaint. They pick the area type, category and complaint level, then type, speak or auto-draft the description. It is a front-end prototype with no backend yet.

## 🎯 Problem Statement
- Citizens often do not know where to report a civic issue.
- They may not know how to describe it.
- Rural and urban areas have different kinds of problems.

## 💡 Proposed Solution
A guided form with area-based categories, a choice of authority level, and voice input or drafting help for the description.

## ✨ Key Features

### 1. Guided Complaint Filing
- Categories change with the rural or urban area selected.
- Levels: Gram Panchayat, District, State or Central.

### 2. Easy Description
- Voice input using the Web Speech API (`en-IN`).
- Drafting from a JavaScript text template.

### 3. Supporting Details
- Location through the browser Geolocation API.
- Evidence file input and an anonymity checkbox.

### 4. Community & Tracking
- Vote counter for the current session.
- Four-stage status tracker (sample).
- Dashboard cards (sample data).

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Structure | HTML5 |
| Styling | CSS3 |
| Logic | JavaScript |
| Browser APIs | Web Speech, Geolocation |

## 🔄 Workflow

```mermaid
flowchart LR
    A[Select area] --> B[Choose category and level]
    B --> C[Type, speak or draft]
    C --> D[Add evidence and location]
    D --> E[Submit]
```

## 📸 Application Screenshots

### Home
<p align="center"><img src="screenshots/1-home.png" width="85%" alt="Home page"/></p>

### Rural Complaint
![Rural complaint with village categories](screenshots/2-rural-complaint.png)

### Urban Complaint
![Urban complaint with community voting](https://github.com/MANSI-cse/Citizen-Complaint-and-public-service-Portal/blob/main/Images/Screenshot%20(61).png)

### Status Tracker (sample)
![Status tracker](https://github.com/MANSI-cse/Citizen-Complaint-and-public-service-Portal/blob/main/Images/Screenshot%20(64).png)

### Dashboard (https://github.com/MANSI-cse/Citizen-Complaint-and-public-service-Portal/blob/main/Images/Screenshot%20(62).png)
![Dashboard]()

## 📂 Project Structure
```text
├── src/            # index.html, style.css, script.js
├── screenshots/    # App screenshots
├── Images/         # Dashboard screenshot
└── README.md
```

## ⚙️ Installation & Setup
```bash
git clone https://github.com/MANSI-cse/Citizen-Complaint-and-public-service-Portal.git
cd Citizen-Complaint-and-public-service-Portal/src
```
Open `index.html` in a browser. Chrome is recommended for voice input.

## 🔮 Future Enhancements
- [ ] Node.js and Express backend
- [ ] MongoDB or MySQL database for saving complaints
- [ ] Photo upload storage
- [ ] User authentication (JWT/OAuth) and admin panel
- [ ] Mobile-responsive layout
- [ ] Real-time tracking and analytics
- [ ] AI-based summarization

## 🎓 Learning Outcomes
Semantic HTML forms, CSS layout, DOM scripting, browser APIs and designing a user-friendly civic service flow.

## 🤝 Contributing
Contributions are welcome. Open an issue for bugs or ideas, or submit a pull request.

---
<p align="center"><strong>Citizen Portal – Making Every Complaint Easier to Raise. 🏛️</strong></p>
