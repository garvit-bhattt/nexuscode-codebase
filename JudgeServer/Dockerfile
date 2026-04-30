FROM debian:bookworm-slim AS builder
ARG TARGETARCH
ARG TARGETVARIANT

ENV DEBIAN_FRONTEND=noninteractive
WORKDIR /app

RUN set -ex && \
    rm -f /etc/apt/apt.conf.d/docker-clean && \
    echo 'Binary::apt::APT::Keep-Downloaded-Packages "1";' > /etc/apt/apt.conf.d/keep-cache && \
    echo 'APT::Install-Recommends "0";' > /etc/apt/apt.conf.d/no-recommends && \
    echo 'APT::AutoRemove::RecommendsImportant "0";' >> /etc/apt/apt.conf.d/no-recommends && \
    apt-get update && \
    apt-get install -y libtool make cmake libseccomp-dev gcc python3 python3-venv

COPY Judger/ /app/
RUN set -ex && \
    rm -rf /app/build /app/output && \
    mkdir -p /app/build /app/output && \
    cmake -S . -B build && \
    cmake --build build --parallel $(nproc)

RUN set -ex && \
    cd bindings/Python && \
    python3 -m venv .venv && \
    .venv/bin/pip3 install build && \
    .venv/bin/python3 -m build -w

FROM debian:bookworm-slim
ARG TARGETARCH
ARG TARGETVARIANT

ENV DEBIAN_FRONTEND=noninteractive
ENV PATH="/app/.venv/bin:$PATH"
WORKDIR /app

RUN set -ex && \
    rm -f /etc/apt/apt.conf.d/docker-clean && \
    echo 'Binary::apt::APT::Keep-Downloaded-Packages "1";' > /etc/apt/apt.conf.d/keep-cache && \
    echo 'APT::Install-Recommends "0";' > /etc/apt/apt.conf.d/no-recommends && \
    echo 'APT::AutoRemove::RecommendsImportant "0";' >> /etc/apt/apt.conf.d/no-recommends && \
    needed="python3-minimal \
        python3-venv \
        libpython3-stdlib \
        libpython3-dev \
        temurin-21-jdk \
        gcc \
        g++ \
        golang \
        nodejs \
        sqlite3 \
        strace" && \
    savedAptMark="$(apt-mark showmanual) $needed" && \
    apt-get update && \
    apt-get install -y ca-certificates curl gnupg && \
    curl -fsSL https://packages.adoptium.net/artifactory/api/gpg/key/public | gpg --dearmor -o /etc/apt/keyrings/adoptium.gpg && \
    echo "Types: deb" > /etc/apt/sources.list.d/adoptium.sources && \
    echo "URIs: https://packages.adoptium.net/artifactory/deb" >> /etc/apt/sources.list.d/adoptium.sources && \
    echo "Suites: bookworm" >> /etc/apt/sources.list.d/adoptium.sources && \
    echo "Components: main" >> /etc/apt/sources.list.d/adoptium.sources && \
    echo "Signed-By: /etc/apt/keyrings/adoptium.gpg" >> /etc/apt/sources.list.d/adoptium.sources && \
    curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key | gpg --dearmor -o /etc/apt/keyrings/nodesource.gpg && \
    echo "Types: deb" > /etc/apt/sources.list.d/nodesource.sources && \
    echo "URIs: https://deb.nodesource.com/node_20.x" >> /etc/apt/sources.list.d/nodesource.sources && \
    echo "Suites: nodistro" >> /etc/apt/sources.list.d/nodesource.sources && \
    echo "Components: main" >> /etc/apt/sources.list.d/nodesource.sources && \
    echo "Signed-By: /etc/apt/keyrings/nodesource.gpg" >> /etc/apt/sources.list.d/nodesource.sources && \
    apt-get update && \
    apt-get install -y $needed && \
    rm -rf /usr/lib/jvm/temurin-21-jdk-*/jmods && \
    rm -rf /usr/lib/jvm/temurin-21-jdk-*/lib/src.zip && \
    apt-mark auto '.*' > /dev/null && \
    apt-mark manual $savedAptMark && \
    apt-get purge -y --auto-remove

RUN set -ex && \
    npm install -g mocha chai supertest express mongoose body-parser cors axios jest

COPY --from=builder /app/output/libjudger.so /usr/lib/judger/libjudger.so
RUN chmod 755 /usr/lib/judger/libjudger.so
COPY --from=builder /app/bindings/Python/dist/ /app/
RUN set -ex && \
    python3 -m venv .venv && \
    CC=gcc .venv/bin/pip3 install --compile --no-cache-dir flask flask-cors gunicorn idna psutil requests redis && \
    .venv/bin/pip3 install *.whl

# When building with repository root as context, the server sources live under JudgeServer/server
COPY JudgeServer/server/ /app/
RUN set -ex && \
    chmod -R u=rwX,go=rX /app/ && \
    chmod +x /app/entrypoint.sh && \
    gcc -shared -fPIC -o unbuffer.so unbuffer.c && \
    useradd -u 901 -r -s /sbin/nologin -M compiler && \
    useradd -u 902 -r -s /sbin/nologin -M code && \
    useradd -u 903 -r -s /sbin/nologin -M -G code spj && \
    mkdir -p /usr/lib/judger

RUN set -ex && \
    gcc --version && \
    g++ --version && \
    python3 --version && \
    java -version && \
    node --version && \
    go version

HEALTHCHECK --interval=10s --timeout=35s CMD [ "/app/.venv/bin/python3", "/app/service.py" ]
EXPOSE 8080
ENTRYPOINT [ "/app/entrypoint.sh" ]
