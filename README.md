# InternConnect | Internship Recommendation System

InternConnect is a single-page web application featuring student profile registration, custom skills database, internship vacancy posting, and an automated matchmaking recommendation system. 

Built completely with **Vanilla Web Technologies (HTML5, CSS3, ES6+ JavaScript)** and client-side storage, this codebase represents a clean, dependency-free development model suitable for developer portfolios and resumes.

---

## 🛠️ System Architecture & Design Pattern

The application implements a lightweight client-side **Model-View-Controller (MVC)** design pattern, structured as follows:

*   **Model (`mockData.js` / `localStorage`)**: Defines preloaded skill seeds and handles data persistence in the browser using version-isolated LocalStorage namespaces.
*   **View (`index.html` / `style.css`)**: Implements standard, semantic HTML5 structure styled via a modern, dark-themed glassmorphism CSS grid design system.
*   **Controller (`app.js`)**: Coordinates user events, triggers view routing, handles client-side form validation, and computes the internship matchmaking logic.

---

## 📂 Project Directory Structure

```text
skill-internship-recommender/
│
├── index.html         # Application views, glass containers, lookup controls, and forms
├── style.css          # Color variables, CSS reset, layout classes, responsive media queries
├── mockData.js        # Default seed repository arrays for skills
├── app.js             # SPA Router, LocalStorage controllers, and matchmaking calculations
└── README.md          # Project technical documentation (this file)
```

---

## 🧮 Matchmaking Compatibility Algorithm

The recommendation engine calculates a student's **Compatibility Index** against active internships using set theory operations on arrays.

Given:
*   $S$: The set of skills acquired by a student.
*   $R$: The set of skills required for an internship vacancy.

The matching score is computed as the cardinality of the intersection divided by the cardinality of the required set:

$$\text{Compatibility Index} = \left( \frac{|S \cap R|}{|R|} \right) \times 100\%$$

### Complexity Analysis
*   **Time Complexity**: $O(N \times M)$ where $N$ is the number of posted internships and $M$ is the average number of required skills, calculated on lookup using array intersection routines.
*   **Ranking**: Recommendations are sorted in descending order (highest matching index first).

---

## 🚀 Key Technical Features

1.  **Single-Page Router**: Client-side view router changes views dynamically using hash-less active tabs selectors, preventing browser refreshes.
2.  **Client-Side CRUD**: LocalStorage modules track and persist skills, student rosters, and active internship vacancies.
3.  **Dynamic Badge selection**: Click-to-select badge pill components replace traditional checkboxes for a more fluid and modern visual experience.
4.  **Learning Simulation**: Recruiters can click missing skills inside any internship match card to instantly simulate learning that skill, triggering real-time recalculations of compatibility scores.

---

## 💻 Setup & Git Deployment

### 1. Running Locally
*   Double-click `index.html` to launch it directly in any modern web browser.
*   *Alternatively*, right-click `index.html` inside VS Code and select **Open with Live Server** (if Live Server extension is installed).

### 2. Pushing to GitHub
Open your terminal in the project directory and run the following commands:
```bash
git init
git add .
git commit -m "Initial commit: Professional portfolio build"
git branch -M main
git remote add origin https://github.com/your-username/internconnect.git
git push -u origin main
```
