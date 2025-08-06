FROM node:20.11.0-slim
ARG microservice

# Create work directory
WORKDIR /usr/local/app

# Copy app source to work directory
COPY tsconfig.json package.json package-lock.json /usr/local/app/
# Install app dependencies

RUN npm install --force
RUN npm i -g @nestjs/cli
COPY ./apps /usr/local/app/apps
COPY ./common /usr/local/app/common
COPY nest-cli.json /usr/local/app/
RUN npm run build $microservice

EXPOSE 5005

# Build and run the app
CMD npm run start $app
