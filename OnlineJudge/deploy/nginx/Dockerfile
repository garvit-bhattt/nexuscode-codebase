FROM nginx:stable-alpine

# Copy the pre-built frontend dist into the container
COPY OnlineJudgeFE/dist /app/dist

# Remove default nginx config
RUN rm /etc/nginx/conf.d/default.conf

# Copy custom nginx config
COPY OnlineJudge/deploy/nginx/nginx.conf /etc/nginx/nginx.conf

# Create log directory
RUN mkdir -p /data/log

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
