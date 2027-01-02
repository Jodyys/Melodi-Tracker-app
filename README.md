# Melodi - Couple Financial Companion with DevSecOps CI/CD

[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=Jodyys_Melodi-Tracker-app&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=Jodyys_Melodi-Tracker-app)
[![Security Rating](https://sonarcloud.io/api/project_badges/measure?project=Jodyys_Melodi-Tracker-app&metric=security_rating)](https://sonarcloud.io/summary/new_code?id=Jodyys_Melodi-Tracker-app)
[![Reliability Rating](https://sonarcloud.io/api/project_badges/measure?project=Jodyys_Melodi-Tracker-app&metric=reliability_rating)](https://sonarcloud.io/summary/new_code?id=Jodyys_Melodi-Tracker-app)
[![Maintainability Rating](https://sonarcloud.io/api/project_badges/measure?project=Jodyys_Melodi-Tracker-app&metric=sqale_rating)](https://sonarcloud.io/summary/new_code?id=Jodyys_Melodi-Tracker-app)
[![Live Demo](https://img.shields.io/badge/Live-melodi.jodyys.web.id-10b981?style=flat)](https://melodi.jodyys.web.id)

## Overview

Melodi is a couple financial tracker built with Next.js 15, TypeScript, and Supabase, paired with an auto-updating Android WebView APK featuring a home screen widget and biometric lock.

Builds and deployments run through a 7-stage Jenkins pipeline with Semgrep SAST, SonarCloud Quality Gate (A/A/A/A), a minimal Alpine Docker image passing Trivy with 0 CRITICAL CVEs, HashiCorp Vault for build and runtime secrets, and health-check auto-rollback.

---

## Features

- Shared couple expense tracking, 50/50 settlement calculation, savings goals, and recurring bills
- Real-time Supabase sync with Android WebView APK and home screen widget (built via GitHub Actions)
- Minimal multi-stage Alpine Docker image (package managers stripped from runtime stage, 0 CRITICAL CVEs)
- 7-stage Jenkins CI/CD pipeline with Semgrep SAST and SonarCloud Quality Gate
- Build and runtime secrets managed centrally in HashiCorp Vault
- Automated HTTPS health-check rollback and Telegram deploy alerts

---

## Tech Stack

- **Application:** Next.js 15, React, TypeScript, Tailwind CSS, Supabase
- **Mobile:** Android WebView APK (Kotlin, Gradle, GitHub Actions)
- **CI/CD & Security:** Jenkins, Semgrep, SonarCloud, Trivy, Docker, Docker Hub
- **Infrastructure:** HashiCorp Vault, Caddy (Auto-HTTPS), Fail2Ban

---

## CI/CD Pipeline

| Stage | Description |
|-------|-------------|
| 1. Checkout | Pull source code from GitHub via webhook |
| 2. Sync Repo & Run Tests | Sync VPS repo and run core logic unit tests (`npm test`) |
| 3. Security Audit | Check for tracked secrets, run `npm audit`, Semgrep SAST (strict ERROR gate), and SonarCloud Quality Gate |
| 4. Build Docker Image | Pull Supabase build args from HashiCorp Vault, tag `:rollback` snapshot, and build `jodyys/melodi-web` |
| 5. Trivy Container Scan | Enforce strict 0 CRITICAL CVE gate (`--exit-code 1`) |
| 6. Push to Docker Hub | Push commit-tagged and `latest` images to Docker Hub |
| 7. Deploy & Auto-Rollback | Fetch runtime secrets from HashiCorp Vault, deploy via Docker Compose (`mem_limit: 512m`), verify HTTPS health (auto-rollback on failure), and notify Telegram |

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
      ├── Pull Vault Secrets & Build Minimal Alpine Image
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

**Devin Jodiyudanto** - [jodyys.web.id](https://jodyys.web.id)
