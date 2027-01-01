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
              set -a
              . /opt/apps/melodi/.env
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

    stage('5. Trivy Container Scan') {
      steps {
        sshagent(credentials: ['vps-ssh-key']) {
          sh '''
            set -e
            ssh -o StrictHostKeyChecking=accept-new ${VPS_USER}@${VPS_HOST} "
              set -e
              docker run --rm \
                -v /var/run/docker.sock:/var/run/docker.sock \
                -v trivy_cache:/root/.cache/ \
                aquasec/trivy:latest image \
                --severity HIGH,CRITICAL \
                --ignore-unfixed \
                --exit-code 0 \
                ${IMAGE_REPO}:${GIT_SHORT}
            "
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

    stage('7. Deploy to VPS & Health Check') {
      steps {
        sshagent(credentials: ['vps-ssh-key']) {
          sh '''
            set -e
            ssh -o StrictHostKeyChecking=accept-new ${VPS_USER}@${VPS_HOST} '
              set -e
              cd /opt/apps
              docker compose up -d --no-deps melodi-web
              docker image prune -f
            '
          '''
        }
        sh '''
          sleep 4
          curl -fsSI https://melodi.jodyys.web.id | head -n 5
        '''
      }
    }
  }

  post {
    always {
      deleteDir()
    }
    success {
      echo "Melodi ${env.GIT_SHORT} deployed & verified at https://melodi.jodyys.web.id"
    }
    failure {
      echo "Melodi pipeline failed at commit ${env.GIT_SHORT}"
    }
  }
}
