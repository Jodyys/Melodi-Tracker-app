pipeline {
  agent any

  options {
    buildDiscarder(logRotator(numToKeepStr: '5', artifactNumToKeepStr: '3'))
    disableConcurrentBuilds()
    timestamps()
    timeout(time: 15, unit: 'MINUTES')
  }

  environment {
    VPS_HOST       = '43.134.32.77'
    VPS_USER       = 'ubuntu'
    APP_DIR        = '/opt/apps/melodi'
    IMAGE_REPO     = 'jodyys/melodi-web'
    DOCKERHUB_CRED = credentials('dockerhub-creds')
  }

  stages {
    stage('1. Checkout') {
      steps {
        checkout scm
        script {
          env.GIT_SHORT = sh(script: 'git rev-parse --short HEAD', returnStdout: true).trim()
        }
        echo "Deploying commit ${env.GIT_SHORT} -> ${IMAGE_REPO}:${env.GIT_SHORT}"
      }
    }

    stage('2. Sync Repo & Run Tests') {
      steps {
        sshagent(credentials: ['vps-ssh-key']) {
          sh '''
            set -e
            ssh -o StrictHostKeyChecking=accept-new ${VPS_USER}@${VPS_HOST} '
              set -e
              cd /opt/apps/melodi
              git fetch origin main
              git reset --hard origin/main
              docker run --rm -v /opt/apps/melodi:/app -w /app node:20-alpine npm test
            '
          '''
        }
      }
    }

    stage('3. Security Audit (Deps & Secrets)') {
      steps {
        sshagent(credentials: ['vps-ssh-key']) {
          sh '''
            set -e
            ssh -o StrictHostKeyChecking=accept-new ${VPS_USER}@${VPS_HOST} '
              set -e
              cd /opt/apps/melodi
              # Ensure no tracked .env (other than .env.example) or private keys exist in git tree
              if git ls-files | grep -vE "(^|/)\\.env\\.example$" | grep -E "(^|/)\\.env($|\\.)|\\.pem$|\\.key$"; then
                echo "ERROR: Secret file tracked in git!"
                exit 1
              fi
              docker run --rm -v /opt/apps/melodi:/app -w /app node:20-alpine npm audit --omit=dev --audit-level=high || true
              # Semgrep SAST (OWASP Top 10 + Secrets, strict ERROR gate)
              docker run --rm -v /opt/apps/melodi:/src -w /src semgrep/semgrep:latest \
                semgrep scan --config p/owasp-top-ten --config p/secrets --severity ERROR --error \
                --exclude node_modules --exclude .next --exclude android-app --quiet
              # SonarCloud Quality Gate (pulls SONAR_TOKEN from HashiCorp Vault AppRole)
              SONAR_TOKEN="$(/opt/scripts/vault-get-sonar-token.sh 2>/dev/null || (test -f /opt/scripts/.sonar-token && tr -d "[:space:]" < /opt/scripts/.sonar-token) || true)"
              if [ -n "${SONAR_TOKEN}" ]; then
                docker run --rm -v /opt/apps/melodi:/usr/src \
                  -e SONAR_TOKEN="${SONAR_TOKEN}" \
                  sonarsource/sonar-scanner-cli:latest \
                  -Dsonar.host.url=https://sonarcloud.io \
                  -Dsonar.qualitygate.wait=true
              else
                echo "INFO: SONAR_TOKEN belum tersedia di Vault — skip SonarCloud (Semgrep SAST PASS)."
              fi
            '
          '''
        }
      }
    }

    stage('4. Build Docker Image') {
      steps {
        sshagent(credentials: ['vps-ssh-key']) {
          sh '''
            set -e
            ssh -o StrictHostKeyChecking=accept-new ${VPS_USER}@${VPS_HOST} bash -s -- "${IMAGE_REPO}" "${GIT_SHORT}" <<'REMOTE'
              set -euo pipefail
              # Snapshot currently running image for instant rollback if deploy health check fails
              CUR_IMG="$(docker inspect --format='{{.Image}}' melodi-web 2>/dev/null || true)"
              if [ -n "$CUR_IMG" ]; then
                docker tag "$CUR_IMG" "$1:rollback"
                echo "Tagged rollback snapshot: $1:rollback ($CUR_IMG)"
              fi
              if [ -x /opt/scripts/vault-pull-env.sh ] && [ -f /opt/scripts/.vault-approle-melodi ]; then
                /opt/scripts/vault-pull-env.sh melodi
                ENV_SRC="/dev/shm/vault-env/melodi.env"
              else
                ENV_SRC="/opt/apps/melodi/.env"
              fi
              set -a
              . "$ENV_SRC"
              set +a
              if [ -z "${NEXT_PUBLIC_SUPABASE_URL:-}" ] || [ -z "${NEXT_PUBLIC_SUPABASE_ANON_KEY:-}" ]; then
                echo "WARNING: NEXT_PUBLIC_SUPABASE_* kosong di /opt/apps/melodi/.env (akan build Mode Lokal)"
              fi
              docker build \
                --build-arg "NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL:-}" \
                --build-arg "NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY:-}" \
                --build-arg "NEXT_PUBLIC_APP_URL=${NEXT_PUBLIC_APP_URL:-https://melodi.jodyys.web.id}" \
                -t "$1:$2" \
                -t "$1:latest" \
                /opt/apps/melodi
REMOTE
          '''
        }
      }
    }

    stage('5. Trivy Container Scan (Strict CRITICAL Gate)') {
      steps {
        sshagent(credentials: ['vps-ssh-key']) {
          sh '''
            set -e
            ssh -o StrictHostKeyChecking=accept-new ${VPS_USER}@${VPS_HOST} bash -s -- "${IMAGE_REPO}" "${GIT_SHORT}" <<'REMOTE'
              set -euo pipefail
              # Report HIGH & CRITICAL findings, then fail build if any fixable CRITICAL CVE exists
              docker run --rm \
                -v /var/run/docker.sock:/var/run/docker.sock \
                -v trivy_cache:/root/.cache/ \
                aquasec/trivy:latest image \
                --severity HIGH,CRITICAL \
                --ignore-unfixed \
                --exit-code 0 \
                "$1:$2"

              docker run --rm \
                -v /var/run/docker.sock:/var/run/docker.sock \
                -v trivy_cache:/root/.cache/ \
                aquasec/trivy:latest image \
                --severity CRITICAL \
                --ignore-unfixed \
                --exit-code 1 \
                "$1:$2"
REMOTE
          '''
        }
      }
    }

    stage('6. Push to Docker Hub') {
      steps {
        sshagent(credentials: ['vps-ssh-key']) {
          sh '''
            set -e
            printf "%s" "$DOCKERHUB_CRED_PSW" | ssh -o StrictHostKeyChecking=accept-new ${VPS_USER}@${VPS_HOST} "
              set -e
              docker login -u '$DOCKERHUB_CRED_USR' --password-stdin
              docker push ${IMAGE_REPO}:${GIT_SHORT}
              docker push ${IMAGE_REPO}:latest
              docker logout
            "
          '''
        }
      }
    }

    stage('7. Deploy to VPS & Auto-Rollback Check') {
      steps {
        sshagent(credentials: ['vps-ssh-key']) {
          sh '''
            set -e
            ssh -o StrictHostKeyChecking=accept-new ${VPS_USER}@${VPS_HOST} bash -s -- "${IMAGE_REPO}" <<'REMOTE'
              set -euo pipefail
              if [ -x /opt/scripts/vault-pull-env.sh ] && [ -f /opt/scripts/.vault-approle-melodi ]; then
                /opt/scripts/vault-pull-env.sh melodi
              fi
              cd /opt/apps
              docker compose up -d --no-deps melodi-web

              OK=0
              for i in 1 2 3 4 5; do
                sleep 3
                if curl -fsSI https://melodi.jodyys.web.id >/dev/null 2>&1; then
                  OK=1
                  break
                fi
              done

              if [ "$OK" -ne 1 ]; then
                echo "ERROR: Health check gagal! Menjalankan auto-rollback ke $1:rollback..."
                if docker image inspect "$1:rollback" >/dev/null 2>&1; then
                  docker tag "$1:rollback" "$1:latest"
                  docker compose up -d --no-deps melodi-web
                  echo "Auto-rollback selesai."
                fi
                exit 1
              fi

              docker image prune -f
              echo "Health check OK: https://melodi.jodyys.web.id"
REMOTE
          '''
        }
      }
    }
  }

  post {
    always {
      deleteDir()
    }
    success {
      sshagent(credentials: ['vps-ssh-key']) {
        sh '''
          ssh -o StrictHostKeyChecking=accept-new ${VPS_USER}@${VPS_HOST} \
            "/opt/scripts/notify-telegram.sh '✅ Jenkins Deploy SUKSES\nProject: ${JOB_NAME} #${BUILD_NUMBER}\nCommit: ${GIT_SHORT}\nURL: https://melodi.jodyys.web.id'" || true
        '''
      }
    }
    failure {
      sshagent(credentials: ['vps-ssh-key']) {
        sh '''
          ssh -o StrictHostKeyChecking=accept-new ${VPS_USER}@${VPS_HOST} \
            "/opt/scripts/notify-telegram.sh '❌ Jenkins Deploy GAGAL\nProject: ${JOB_NAME} #${BUILD_NUMBER}\nCommit: ${GIT_SHORT}\nCek log: ${BUILD_URL}'" || true
        '''
      }
    }
  }
}
