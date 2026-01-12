FROM docker.arvancloud.ir/node:20-alpine

WORKDIR /app

COPY package.json yarn.lock ./

RUN yarn config set registry https://nexus.aiengines.ir/
RUN yarn install --frozen-lockfile

COPY . .

RUN yarn build

EXPOSE 3000

CMD ["yarn", "start"]
