BUN ?= bun
PYTHON ?= python3

.PHONY: help check test test-hygiene svg-check

help: ## Show available offline targets
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  %-14s %s\n", $$1, $$2}'

test: ## Run all unit and hygiene tests
	$(BUN) test

test-hygiene: ## Run repository hygiene guardrails only
	$(BUN) test hygiene.test.mjs

svg-check: ## Validate XML syntax of architecture SVG assets
	$(PYTHON) -c "import xml.etree.ElementTree as ET; ET.parse('docs/assets/architecture-overview.svg'); print('SVG XML OK')"

check: test svg-check ## Run full offline verification suite
