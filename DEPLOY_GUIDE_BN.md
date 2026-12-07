# DRAGO AUTH — Vercel + Neon + GitHub Deployment Guide (বাংলা)

এই গাইডটি বর্তমান DRAGO AUTH প্রজেক্টের জন্য। UI/ডিজাইন পরিবর্তন করা হয়নি। Deploy করার আগে অবশ্যই নিজের কম্পিউটারে Build ও Test চালাবেন।

## 0. কী কী লাগবে

- Windows 10/11, PowerShell
- Node.js 22.12 বা নতুন: https://nodejs.org/
- Bun: https://bun.sh/ (PowerShell install command নিচে)
- Git: https://git-scm.com/downloads
- VS Code: https://code.visualstudio.com/
- GitHub account: https://github.com/
- Neon account: https://neon.tech/
- Vercel account: https://vercel.com/
- Password reset email চালাতে নিজের verified domain ও Resend account: https://resend.com/

## 1. ZIP Extract করুন

1. `drago-auth-vercel-neon-ready.zip` Extract করুন।
2. Extract করা `drago-auth` folder VS Code-এ Open করুন।
3. VS Code → Terminal → New Terminal খুলুন।
4. Terminal-এ `package.json` দেখা যায় এমন project root folder-এ আছেন কি না নিশ্চিত করুন।

## 2. Bun Install ও Dependency Install

PowerShell-এ Bun install (আগে থেকে থাকলে বাদ দিন):

```powershell
powershell -c "irm bun.sh/install.ps1 | iex"
```

Terminal বন্ধ করে নতুন Terminal খুলুন, তারপর:

```powershell
node -v
bun --version
git --version
bun install
```

Node version 22.12+ হওয়া উচিত।

## 3. Local Environment File বানান

Project root-এ `.env.example` Copy করে `.env` নামে Save করুন। PowerShell:

```powershell
Copy-Item .env.example .env
```

তারপর `.env` খুলে নিচেরগুলো নিজের তথ্য দিয়ে পূরণ করুন:

- `DATABASE_URL`: Neon pooled connection string
- `DATABASE_URL_UNPOOLED`: Neon direct (unpooled) connection string
- `APP_URL`: Local-এ `http://localhost:3000`
- `CORS_ALLOWED_ORIGINS`: Local-এ `http://localhost:3000`

Secret generate করুন:

```powershell
bun run secrets:generate
```

Terminal-এ যে `JWT_ACCESS_SECRET`, `SESSION_SIGNING_SECRET`, `REFRESH_TOKEN_SECRET`, `HMAC_MASTER_SECRET`, `CRON_SECRET`, `ED25519_PRIVATE_KEY`, `ED25519_PUBLIC_KEY` দেখাবে সেগুলো `.env`-এ বসান। Private key ও secret কখনো GitHub-এ Push করবেন না। প্রতিবার নতুন করে secret generate করলে পুরোনো value replace করবেন না—বিশেষ করে deploy হয়ে গেলে key বদলালে পুরোনো session ও encrypted credential আর কাজ নাও করতে পারে।

Local development-এর জন্য `.env`-এ:

```env
EMAIL_PROVIDER="console"
RESEND_API_KEY=""
EMAIL_FROM="DRAGO AUTH <noreply@yourdomain.com>"
OWNER_USERNAME=""
OWNER_EMAIL=""
OWNER_PASSWORD=""
```

প্রথম Owner ওয়েবসাইটের `/register` থেকে বানাতে চাইলে `OWNER_USERNAME`, `OWNER_EMAIL`, `OWNER_PASSWORD` তিনটি ফাঁকা রাখুন। এগুলো পূরণ করে `bun run db:seed` চালালে Environment থেকে Owner seed হবে; দুই পদ্ধতি একসঙ্গে ব্যবহার করবেন না।

## 4. Neon PostgreSQL Database বানান

1. https://neon.tech/ এ Sign Up / Sign In করুন।
2. Dashboard → Create Project চাপুন।
3. Project name দিন `drago-auth`।
4. Database name `drago_auth` রাখুন (বা আপনার পছন্দের নাম)।
5. Vercel Function-এর সম্ভাব্য region-এর কাছাকাছি Neon region বেছে নিন।
6. Project তৈরি হলে Connect চাপুন।
7. Pooled connection string Copy করে `.env`-এর `DATABASE_URL`-এ বসান।
8. Connection pooling বন্ধ/Direct option থেকে direct connection string Copy করে `DATABASE_URL_UNPOOLED`-এ বসান।
9. দুই URL-ই secret; কাউকে পাঠাবেন না।

## 5. Database Migration চালান

`.env`-এ দুইটি Neon URL ঠিকভাবে বসানোর পর project root Terminal-এ:

```powershell
bun run db:migrate
```

এতে `drizzle/`-এর migration Neon database-এ apply হবে। Neon Dashboard → SQL Editor বা Tables থেকে tables তৈরি হয়েছে কি না দেখুন। এই project-এর fresh-install migration-এ `api_credentials.encrypted_secret` column schema-র সঙ্গে মিলিয়ে রাখা হয়েছে।

## 6. Local Build ও Test

```powershell
bun run build
bun run typecheck
bun run test
```

সবগুলো সফল না হলে Deploy করবেন না। কোনো error এলে error-এর পুরো text কপি করে সাহায্য নিন।

Local app চালাতে:

```powershell
bun run dev
```

Browser:

- `http://localhost:3000/`
- `http://localhost:3000/api/health`

Health response-এ `db: true` এবং `driver: "neon"` আশা করা হয়। Local Neon URL না দিলে Development-এ PGlite fallback চলে; Production-এ `DATABASE_URL` না থাকলে এখন API স্পষ্ট error দেবে, ephemeral `/tmp` database-এ নীরবে data রাখবে না।

## 7. GitHub Private Repository বানান

1. https://github.com/ এ Sign In করুন।
2. New repository তৈরি করুন।
3. Repository name `drago-auth` দিন।
4. Private নির্বাচন করুন।
5. Create repository চাপুন।

VS Code Terminal-এ:

```powershell
git init
git status
```

`git status`-এ `.env` যেন না আসে তা নিশ্চিত করুন। `.gitignore` `.env` ignore করে, `.env.example` ছাড়া। তারপর:

```powershell
git add .
git status
git commit -m "Prepare DRAGO AUTH for Vercel and Neon"
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/drago-auth.git
git push -u origin main
```

`YOUR_GITHUB_USERNAME` নিজের GitHub username দিয়ে বদলাবেন। যদি `remote origin already exists` আসে:

```powershell
git remote set-url origin https://github.com/YOUR_GITHUB_USERNAME/drago-auth.git
git push -u origin main
```

## 8. Vercel-এ GitHub Project Import করুন

1. https://vercel.com/ এ Sign In করুন।
2. Continue with GitHub নির্বাচন করুন এবং প্রয়োজনীয় GitHub authorization দিন।
3. Dashboard → Add New → Project চাপুন।
4. `drago-auth` repository Import করুন।
5. Root Directory `./` রাখুন।
6. Framework Vite detect না হলে Vite নির্বাচন করুন।
7. Build Command: `bun run build`
8. Output Directory: `dist`
9. Install Command: `bun install`

Project-এ `api/[...path].ts` আছে যাতে `/api/auth/...`, `/api/admin/...` এবং `/api/v1/...` Hono API route-এ যায়। `vercel.json` SPA deep-link rewrite দেয়। `api/index.ts` `/api` health root route-ও রাখে।

## 9. Vercel Environment Variables বসান

Vercel → Project → Settings → Environment Variables-এ গিয়ে নিচের variables Production environment-এ Add করুন। একই secret Preview-তেও লাগলে Preview নির্বাচন করুন।

| Name | Value |
|---|---|
| `DATABASE_URL` | Neon pooled URL |
| `DATABASE_URL_UNPOOLED` | Neon direct URL (Migration-এর জন্য; runtime-এ লাগে না) |
| `APP_URL` | Vercel production URL, যেমন `https://your-project.vercel.app` |
| `CORS_ALLOWED_ORIGINS` | একই origin, যেমন `https://your-project.vercel.app` |
| `JWT_ACCESS_SECRET` | generated value |
| `SESSION_SIGNING_SECRET` | generated value |
| `ED25519_PRIVATE_KEY` | generated value |
| `ED25519_PUBLIC_KEY` | generated value |
| `REFRESH_TOKEN_SECRET` | generated value (template-এ রাখা) |
| `HMAC_MASTER_SECRET` | generated value (template-এ রাখা) |
| `CRON_SECRET` | generated value (template-এ রাখা) |
| `EMAIL_PROVIDER` | Email configure করার আগে `console`; পরে `resend` |
| `RESEND_API_KEY` | Resend API key; Email না চালালে ফাঁকা |
| `EMAIL_FROM` | Verified sender, যেমন `DRAGO AUTH <noreply@yourdomain.com>` |

`OWNER_USERNAME`, `OWNER_EMAIL`, `OWNER_PASSWORD` ফাঁকা রাখুন যদি ওয়েব Register page দিয়ে প্রথম Owner বানান। `GEMINI_API_KEY` কেবল Gemini feature সত্যিই ব্যবহার করলে দিন।

Environment Variable Save করার পর Deploy/Redeploy করুন। Vercel-এ variable যোগ/পরিবর্তন করলে নতুন deployment লাগবে।

## 10. প্রথম Production Deploy

1. Vercel-এর Deploy চাপুন।
2. Build Logs-এ কোনো error আছে কি না দেখুন।
3. Ready হলে Vercel দেওয়া `https://....vercel.app` URL Open করুন।
4. `https://YOUR-DOMAIN/api/health` Open করুন।
5. Response-এ `db: true` ও `driver: "neon"` না থাকলে Owner Register করবেন না; আগে Environment Variable/Database সমস্যা ঠিক করুন।

## 11. প্রথম Owner Account তৈরি করুন

1. Production domain-এ `/register` খুলুন: `https://YOUR-DOMAIN/register`।
2. Username, নিজের Recovery Email, শক্তিশালী Password এবং Confirm Password দিন।
3. প্রথম User হওয়ায় Backend `OWNER` role দেওয়ার কথা।
4. Registration-এর পরে দেখানো 8টি Recovery Code Copy করে password manager বা নিরাপদ offline জায়গায় রাখুন। এগুলো একবারই দেখানো হয়।
5. `/dashboard` খুলে Owner হিসেবে প্রবেশ হয়েছে কি না যাচাই করুন।
6. Dashboard → System Settings-এ Public Registration বন্ধ করুন এবং Save করুন।
7. Incognito/private browser-এ `/register` খুলে নতুন registration প্রত্যাখ্যাত হচ্ছে কি না যাচাই করুন।

**খুব জরুরি:** First-user registration code-এ user count check করে OWNER role দেওয়া হয়। Production-এ public registration বন্ধ করার আগে Owner তৈরি করুন। প্রথম Owner তৈরি হওয়ার পরপরই registration বন্ধ করুন। একই সময়ে একাধিক ব্যক্তি Register করার সুযোগ দেবেন না।

## 12. Forgot Password Email চালু করুন

1. https://resend.com/ এ account খুলুন।
2. নিজের sending domain add করুন।
3. Resend যে DNS records দেয়, সেগুলো domain DNS provider-এ যোগ করুন।
4. Domain Verified হলে API Key তৈরি করুন।
5. Vercel Environment Variables-এ `EMAIL_PROVIDER=resend`, `RESEND_API_KEY` এবং verified `EMAIL_FROM` বসান।
6. `APP_URL` production domain-এ ঠিক আছে নিশ্চিত করুন।
7. Redeploy করুন।
8. নিজের test account দিয়ে Forgot Password করুন; Inbox এবং Spam দুটোই দেখুন। Reset link open করে password বদলে নতুন password দিয়ে login পরীক্ষা করুন।

Email provider `console` থাকলে reset link কেবল server logs-এ যায়; Production-এ Forgot Password email ব্যবহার করতে `resend` ও verified sender প্রয়োজন।

## 13. Final Production Test

- Homepage ও direct `/login`, `/register`, `/forgot-password` route খুলে দেখুন।
- `/api/health`-এ Neon connected দেখুন।
- Owner login/logout করুন।
- Browser refresh-এর পর session ঠিক থাকে কি না দেখুন।
- Applications, Licenses, Users এবং Settings-এ একটি test record তৈরি করুন।
- Neon Tables-এ record সত্যিই save হয়েছে কি না দেখুন।
- Forgot Password ও Reset Password email পরীক্ষা করুন।
- Recovery code recovery flow পরীক্ষা করুন।
- Public registration বন্ধ হয়েছে কি না পরীক্ষা করুন।
- Vercel → Deployments → Functions/Runtime Logs-এ error আছে কি না দেখুন।

## 14. পরবর্তীতে Code Update করলে

VS Code-এ code change করার পর:

```powershell
bun run build
bun run typecheck
bun run test
git add .
git commit -m "Describe your update"
git push origin main
```

GitHub main branch-এ push হলে Vercel নতুন Production deployment শুরু করবে (যদি Git integration enabled থাকে)। Database schema বদলালে আগে migration generate করে review করুন, তারপর migration apply করুন:

```powershell
bun run db:generate
bun run db:migrate
```

Production database migration চালানোর আগে Neon backup/restore point নিশ্চিত করুন।

## Security Notes

- `.env` বা secret GitHub-এ Push করবেন না।
- Neon password, Resend API key, JWT secret, Ed25519 private key কারও সঙ্গে share করবেন না।
- Production secrets স্থায়ী রাখুন; rotate করার আগে session ও encrypted credentials-এর প্রভাব বুঝুন।
- First Owner তৈরির পর public registration বন্ধ করুন।
- নিয়মিত Neon backup এবং Vercel logs পরীক্ষা করুন।
- Free plan-এর limits, sleep/compute limits এবং usage policies provider-এ দেখে নিন।

## Troubleshooting

**`db: false` / health 500:** `DATABASE_URL`-এ pooled Neon URL আছে কি না, password/host ঠিক কি না এবং Neon project active কি না দেখুন।

**API route 404:** `api/[...path].ts` root-এর `api` folder-এ আছে কি না এবং নতুন deployment হয়েছে কি না দেখুন।

**Page refresh করলে 404:** root `vercel.json`-এর SPA rewrite আছে কি না দেখুন।

**Forgot Password email আসে না:** `EMAIL_PROVIDER=resend`, Resend API key, verified domain, sender address এবং `APP_URL` যাচাই করুন। Spam folder-ও দেখুন।

**Deploy build error:** Vercel Build Logs থেকে সম্পূর্ণ error copy করুন; `bun install`, `bun run build`, `bun run typecheck`, `bun run test` local-এ চালিয়ে error আলাদা করুন।
