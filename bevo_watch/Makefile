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
	cd frontend && npm install
	cd backend && npm install || true

build:
	cd frontend && npm run build

test:
	cd frontend && npm test -- --watchAll=false

front:
	cd frontend && npm start

back:
	cd backend && node server.js

clean:
	rm -rf frontend/node_modules frontend/build backend/node_modules