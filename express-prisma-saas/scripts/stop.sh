#!/usr/bin/env bash
docker-compose down
pkill -f "ts-node" 2>/dev/null || true
