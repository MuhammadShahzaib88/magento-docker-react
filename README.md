Magento + Docker + React E-Commerce Project

A local e-commerce development environment using Magento 2 as the backend, React as the frontend, and Docker Compose to run the application services.
Project note: This README documents the setup discussed for this project. Confirm service names, credentials, Magento version, and admin URL against your actual docker-compose.yml and .env files before sharing or deploying it.

1. Project Overview

The project combines a Magento store with a React-based storefront.
- Magento 2: Manages the e-commerce backend, products, prices, catalog and store data.
- React: Displays the customer-facing storefront.
- GraphQL: Allows React to request product data from Magento.
- MySQL: Stores Magento application data.
- PHP-FPM: Executes Magento's PHP application code.
- Nginx: Serves Magento and handles web requests.
- OpenSearch: Provides the search engine used by Magento.
- phpMyAdmin: Provides a browser-based interface for managing the MySQL database.
- Docker Compose: Defines and manages the services together.
  
2. Architecture
  
                    Customer's Browser
                           |
              +------------+------------+
              |                         |
        React Store                Magento Store
        Port 3000                   Port 8080
              |                         |
              |                   Nginx Web Server
              |                         |
              |                      PHP-FPM
              |                         |
              +---- GraphQL API --------+
                                        |
                         +--------------+--------------+
                         |                             |
                       MySQL                       OpenSearch
                    Database                    Product Search

                 phpMyAdmin - Port 8081
                         |
                       MySQL
   
4. Services and Ports
   
Service	Purpose	Local URL / Port
React frontend	Customer storefront	http://localhost:3000
Magento / Nginx	Magento website and GraphQL endpoint	http://localhost:8080
Magento GraphQL	Product data API	http://localhost:8080/graphql
phpMyAdmin	Database management interface	http://localhost:8081
MySQL	Database service	Internal Docker network
PHP-FPM	Runs Magento PHP code	Internal Docker network
OpenSearch	Search service	Internal Docker network


The Magento Admin URL uses the custom admin path configured during installation. Use the actual path from your Magento configuration; do not assume that /admin is the correct path.

4. Requirements
   
Install the following on the Linux host:
- Docker Engine or Docker Desktop
- Docker Compose plugin (docker compose)
- Git (if cloning the project)
- A modern web browser
Check installations:
docker --version
docker compose version
git --version

5. Project Structure
   
The exact folder structure depends on the files in your repository. A typical structure is:
magento-docker-react/
├── docker-compose.yml
├── .env
├── .env.example
├── .gitignore
├── README.md
├── nginx/
│   └── default.conf
├── php/
│   └── Dockerfile
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       └── main.jsx
└── magento/
Some files or directories may have different names in your actual repository.

7. Start the Project
   
Open a terminal in the project directory:
cd ~/magento-docker-react
If your project folder has a different name or location, change the path accordingly.

Check which Docker context is active:
docker context show
If your project containers were created under the default context, switch to it:
docker context use default
Start the services:
docker compose up -d
Check container status:
docker compose ps
All required services should show as running or healthy, depending on their health-check configuration.

7. Useful Docker Commands
   
Start services:
docker compose up -d
Stop services without deleting their data:
docker compose stop
Start already-created stopped services:
docker compose start
View running containers:
docker compose ps
View logs for all services:
docker compose logs -f
View logs for one service (replace frontend with the actual Compose service name):
docker compose logs -f frontend
Restart services:
docker compose restart
Stop and remove containers and the Compose network:
docker compose down
Important: Do not use docker compose down -v or volume-pruning commands unless you intentionally want to delete persistent database data. Docker volumes may contain the Magento database.

9. React and Magento GraphQL Integration
    
The React storefront requests product information from Magento through its GraphQL API.

GraphQL endpoint:
http://localhost:8080/graphql
Example product query:
{
  products(search: "", pageSize: 50) {
    total_count
    items {
      name
      sku
      small_image {
        url
      }
      price_range {
        minimum_price {
          final_price {
            value
            currency
          }
        }
      }
    }
  }
}
The query requests:
- Total number of matching products
- Product name
- SKU
- Small product image URL
- Final price and currency
React can display the returned product information in the storefront.
Product image URLs
Magento may return image URLs containing localhost. That address refers to the computer making the request, so it may not work when another computer opens the storefront.

For same-Wi-Fi access, make sure the browser receives an image URL that points to the host computer's LAN address or hostname. The Nginx service must also be reachable from the other computer.

9. Access from Another Computer on the Same Wi-Fi
    
1. Connect both computers to the same Wi-Fi network.
2. Find the host computer's LAN IP address:
hostname -I
3. Use the correct LAN IP in the URLs. For example, if the host IP is 192.168.1.244:
React Store:  http://192.168.1.244:3000
Magento:      http://192.168.1.244:8080
phpMyAdmin:   http://192.168.1.244:8081
The IP address can change when the computer reconnects to the network. Run hostname -I again if the links stop working.

If the pages do not open, check:
- Both computers are on the same network.
- Docker containers are running.
- The required ports are published by Docker.
- The host firewall allows the required ports.
- The Wi-Fi network does not block communication between devices.
Do not expose phpMyAdmin or development services to the public internet.

10. Magento Admin Login
Open the custom Magento Admin URL configured for this installation.

Sign in using the Admin username and password created during Magento installation.

Security: Never put Admin credentials in this README, source code, screenshots shared publicly, or Git commits. Share credentials separately and only with people who are authorized to access the Admin panel.

The Magento Admin login protects the Admin area. It does not automatically require customers to log in to the public storefront.

11. phpMyAdmin
Open:
http://localhost:8081
Log in using the MySQL username and password configured for the project. These values are stored in the local environment configuration, not in this README.

Use phpMyAdmin carefully. Changing or deleting Magento database records directly can damage the store.

12. Troubleshooting
Containers are not visible
Check the active Docker context:
docker context show
docker context ls
If the project was created under default:
docker context use default
docker compose ps
A port is already in use
Check which process is using the port (example: port 8080):
sudo ss -ltnp | grep ':8080'
Do not stop or remove containers until you identify which service is using the port.
Check service logs
docker compose logs --tail=100
For a specific service:
docker compose logs --tail=100 nginx
Use the actual service name from docker compose ps or docker-compose.yml.
React page does not load
docker compose ps
docker compose logs --tail=100 frontend
Check that the frontend service publishes port 3000 and that the React app is listening on the expected interface and port.
Product images do not load on another PC
- Check that the image URL uses the host computer's LAN IP or hostname, not the second computer's localhost.
- Test the image URL directly in the second computer's browser.
- Check that Nginx publishes port 8080.
- Check firewall rules and network connectivity.
GraphQL does not return products
Open the GraphQL endpoint:
http://localhost:8080/graphql
Check Magento and Nginx logs, and confirm that Magento has products in its catalog.

13. Security and Git
    
- Keep .env out of Git.
- Commit only a safe .env.example containing placeholder values.
- Do not publish passwords, API keys, Magento Marketplace keys, private SSH keys, or database credentials.
- Use strong passwords.
- Do not expose MySQL or phpMyAdmin publicly.
- Use HTTPS and production-grade configuration before deploying to the internet.
Check Git status:
git status
Before pushing, confirm that secrets are not staged:
git status --short

14. Demo Checklist
    
Before presenting the project:
- [ ] Docker is running.
- [ ] The expected containers are running: docker compose ps.
- [ ] React storefront opens on port 3000.
- [ ] Magento website opens on port 8080.
- [ ] Products are displayed in React.
- [ ] Product names and prices load from Magento.
- [ ] Product images load.
- [ ] Magento Admin login works.
- [ ] phpMyAdmin opens if it is part of the demonstration.
- [ ] Same-Wi-Fi access has been tested if another computer will be used.
- [ ] No passwords or secret keys are visible in the presentation.
      
15. Short Project Explanation for Presentation
    
"This project is an e-commerce store built with Magento 2, React, and Docker Compose. Magento manages the backend and product data, while React provides the customer-facing storefront. React fetches product names, SKUs, prices, and images from Magento through the GraphQL API. MySQL stores application data, PHP-FPM runs Magento's PHP code, Nginx serves web requests, OpenSearch supports product search, and phpMyAdmin provides a database management interface. Docker Compose runs and manages the services as containers."

End of README






# Magento Docker React (LEMP Stack)

A containerized LEMP-style stack for Magento with a React frontend, plus a CI/CD pipeline that automatically builds the Docker images and pushes them to Docker Hub with an updated tag on every push. The pipeline runs on a **self-hosted GitHub Actions runner** hosted on an AWS EC2 instance.

## Table of Contents

- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Services](#services)
- [Run Locally](#run-locally)
- [CI/CD Pipeline](#cicd-pipeline)
- [Self-Hosted Runner Setup](#self-hosted-runner-setup)
- [GitHub Secrets](#github-secrets)
- [Image Tagging](#image-tagging)
- [Docker Hub Images](#docker-hub-images)
- [Troubleshooting](#troubleshooting)

## Architecture

```
Developer --> git push (main)
                  |
                  v
        GitHub Actions (workflow)
                  |
                  v
   Self-Hosted Runner (AWS EC2, Ubuntu)
        |-- docker compose build php frontend
        |-- docker login
        '-- docker compose push php frontend
                  |
                  v
              Docker Hub
   muhammadshahzaib34/magento-php:<run_number>
   muhammadshahzaib34/magento-frontend:<run_number>
```

## Project Structure

```
.
├── .github/
│   └── workflows/
│       └── main.yml          # CI/CD workflow
├── frontend/                 # React frontend (has its own Dockerfile)
├── nginx/
│   └── default.conf          # Nginx configuration
├── src/                      # Magento source code (mounted into containers)
├── Dockerfile                # PHP-FPM image for Magento
├── docker-compose.yml        # All services
└── README.md
```

## Services

| Service | Image | Port | Description |
|---|---|---|---|
| `php` | built from `Dockerfile` | 9000 (internal) | PHP-FPM for Magento |
| `nginx` | `nginx:1.25` | 8080 | Web server |
| `db` | `mysql:8.0` | 3306 (internal) | MySQL database |
| `opensearch` | `opensearchproject/opensearch:2.12.0` | 9200 (internal) | Search engine |
| `phpmyadmin` | `phpmyadmin:latest` | 8081 | Database UI |
| `frontend` | built from `./frontend` | 3000 | React frontend |

Only `php` and `frontend` are built by this project, so only these two images are pushed to Docker Hub. The rest are official images.

## Run Locally

**Prerequisites:** Docker and Docker Compose v2.

```bash
# Clone the repository
git clone https://github.com/MuhammadShahzaib88/magento-docker-react.git
cd magento-docker-react

# Build and start all services
docker compose up -d --build

# Check running containers
docker compose ps
```

Access the services:

- Magento (via Nginx): http://localhost:8080
- phpMyAdmin: http://localhost:8081
- React frontend: http://localhost:3000

Stop everything:

```bash
docker compose down
```

To also remove database and search volumes:

```bash
docker compose down -v
```

## CI/CD Pipeline

The workflow is defined in `.github/workflows/main.yml`.

**Triggers**

- Every push to the `main` branch
- Manually from the Actions tab (`workflow_dispatch`)

**Steps**

1. **Checkout code**: pulls the repository onto the runner.
2. **Set clean Docker username**: trims spaces/newlines and lowercases the `DOCKER_USER` secret so image names are always valid.
3. **Check Docker & Docker Compose**: verifies both are installed on the runner.
4. **Login to Docker Hub**: authenticates using the repository secrets.
5. **Build Docker images**: `docker compose build php frontend`
6. **Push Docker images**: `docker compose push php frontend`

The job uses `runs-on: self-hosted`, so it executes on the EC2 instance, not on GitHub's hosted runners.

## Self-Hosted Runner Setup

Done once on the EC2 instance (Ubuntu).

**1. Install Docker and Compose**

```bash
sudo apt update
sudo apt install -y docker.io docker-compose-v2 docker-buildx
sudo systemctl enable --now docker
```

**2. Allow the runner user to use Docker**

```bash
sudo usermod -aG docker ubuntu
```

**3. Register the runner**

In GitHub: **Settings -> Actions -> Runners -> New self-hosted runner**, then follow the commands shown (download, `./config.sh ...`).

**4. Run it as a service** (starts on reboot, survives SSH logout)

```bash
cd ~/actions-runner
sudo ./svc.sh install ubuntu
sudo ./svc.sh start
sudo ./svc.sh status
```

If you change group membership later, restart the service so it picks up the new group:

```bash
sudo systemctl restart 'actions.runner.*'
```

The runner should show as **Idle** under Settings -> Actions -> Runners.

## GitHub Secrets

Add these under **Settings -> Secrets and variables -> Actions -> New repository secret**.

| Secret | Value |
|---|---|
| `DOCKER_USER` | Your Docker Hub username (lowercase, no spaces) |
| `DOCKER_PASS` | A Docker Hub **Access Token** (Read & Write) |

Create the token at: Docker Hub -> Account Settings -> Personal access tokens.

Never commit credentials to the repository.

## Image Tagging

Image names and tags are set in `docker-compose.yml`:

```yaml
image: ${DOCKER_USER:-local}/magento-php:${BUILD_NUMBER:-latest}
```

- In CI, `BUILD_NUMBER` is `github.run_number`, which increases with every run (1, 2, 3, ...), so each push produces a new tag.
- Locally, where these variables are not set, the image is tagged `local/magento-php:latest`.

## Docker Hub Images

```bash
docker pull muhammadshahzaib34/magento-php:<tag>
docker pull muhammadshahzaib34/magento-frontend:<tag>
```

Replace `<tag>` with a workflow run number (for example `4`).

## Troubleshooting

| Problem | Cause | Fix |
|---|---|---|
| `docker: command not found` | Docker not installed on the runner | Install Docker (see runner setup) |
| `permission denied ... docker.sock` | Runner user not in `docker` group, or service not restarted | `sudo usermod -aG docker ubuntu`, then restart the runner service |
| Job stuck on "Waiting for a runner" | Runner offline or label mismatch | Check Settings -> Actions -> Runners; start the service |
| `A session for this runner already exists` | Runner started twice (service and `./run.sh`) | Use only the service; stop any manual `./run.sh` |
| `invalid reference format` | `DOCKER_USER` has a newline, space, or capital letters | Re-save the secret as plain lowercase text |
| `denied: requested access to the resource is denied` | Wrong username/token, or image not under your namespace | Check `DOCKER_USER` / `DOCKER_PASS` and the image name |
| Re-run still uses old workflow | Re-run uses the original commit's file | Trigger a new run (push a commit or use Run workflow) |
| Bake / buildx warning | `docker-buildx` missing | `sudo apt install -y docker-buildx` |

## Author

Muhammad Shahzaib: [GitHub](https://github.com/MuhammadShahzaib88)
