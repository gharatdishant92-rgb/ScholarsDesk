# ScholarsDesk — Student Management System

A full-stack Student Management Dashboard built with React, TypeScript, Tailwind CSS, React Router, Firebase Authentication, and Cloud Firestore.

## Features

- **Administrator Dashboard**: Live enrollment counts (total registered students, active departments, 1st/2nd/3rd/Final year cohorts), recent registrations table, and department distribution breakdown.
- **Student Registration**: Validated registration form (Full Name, Roll Number, Email, Phone, Gender, Date of Birth, Department, Academic Year, Address) with atomic roll-number uniqueness checks and duplicate email prevention.
- **Student Directory & Search**: Structured directory table with instant search across name, roll number, email, department, and student ID, plus academic year tabs, department filters, and CSV export.
- **Student Profiles & Editing**: Dedicated student profile pages (`/students/:id`), pre-filled edit workflows (`/students/:id/edit`), and delete confirmation dialogs.
- **Workspace Settings**: Configurable institution name, academic term, default department, and sample dataset seeding stored in Firestore.

## Project Structure

- `src/lib/firebase.ts` — Firebase Auth & Cloud Firestore initialization
- `src/lib/firestoreError.ts` — Structured Firestore error handling
- `src/services/` — Firestore CRUD operations (`studentService.ts`, `settingsService.ts`)
- `src/utils/validation.ts` — Form validation synchronized with `firebase-blueprint.json`
- `src/context/` — Authentication, real-time student subscription, and toast providers
- `src/components/` — Layout shell, reusable `StudentForm`, `ConfirmDeleteModal`, `SignInScreen`, `ErrorBoundary`
- `src/pages/` — `DashboardPage`, `StudentsPage`, `RegisterStudentPage`, `EditStudentPage`, `StudentProfilePage`, `SettingsPage`
- `firestore.rules` — Hardened Firestore security rules enforcing ownership, schema validation, and atomic roll-number locks
- `firebase-blueprint.json` — Entity schema definitions and Firestore collection paths

## Local Development

```bash
npm install
npm run dev
```

## Build & Verification

```bash
npm run lint
npm run build
npx eslint firestore.rules
```
