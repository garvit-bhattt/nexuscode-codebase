FROM nginx:stable-alpine

# Remove default nginx config
RUN rm /etc/nginx/conf.d/default.conf

# Create log directory
RUN mkdir -p /data/log

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
