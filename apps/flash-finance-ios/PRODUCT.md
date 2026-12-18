# فلاش المالية (Flash Finance)

## Platform
ios (SwiftUI shell: sign-in, sign-up, PIN, settings sheet; the dashboard is a bundled WKWebView page, Arabic RTL)

## Users and job
Owners of small Saudi digital Salla stores (followers, subscriptions, cards) — the founder of Flash Store and friends/relatives he hands the app to. They open it on their phone several times a day, often one-handed and in short glances, to answer: how much did I really make today/this month after supplier cost, ad spend and fees, and is the TikTok ad paying back.

## What it does
- Accounts on the Flash platform (name, email, password); each account sees only its own store.
- Orders arrive automatically from a Salla webhook link the user pastes into Salla once.
- Optional direct keys: Salla, TikTok Ads, suppliers connector.
- Sections (keep all): الرئيسية، الملخص، الإيرادات، المصاريف والاشتراكات، المنتجات والأسعار، المزودين والخدمات، الإعلانات، الطلبات، الأرباح والخسائر، التحليلات والعملاء، الأهداف، الإعدادات. Period filters: اليوم، ٧ أيام، هذا الشهر، الشهر الماضي، ٣٠ يوم، مخصص.

## Constraints
- Arabic first, RTL, Saudi colloquial copy. Numbers in SAR (ر.س). Western digits for amounts; keypads in standard phone order 1-2-3.
- Salla is the source of truth for sales; TikTok over-reports purchases.
- No invented figures, no fake urgency.
- Store logo (docs/live/logo-icon.png) is the app icon and brand mark.

## Voice
Short, direct, friendly Saudi dialect. Errors say what happened and what to tap next.
