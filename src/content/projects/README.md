# Adding a project

Make a folder named after the job, e.g. `side-return-walthamstow/`, with the photos and an `index.md` in it.
The Projects page, its menu link and the related link on the service page appear as soon as one project exists.
Finished jobs only, with the client's permission to show their home.

```yaml
---
title: Side return, Walthamstow
area: Walthamstow, E17
property: Victorian mid-terrace
work: Side return extension and knock-through
service: extensions          # extensions, loft-conversions, knock-throughs or refurbishment
finished: 2026-03-14
duration: 15 weeks           # optional
cost: £90,000 to £100,000 including VAT   # optional
brief: What the client asked for.
constraints: What made it awkward.
did: What was done about it.
result: What they have now.
cover: { src: ./cover.jpg, alt: Kitchen with a rooflight over the old side passage }
photos:
  - { src: ./steel.jpg, alt: Steel beam on props, caption: "Week 5. The beam before the props came out." }
beforeAfter: { before: ./before.jpg, after: ./after.jpg, beforeAlt: Narrow kitchen, afterAlt: The same view, finished }   # optional
---
```
