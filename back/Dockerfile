FROM node:22

RUN npm install -g pnpm@10

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
# RUN pnpm install --frozen-lockfile --prod

COPY . .

EXPOSE 5000

CMD ["pnpm", "run", "dev"]
