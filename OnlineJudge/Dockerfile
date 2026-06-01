FROM python:3.12-alpine
ARG TARGETARCH
ARG TARGETVARIANT

ENV OJ_ENV production
WORKDIR /app

COPY ./deploy/requirements.txt /app/deploy/
# psycopg2: libpg-dev
# pillow: libjpeg-turbo-dev zlib-dev freetype-dev
# matplotlib: g++ for C++ compilation, libstdc++ for runtime
RUN set -ex && \
    apk add gcc g++ libc-dev python3-dev libpq libpq-dev libjpeg-turbo libjpeg-turbo-dev zlib zlib-dev freetype freetype-dev openssl curl libstdc++ && \
    pip install -r /app/deploy/requirements.txt && \
    apk del gcc g++ libc-dev python3-dev libpq-dev libjpeg-turbo-dev zlib-dev freetype-dev



COPY ./ /app/
RUN chmod -R u=rwX,go=rX ./ && chmod +x ./deploy/entrypoint.sh

HEALTHCHECK --interval=5s CMD [ "/usr/local/bin/python3", "/app/deploy/health_check.py" ]
EXPOSE 8000
ENTRYPOINT [ "/app/deploy/entrypoint.sh" ]
