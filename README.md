<div align="center">

# 💼 Lakshya Singh | Full Stack Web Developer Portfolio

A responsive personal portfolio with an online resume, a collaboration form and a Python backend.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-000000?style=for-the-badge&logo=flask&logoColor=white)

</div>

---

## 📑 Contents

- [About](#-about)
- [Features](#-features)
- [My work](#-my-work)
- [Project structure](#-project-structure)
- [Getting started](#-getting-started)
- [Security](#-security)
- [Connect](#-connect)

## 👨‍💻 About

I’m a Full Stack Web Developer and freelancer from Prayagraj, India. This project brings my skills, journey, projects and contact options together in one place.

## ✨ Features

| | Feature | Description |
|---|---|---|
| 🏠 | **Portfolio** | About, education, journey, skills, projects and languages |
| 📄 | **Resume** | A separate resume page with light and dark themes |
| 📨 | **Collaboration form** | Work and promotion requests with automatic pricing and email delivery |
| 🎮 | **Play Zone** | Tic-Tac-Toe, Snake and Sudoku in plain JavaScript |
| 🌗 | **Theme switch** | Light and dark modes |
| 📱 | **Responsive design** | Layouts for desktop, tablet and mobile |

## 🚀 My work

| Project | What it is |
|---|---|
| 🧮 **MetriFlow** | Advanced calculator and unit converter with themes |
| 📅 **CalFlow** | Productivity app with calendar, clock and calculator |
| 🧩 **CoreLife** | Personal umbrella site with a Flask backend for collaboration emails |
| 🗂️ **Portfolio and mini projects** | Portfolio sites, to-do apps, Python database systems and utilities |

## 📁 Project structure

```text
.
├── index.html              # Home page
├── assets/
│   ├── css/                # Page styles
│   ├── js/                 # Page scripts
│   ├── form/form.html      # Collaboration form
│   └── resume/resume.html  # Resume page
└── backend/
    ├── app.py              # Flask API
    └── requirements.txt    # Python packages
```

## ⚙️ Getting started

**1. Install the packages** (inside a virtual environment is recommended)

```bash
pip install -r backend/requirements.txt
```

**2. Create a `.env` file** with your own values

```env
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASSWORD=
MAIL_TO=
ALLOWED_ORIGINS=http://127.0.0.1:5000
```

> ⚠️ Never commit `.env`. Add it to `.gitignore`.

**3. Run the app**

```bash
python backend/app.py
```

Then open `http://127.0.0.1:5000`.

**Deployment:** set your backend address in `assets/js/form_function.js`, and add your site’s address to `ALLOWED_ORIGINS`.

## 🔒 Security

- ✅ Input validation on the server
- ✅ Rate limiting and a spam honeypot
- ✅ Allowed-origin checks and security headers
- ✅ Content Security Policy on the pages
- ✅ Secrets kept in environment variables
- ✅ The app stores no form submissions; they are sent by email

## 🤝 Connect

[![GitHub](https://img.shields.io/badge/GitHub-codinglaks-181717?style=for-the-badge&logo=github)](https://github.com/codinglaks)

Have a project in mind? Use the collaboration form on the portfolio.

---

<div align="center">

Made with ❤️ by **Lakshya Singh**

</div>


hg