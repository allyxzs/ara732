.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara732 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara732 demo

grafico:
	./bin/ara732 grafico > assets/grafico.svg

serve:
	./bin/ara732 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara732 grafico > /tmp/ara732-grafico-check.svg
	diff assets/grafico.svg /tmp/ara732-grafico-check.svg
	./bin/ara732 demo > /dev/null

clean:
	rm -rf node_modules dist
