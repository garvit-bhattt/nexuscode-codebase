FROM alpine:3.19 AS downloader

WORKDIR /app

RUN <<EOS
set -ex
apk add unzip wget
wget https://github.com/QingdaoU/OnlineJudgeFE/releases/download/oj_2.7.5/dist.zip
unzip dist.zip
rm -f dist.zip
# Remove CDN placeholder to allow local static file serving
find dist -type f -exec sed -i "s|/__STATIC_CDN_HOST__||g" {} \;
EOS

FROM nginx:1.25-alpine

COPY --from=downloader /app/dist /app/dist
COPY nginx.conf /etc/nginx/nginx.conf
