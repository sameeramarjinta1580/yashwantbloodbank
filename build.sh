#!/bin/sh
set -eu
cd "$(dirname "$0")"
(cd donor && npm ci && npm run build)
(cd backend && mvn clean package)
