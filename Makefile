.PHONY: install format lint test smoke build check hooks start
install:
	npm install
format:
	npm run format:check
lint:
	npm run lint
test:
	npm test
smoke:
	npm run smoke
build:
	npm run build
check:
	$(MAKE) format
	$(MAKE) lint
	$(MAKE) test
	$(MAKE) smoke
	$(MAKE) build
hooks:
	git config core.hooksPath .githooks
start:
	npm start
