# Agent instructions

## Deployment

GitHub Pages publishes only the files copied into `_site/` by the `cp` line in `.github/workflows/deploy.yml`:

```
mkdir _site && cp -r index.html style.css src _site/
```

If you add a top-level file or folder the game needs at runtime (images, fonts, audio, another CSS file), add it to that `cp` line in the same change. Otherwise it works locally but returns 404 on the live site. Files under `src/` are already covered.
