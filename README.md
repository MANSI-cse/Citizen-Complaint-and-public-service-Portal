<div align="center">

# 🏛️ Citizen Complaint & Public Service Portal

**A front-end prototype for reporting rural and urban civic issues**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Status](https://img.shields.io/badge/Status-Prototype-blue?style=for-the-badge)

[Problem](#problem) • [Screenshots](#screenshots) • [Features](#features) • [Tech Stack](#tech-stack) • [Workflow](#workflow) • [Setup](#setup) • [Roadmap](#roadmap)

</div>

<a id="problem"></a>
## 🎯 Problem & Solution

Citizens often do not know where to report a civic issue or how to describe it. This prototype guides them by area type, category and complaint level, and lets them speak or auto-draft the description.

<a id="screenshots"></a>
## 📸 Screenshots

<p align="center"><img src="screenshots/1-home.png" width="85%" alt="Home page"/><br/><b>Home</b></p>

<table>
<tr><td width="50%" valign="top"><a href="screenshots/2-rural-complaint.png"><img src="screenshots/2-rural-complaint.png" width="100%" alt="Rural Complaint"/></a><p align="center"><b>Rural Complaint</b><br/>Village categories with a drafted description</p></td><td width="50%" valign="top"><a href="screenshots/3-urban-complaint.png"><img src="screenshots/3-urban-complaint.png" width="100%" alt="Urban Complaint"/></a><p align="center"><b>Urban Complaint</b><br/>City categories and community voting</p></td></tr>
<tr><td width="50%" valign="top"><a href="screenshots/4-tracker.png"><img src="screenshots/4-tracker.png" width="100%" alt="Status Tracker"/></a><p align="center"><b>Status Tracker</b><br/>Four-stage progress view (sample)</p></td><td width="50%" valign="top"><a href="https://github.com/MANSI-cse/Citizen-Complaint-and-public-service-Portal/blob/main/Images/Screenshot%20(63).png" width="100%" alt="Dashboard"/></a><p align="center"><b>Dashboard</b><br/>Analytics cards (sample data)</p></td></tr>
</table>

<a id="features"></a>
## ✨ Features

| Feature | How it works |
|---|---|
| 🏘️ Rural / Urban categories | List updates with the selected area |
| 🏢 Complaint level | Gram Panchayat, District, State or Central |
| 🎤 Voice input | Web Speech API (`en-IN`) |
| 📝 Complaint drafting | JavaScript text template |
| 📍 Location | Browser Geolocation API |
| 📎 Evidence & anonymity | File input and checkbox in the form |
| 👍 Community voting | Live counter for the current session |

<a id="tech-stack"></a>
## 🛠️ Tech Stack

| Layer | Used |
|---|---|
| Structure | HTML5 |
| Styling | CSS3 |
| Logic | JavaScript |
| Browser APIs | Web Speech, Geolocation |

<a id="workflow"></a>
## 🔄 Workflow

```mermaid
flowchart LR
    A[Select area] --> B[Choose category and level]
    B --> C[Type, speak or draft]
    C --> D[Add evidence and location]
    D --> E[Submit]
```

<a id="setup"></a>
## 🚀 Setup

```bash
git clone https://github.com/MANSI-cse/Citizen-Complaint-and-public-service-Portal.git
cd Citizen-Complaint-and-public-service-Portal/src
```

Open `index.html` in a browser. Chrome is recommended for voice input.

## 📁 Project Structure

```text
├── src/            # index.html, style.css, script.js
├── screenshots/    # App screenshots
└── README.md
```

<a id="roadmap"></a>
## 🗺️ Roadmap

- [ ] Node.js and Express backend
- [ ] MongoDB or MySQL database for saving complaints
- [ ] Photo upload storage
- [ ] User authentication (JWT/OAuth) and admin panel
- [ ] Mobile-responsive layout
- [ ] Real-time tracking and analytics
- [ ] AI-based summarization

## 🤝 Contributing

All contributions are welcome. Open an issue for bugs or feature ideas, or submit a pull request.
