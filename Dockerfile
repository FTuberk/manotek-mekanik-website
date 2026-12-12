# syntax=docker/dockerfile:1
# Manotek Mekanik — statik site imajı (Coolify / herhangi bir Docker sunucusu)
# 1) Node ile HTML + Vite derlemesi  2) nginx ile yalnızca dist/ sunulur.

FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# Coolify'da "Build Variable" olarak verilebilir; boşsa varsayılanlar kullanılır.
ARG SITE_URL=""
ARG VITE_CONTACT_FORM_ENDPOINT=""
ENV SITE_URL=$SITE_URL \
    VITE_CONTACT_FORM_ENDPOINT=$VITE_CONTACT_FORM_ENDPOINT
RUN npm run build

FROM nginx:1.28-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
