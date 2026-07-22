FROM node:18-alpine
WORKDIR /usr/src/app
COPY package.json ./
RUN npm install
COPY server.js index.html ./
EXPOSE 3000
CMD ["node", "server.js"]
