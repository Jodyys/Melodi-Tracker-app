pipeline {
  agent any

  options {
    disableConcurrentBuilds()
    timestamps()
    timeout(time: 10, unit: 'MINUTES')
  }

  environment {
    VPS_HOST = '43.134.32.77'
    VPS_USER = 'ubuntu'
    APP_DIR  = '/opt/apps/melodi'
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('Deploy to VPS') {
      steps {
        // Requires Jenkins "SSH Agent" plugin + SSH Username with private key credential ID: vps-ssh-key
        sshagent(credentials: ['vps-ssh-key']) {
          sh '''
            set -e
            ssh -o StrictHostKeyChecking=accept-new ${VPS_USER}@${VPS_HOST} '
              set -e
              cd /opt/apps/melodi
              git fetch origin main
              git reset --hard origin/main
              cd /opt/apps
              docker compose up -d --no-deps --build melodi-web
              docker image prune -f
            '
          '''
        }
      }
    }

    stage('Health Check') {
      steps {
        sh '''
          sleep 4
          curl -fsSI https://melodi.jodyys.web.id | head -n 5
        '''
      }
    }
  }
}
