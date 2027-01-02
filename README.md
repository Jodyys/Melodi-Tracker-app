# Melodi — Couple Financial Companion with Hardened DevSecOps CI/CD

[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=Jodyys_Melodi-Tracker-app&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=Jodyys_Melodi-Tracker-app)
[![Security Rating](https://sonarcloud.io/api/project_badges/measure?project=Jodyys_Melodi-Tracker-app&metric=security_rating)](https://sonarcloud.io/summary/new_code?id=Jodyys_Melodi-Tracker-app)
[![Reliability Rating](https://sonarcloud.io/api/project_badges/measure?project=Jodyys_Melodi-Tracker-app&metric=reliability_rating)](https://sonarcloud.io/summary/new_code?id=Jodyys_Melodi-Tracker-app)
[![Maintainability Rating](https://sonarcloud.io/api/project_badges/measure?project=Jodyys_Melodi-Tracker-app&metric=sqale_rating)](https://sonarcloud.io/summary/new_code?id=Jodyys_Melodi-Tracker-app)
[![Live Demo](https://img.shields.io/badge/Live-melodi.jodyys.web.id-10b981?style=flat)](https://melodi.jodyys.web.id)

## Overview

**Melodi** is a full-stack couple financial companion built with **Next.js 15**, **TypeScript**, and **Supabase**, paired with an auto-updating **Android WebView APK** (including home screen widget & biometric lock).

The application is built and deployed through an automated **7-stage Jenkins DevSecOps pipeline** featuring **Semgrep SAST**, **SonarCloud Quality Gate (`A/A/A/A`)**, a hardened Alpine Docker image with **0 CRITICAL CVEs on Trivy**, **HashiCorp Vault AppRole** dynamic secret injection, and health-check **Auto-Rollback**.

---

## Features

- Shared couple expense tracking, 50/50 settlement calculation, savings goals, and recurring bills
- Real-time Supabase sync with Android WebView APK & home screen widget (built via GitHub Actions)
- Hardened multi-stage Alpine Docker image (package managers stripped from runtime stage — 0 CRITICAL CVEs)
- Automated 7-stage DevSecOps CI/CD in Jenkins with Semgrep SAST & SonarCloud Quality Gate
- Dynamic build & runtime secrets pulled from HashiCorp Vault (AppRole → RAM-only `tmpfs`)
- Automated HTTPS health-check rollback & Telegram deployment alerts

---

## Tech Stack

- **Application:** Next.js 15, React, TypeScript, Tailwind CSS, Supabase
- **Mobile:** Android WebView APK (Kotlin, Gradle, GitHub Actions)
- **CI/CD & DevSecOps:** Jenkins, Semgrep, SonarCloud, Trivy, Docker, Docker Hub
- **Infrastructure & Security:** HashiCorp Vault (Raft + AppRole + `tmpfs`), Caddy (Auto-HTTPS), Fail2Ban

---

## CI/CD Pipeline

| Stage | Description |
|-------|-------------|
| 1. Checkout | Retrieve source code from GitHub via webhook trigger |
| 2. Sync Repo & Run Tests | Sync VPS repo and execute core logic unit tests (`npm test`) |
| 3. Security Audit | Check for tracked secrets, run `npm audit`, **Semgrep SAST** (strict ERROR gate), and **SonarCloud Quality Gate** |
| 4. Build Docker Image | Pull Supabase build args from **HashiCorp Vault**, snapshot `:rollback` tag, and build hardened `jodyys/melodi-web` |
| 5. Trivy Container Scan | Enforce strict **0 CRITICAL CVE** gate (`--exit-code 1`) |
| 6. Push to Docker Hub | Push tagged commit & `latest` image to Docker Hub |
| 7. Vault Pull, Deploy & Auto-Rollback | Pull secrets via **HashiCorp Vault AppRole** to RAM `tmpfs`, deploy via Docker Compose (`mem_limit: 512m`), verify HTTPS health (auto-rollback on failure), and notify Telegram |

---

## Project Workflow

```text
GitHub (Push to main)
      │
      ▼
Jenkins DevSecOps Pipeline
      │
      ├── Unit Tests
      ├── Semgrep SAST (OWASP Top 10 + Secrets)
      ├── SonarCloud Quality Gate (A / A / A / A)
      ├── Pull Vault Secrets & Build Hardened Docker Image
      ├── Trivy Strict 0-CRITICAL Scan
      ├── Push to Docker Hub
      └── Deploy + Health Check Auto-Rollback
               │
               ▼
      Caddy Reverse Proxy (Auto-HTTPS)
               │
               ▼
      https://melodi.jodyys.web.id + Telegram Monitoring
```

---

## Author

**Devin Jodiyudanto** — [jodyys.web.id](https://jodyys.web.id)
