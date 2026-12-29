FROM node:18.17.0

WORKDIR /app

# Accept build-time variables
ARG PORT
ARG NEXT_PUBLIC_REST_URL
ARG NEXT_PUBLIC_IMAGE_BASE_URL
ARG NEXT_PUBLIC_MIXPANEL_TOKEN
ARG NEXT_PUBLIC_SITE_URL
# The BimaNetra UI: off | preview | on (netra/README.md). Read at build time;
# an empty value builds as off.
ARG NEXT_PUBLIC_NETRA_UI=off

# Pass them to environment
ENV PORT=$PORT
ENV NEXT_PUBLIC_REST_URL=$NEXT_PUBLIC_REST_URL
ENV NEXT_PUBLIC_IMAGE_BASE_URL=$NEXT_PUBLIC_IMAGE_BASE_URL
ENV NEXT_PUBLIC_MIXPANEL_TOKEN=$NEXT_PUBLIC_MIXPANEL_TOKEN
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
ENV NEXT_PUBLIC_NETRA_UI=$NEXT_PUBLIC_NETRA_UI

RUN echo "REST URL is $NEXT_PUBLIC_REST_URL"

# Copy package files and patches before install
COPY package.json package-lock.json* ./
COPY patches ./patches

# Install deps and apply patch-package
RUN npm install
RUN npx patch-package

# Add rest of the client code
COPY . /app

EXPOSE 3000

RUN npm run build

ENV NODE_OPTIONS="--max-old-space-size=512"
CMD ["npm", "start"]
