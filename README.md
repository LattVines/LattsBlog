# Latt's Blog

Live at https://lattvines.github.io/LattsBlog/. Every push to `main` rebuilds the site with a GitHub Action (about 1–2 minutes).

## Write a blog post

Create `_posts/YYYY-MM-DD-some-title.md`:

```markdown
---
title: my post title
image: /assets/images/posts/my-image.jpg   # optional header image
summary: Shown on the card when there is no image (about 3 lines).
---

Post text in Markdown.
```

- **With `image`:** the card shows the image with the title under it. Card size follows the image's shape.
- **Without `image`:** the card shows `summary` (or the post's first paragraph if there's no summary), then the title.

Put post images in `assets/images/posts/`.

## Add art

1. Put the image in `assets/images/art/`.
2. Create `_art/some-name.md`:

```markdown
---
title: piece name
image: /assets/images/art/some-name.jpg
date: 2026-12-10
---

Optional grey text shown under the art. Leave empty for none.
```

## Edit pages

`about.md`, `contact.md`, `bookmarks.md`, `other.md` are plain Markdown. `gamedev.html` holds the itch.io embeds; copy a `game-frame-wrapper` block to add a game.
