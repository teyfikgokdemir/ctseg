# Security Policy

## Supported code

Security fixes target the current `main` branch and the production deployment at https://ctseg.com.tr/. Older commits and preview deployments are not maintained as separate supported releases.

## Reporting a vulnerability

Do not publish an exploitable vulnerability in a public issue. Use GitHub private vulnerability reporting when it is available for this repository. Otherwise email `info@teyfikgokdemir.com` with:

- the affected URL, file or commit;
- the impact and required preconditions;
- minimal reproduction steps or a proof of concept;
- any suggested mitigation.

Avoid accessing customer data, degrading availability, automated high-volume scanning, social engineering or destructive testing. Allow a reasonable remediation window before public disclosure.

## Scope

Reports concerning the website, Cloudflare Functions, contact endpoint, dependency chain, build pipeline and published security headers are in scope. General SEO observations, missing best-practice headers without a demonstrated impact and third-party service availability are not vulnerabilities by themselves.
