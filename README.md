# LIF Inscription

Viewer of Bitcoin ordinals inscriptions:
[inscription.pub.site](https://inscription.pub.site)

- `/<inscription id>` shows the inscription: HTML as the page itself, an
  image as an image, anything else as its text.
- `/` is a search page: type or paste an inscription id (or a link that
  ends with one) and see it below, or pick one of the examples.

An inscription id is 64 hex characters, the letter `i` and a number:
`6fb976ab49dcec017f1e201e84395983204ae1a7c2abf7ced0a85d692e442799i0`

A search is kept in the URL: `https://inscription.pub.site/?q=<id>`

The content of an inscription is served at `/content/<id>`, so an
inscription that loads other inscriptions works. The `/r/...` addresses
of ordinals are not served.

## Run locally

    npm run serve

Then open http://localhost:3000
