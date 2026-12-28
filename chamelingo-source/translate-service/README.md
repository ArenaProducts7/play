# Hiyalingo's translation service

A small service that asks Google to translate, for the languages a phone can't translate itself. It runs in the owner's own Google Cloud account.

- `setup.sh` sets everything up from Cloud Shell. `build.py` makes it from `setup.src.sh`, `server.js`, `cap.py` and `test.py`.
- There is no key: the service uses its own Google identity, which can only translate and speak.
- Limit: 16,000 characters a day, set at Google (31 days stay under Google's free 500,000 a month), and 15,000 in the service. `setup.sh` won't start the service unless Google confirms the limit.
- `tsvc.js` tests the service against `mock.js`, a pretend Google.
