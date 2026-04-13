# Contributing to Kitab

Thanks for your interest in contributing to Kitab! Here's how to get started.

## Development Setup

1. Fork and clone the repository
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env`
4. Set up the database:
   ```bash
   npx prisma generate
   npx prisma db push
   npx tsx prisma/seed.ts
   ```
5. Start the dev server: `npm run dev`
6. Open http://localhost:3000

## Code Style

- **TypeScript** — All code is TypeScript, no `any` unless absolutely necessary
- **Tailwind CSS** — Use Tailwind for styling, avoid inline styles in UI components
- **Components** — Use shadcn/ui components where possible
- **State** — Editor state is managed with Zustand + Immer in `src/stores/editor-store.ts`
- **Naming** — Use kebab-case for files, PascalCase for components, camelCase for functions/variables

## Pull Request Process

1. Create a feature branch from `main`
2. Make your changes with clear, focused commits
3. Ensure `npx tsc --noEmit` passes with no errors
4. Test your changes manually in the editor
5. Open a PR with a clear description of what and why

## Areas to Contribute

- New element types
- New pre-built components
- Animation system improvements
- Accessibility improvements
- Performance optimizations
- Documentation
- Bug fixes
- Translations / i18n support

## Reporting Issues

Open an issue on [GitHub](https://github.com/Santofer/kitab/issues) with:
- A clear title describing the problem
- Steps to reproduce
- Expected vs actual behavior
- Screenshots if applicable

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
