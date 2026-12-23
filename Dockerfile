# The React app in a small nginx container (ghcr.io/ratchet3064/classlink-frontend).
# GitHub Actions first runs "npm run build" (after lint and the type check) and writes dist/version.txt,
# so the image holds exactly the build that was checked. To try it locally:
#   npm run build && docker build -t classlink-frontend .
FROM nginx:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY dist/ /usr/share/nginx/html/
