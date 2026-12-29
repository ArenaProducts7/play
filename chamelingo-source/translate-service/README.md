# Hiyalingo's translation service

A small service that asks Google to translate, for the languages a phone can't translate itself. It runs in the owner's own Google Cloud account, which must be a paid (upgraded) one.

- `setup.sh` sets everything up from Cloud Shell. `build.py` makes it from `setup.src.sh`, `server.js`, `cap.py`, `spend.py` and `test.py`.
- It only ever uses its own project, whose id starts with `hiyalingo`, and makes it if needed. No other project is read or changed.
- There is no key: the service uses its own Google identity, which can only translate, speak and count.

What holds the cost down:

| Limit | Where | Kind |
|---|---|---|
| 16,000 characters translated a day (31 days stay under Google's free 500,000 a month) | Google | Hard stop. `setup.sh` won't start without it |
| Server paused for the rest of the month at 3 in the account's currency | Google spending stop on Cloud Run | Hard stop, though Google says it isn't instant. `setup.sh` won't start without it |
| 15,000 characters translated a day | The service | Hard stop |
| Voice: 2,000 characters a day in Amharic, 30,000 in Swahili and Twi together | The service, counted in Firestore so a restart can't clear it | Hard stop |
| Emails at 1, 3 and 5 in the account's currency | Google budget | Warning only |

Tests, all against a pretend Google: `tsetup.sh` runs the whole setup, `tsvc.js` the service (`mock.js`), `trestart.js` the voice limit after a restart.
