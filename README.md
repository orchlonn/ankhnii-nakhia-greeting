# New Year 2027 greeting

A New Year card for partners. A sealed envelope floats over snowy mountains, and
tapping the wax seal opens it to an engraved gold and sapphire card, with
fireworks in the sky behind it.

- `/` is the card. Its link can carry its own words: `to`, `from`, `sign` and
  `wish`. Without them it greets all partners.
- `/make` writes a card and copies its link. Nothing is stored: the words live
  in the link, so anyone who has the link can read them.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Where things are

- `lib/greeting.ts`: the words, the ready-made messages and the link format
- `components/greeting/`: the card, the envelope, the sky and the fireworks
- `components/maker/`: the form on `/make`
- `app/globals.css`: colours and type
