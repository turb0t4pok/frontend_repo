FROM node:22-bookworm
WORKDIR /e2e
COPY package.json ./
RUN npm install && npx playwright install --with-deps chromium firefox
COPY . .
CMD ["npx", "playwright", "test", "--project=chromium", "--project=firefox", "--grep-invert", "VIS-"]
