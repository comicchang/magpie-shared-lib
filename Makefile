BUN ?= bun
PYTHON ?= python3

.PHONY: help check test test-hygiene svg-check zen

help: ## Show available offline targets
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  %-14s %s\n", $$1, $$2}'

test: ## Run all unit and hygiene tests
	$(BUN) test

test-hygiene: ## Run repository hygiene guardrails only
	$(BUN) test hygiene.test.mjs

svg-check: ## Validate XML syntax of architecture SVG assets
	$(PYTHON) -c "import xml.etree.ElementTree as ET; ET.parse('docs/assets/architecture-overview.svg'); print('SVG XML OK')"

check: test svg-check ## Run full offline verification suite

zen:
	@printf '%s\n' \
	  'The Zen of magpie-shared-lib:' \
	  '  1. Zero runtime dependencies beat a clever bundler.' \
	  '  2. Byte-for-byte parity beats "mostly in sync".' \
	  '  3. Explicit options.env beats ambient config guessing.' \
	  '  4. Fail-closed loopback beats accidental LAN exposure.' \
	  '  5. Single source of truth beats copy-paste drift.' \
	  '  6. If a helper needs a vendor name, it does not belong here.'
