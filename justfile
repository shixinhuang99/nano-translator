set windows-shell := ["cmd.exe", "/c"]

default:
    just --list --unsorted

toolchain:
    node -v
    npm -v
    pnpm -v

fmt:
    pnpm biome check --linter-enabled=false --write

check:
    pnpm biome check
    just typecheck

typecheck:
    pnpm tsc -p ./tsconfig.json --noEmit
    pnpm tsc -p ./tsconfig.node.json --noEmit

build:
	just fmt
	just check
	node --run build
