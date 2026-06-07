FROM docker.arvancloud.ir/node:20-alpine

WORKDIR /app

COPY yarn.lock package.json ./

RUN npm config set registry https://npm.devneeds.ir

RUN npm install

COPY . /app

RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "start"]

