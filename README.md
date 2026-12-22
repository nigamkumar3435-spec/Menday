# 🛠️ Menday

### A Calmer Bench for Repair Cafés

**Repair Ticket Management • Volunteer Workspace • Bench Journal • Privacy-First Design**

<p align="center">
  <a href="https://menday.embarko.app/">
    <img src="https://img.shields.io/badge/Live%20Demo-Menday-2E8B75?style=for-the-badge" alt="Live Demo"/>
  </a>
  <img src="https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js" alt="Next.js"/>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react" alt="React"/>
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss" alt="Tailwind CSS"/>
  <img src="https://img.shields.io/badge/Supabase-Backend-3FCF8E?style=for-the-badge&logo=supabase" alt="Supabase"/>
</p>

<p align="center">
  <a href="https://menday.embarko.app/"><strong>🌐 Visit Live Application</strong></a>
</p>

---

## 📌 Overview

**Menday** is a privacy-first repair management platform designed for volunteer repair cafés.

It provides a simple digital workspace where volunteers can register broken items, document repair progress, upload photos, and maintain timestamped bench notes.

Whether someone brings in a broken lamp, toaster, coat, or bicycle, Menday helps volunteers record the repair journey and makes it easier to continue unfinished work.

### 🎯 Core Idea

- Organize repair requests through digital tickets.
- Maintain a history of diagnoses, outcomes, and bench notes.
- Track repair activity and volunteer contributions.
- Protect individual volunteer ticket information through role-based access and database security.

**Live Application:** https://menday.embarko.app/

---

## ✨ Key Features

### 1. 🔐 Secure Authentication
- Email magic-link authentication.
- Google and GitHub sign-in.
- Supabase Auth integration.
- Protected application routes.
- Automatic redirection to the originally requested page after sign-in.

### 2. 🎫 Repair Ticket Management
- Create, view, update, and delete repair tickets.
- Record item name, owner, contact information, and category.
- Set priority, status, intake date, and target date.
- Document the owner's problem description, diagnosis, and repair outcome.

### 3. 📸 Intake Photo Management
- Upload repair-item photographs.
- Supports JPG, PNG, and WebP.
- Maximum upload size: 5 MB.
- Private Supabase Storage.
- Short-lived signed URLs for secure photo previews.
- Android camera capture support.

### 4. 📝 Digital Bench Journal
- Add timestamped repair notes.
- Record optional time spent on repairs.
- Edit and delete notes.
- View notes in newest-first order.
- Maintain repair progress for future reference.

### 5. 📊 Interactive Dashboard
- View open repair tickets.
- Track items ready for pickup.
- Monitor monthly bench hours.
- View recent repair
