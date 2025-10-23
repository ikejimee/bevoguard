.DEFAULT_GOAL := all
SHELL := bash

status:
	@git branch
	@git remote -v
	@git status

pull:
	@git pull
	@git status

push:
	@git add .gitignore
	@git add .gitlab-ci.yml
	@git add frontend
	@git add backend
	@git add README.md
	@git commit -m "update project"
	@git push
	@git status


install:
	cd bevo_watch/frontend && npm install
	cd bevo_watch/backend && npm install || true

build:
	cd bevo_watch/frontend && npm run build

test:
	cd bevo_watch/frontend && npm test -- --watchAll=false

front:
	cd bevo_watch/frontend && npm start

back:
	cd bevo_watch/backend && node server.js

clean:
	rm -rf bevo_watch/frontend/node_modules bevo_watch/frontend/build bevo_watch/backend/node_modules

# --- BACKEND COMMANDS ---

run-backend:
	cd bevo_watch/backend/flask_app && flask run --port=5000

test-backend:
	cd bevo_watch/backend/flask_app && pytest -q

install-backend:
	cd bevo_watch/backend/flask_app && pip install -r requirements.txt

docker-backend:
	cd bevo_watch/backend/flask_app && docker build -t bevo-backend .

docker-run-backend:
	docker run -p 5000:5000 bevo-backend
