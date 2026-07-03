# Ravelry Roulette

Spin the wheel and discover a random Ravelry pattern. A casino-themed web app built with Next.js and SCSS.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy the environment template and add your Ravelry API credentials from the [Ravelry developer portal](https://www.ravelry.com/pro/developer):

```bash
cp .env.example .env.local
```

3. Start the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Features

- Core Ravelry search filters: text query, craft, category, size/fit, yarn weight, availability, and sort
- Animated roulette wheel on spin
- Random pattern selection from full result set
- Pattern overview card linking to Ravelry
- Spin Again (new random from same search) and Start Over

## Tech stack

- Next.js (App Router) + TypeScript
- SCSS modules
- Ravelry API via server-side route handlers

## Environment variables

| Variable | Description |
|---|---|
| `RAVELRY_USERNAME` | Read-only username (starts with `read-`) |
| `RAVELRY_API_KEY` | API key from the developer portal |
