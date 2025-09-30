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
