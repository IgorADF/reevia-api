# Use the official lightweight Node image
FROM node:22-alpine

# Set working directory
WORKDIR /usr/src/app

# Copy package files first (for caching layer)
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application code
COPY . .

# Build the NestJS application
RUN npm run build

# Copy and give permission to entrypoint script
COPY entrypoint.sh .
RUN chmod +x entrypoint.sh

# Expose app port
EXPOSE 10000

# Run entrypoint script on container start
CMD ["./entrypoint.sh"]
