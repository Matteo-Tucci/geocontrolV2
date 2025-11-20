FROM node:lts

WORKDIR /usr/src/app

COPY ../../package*.json ./
COPY ../../tsconfig.json ./
COPY ../../scripts/ ./scripts/
COPY ../../src/ ./src/
COPY ../../doc/ ./doc/

RUN npm install

# Root user will be created when container starts
# RUN npm run create-root

EXPOSE 5000

CMD [ "npm", "start" ]