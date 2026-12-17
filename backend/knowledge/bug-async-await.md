---
id: BUG-ASYNC-AWAIT
title: Missing await and unhandled promise rejections
category: BUG
languages: JAVASCRIPT,TYPESCRIPT
refs: CWE-755
---

Calling an async function without await yields a Promise, so later property access reads undefined and errors surface as unhandled rejections. Await every async call. Array.forEach does not wait for async callbacks, so use for...of or Promise.all with map.
