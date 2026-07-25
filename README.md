# 🐛 BugHive — Bug Tracker

A clean, modern bug tracking tool built for QA engineers. Report, manage, and track bugs through their full lifecycle — all in the browser, no backend required.

---

## ✨ Features

- **Dashboard** — live stats, bar charts for status & priority, recent activity feed
- **Bug List** — filterable table with search across ID, title, tags, and assignee
- **Report Bug** — structured form capturing priority, severity, environment, steps to reproduce, expected vs actual result, and tags
- **Bug Detail** — full view with one-click status cycling and edit/delete actions
- **Filters** — filter by Status, Priority, Severity, and Environment simultaneously
- **Persistent Storage** — all data saved to `localStorage`; survives page refresh
- **Responsive** — works on desktop, tablet, and mobile

---

## 🖥️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Markup | HTML5 |
| Styling | CSS3 (custom, no frameworks) |
| Logic | Vanilla JavaScript (ES6+) |
| Storage | Browser `localStorage` |
| Fonts | Google Fonts — Inter |

No build tools, no dependencies, no install step.

---

## 🚀 Getting Started

```bash
git clone https://github.com/yaduvanshipreeti2000-hub/Bug-tracker.git
cd Bug-tracker
```

Then just open `index.html` in your browser — that's it.

---

## 📁 Project Structure

```
Bug-tracker/
├── index.html      # App shell, all views and layouts
├── style.css       # Dark theme, components, responsive styles
├── app.js          # All logic — CRUD, routing, charts, storage
└── README.md
```

---

## 🐞 Bug Fields

| Field | Description |
|-------|-------------|
| **Title** | Short descriptive name |
| **Description** | Full details of the bug |
| **Priority** | Critical / High / Medium / Low |
| **Severity** | Blocker / Critical / Major / Minor / Trivial |
| **Status** | Open → In Progress → Resolved → Closed |
| **Environment** | Production / Staging / QA / Development |
| **Browser / Platform** | Where the bug was observed |
| **Assigned To** | Developer responsible for the fix |
| **Steps to Reproduce** | Numbered steps to trigger the bug |
| **Expected Result** | What should happen |
| **Actual Result** | What actually happens |
| **Tags** | Comma-separated labels for quick search |

---

## 🔄 Bug Status Workflow

```
Open  ──►  In Progress  ──►  Resolved  ──►  Closed
 ▲                                              │
 └──────────────────────────────────────────────┘
```

Click **"Change Status"** on the detail page to cycle through states.

---

## 💡 Use Cases

- Practice bug reporting as a QA fresher
- Portfolio project to showcase QA skills
- Track bugs during manual testing sessions
- Learn structured defect documentation

---

## 🛠️ Future Improvements

- [ ] Export bugs to CSV / PDF
- [ ] Attach screenshots to bug reports
- [ ] Due dates and SLA tracking
- [ ] Dark / Light theme toggle
- [ ] Multi-project support
- [ ] Backend integration (Node.js + MongoDB)

---

## 👩‍💻 Author

**Preeti Yaduvanshi**  
QA Engineer | [GitHub](https://github.com/yaduvanshipreeti2000-hub)

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
