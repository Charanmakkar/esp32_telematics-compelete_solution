FROM node:24-alpine AS build
WORKDIR /workspace/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
COPY docs/ ../docs/
COPY ["README.md", "IMPLEMENTATION_REPORT.md", "MASTER DEVELOPMENT PROMPT.md", "../"]
COPY backend/README.md backend/API_CONTRACT.md ../backend/
COPY database/README.md ../database/
COPY firmware/README.md ../firmware/
COPY firmware/test/HARDWARE_TEST_PLAN.md ../firmware/test/
COPY can_dbc/README.md ../can_dbc/
COPY bms_images/README.txt ../bms_images/
COPY output/firmware/README.md ../output/firmware/
COPY output/2026-12-03-System-Architecture/System-Architecture.html ../output/2026-12-03-System-Architecture/
# The version module is stamped alongside the matching ESP32 binary on the host.
RUN npm --ignore-scripts run build

FROM nginx:stable-alpine
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /workspace/frontend/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
