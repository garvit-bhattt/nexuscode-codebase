#!/bin/bash

while true
do
    if ! docker info > /dev/null 2>&1; then
        echo "Docker down. Restarting..."
        open --background -a Docker
        sleep 15
    fi
    sleep 30
done
