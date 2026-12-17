---
id: SEC-SQLI
title: SQL injection from string-built queries
category: SECURITY
languages: all
refs: CWE-89, OWASP A03:2021
---

Building a SQL statement by concatenating or interpolating user-controlled values lets an attacker change the meaning of the query. Use parameterized queries or prepared statements and pass values separately from the SQL text.
