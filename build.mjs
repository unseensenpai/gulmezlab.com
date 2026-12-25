// Writes README.md and README.<lang>.md from the texts of the site itself.
//   node build.mjs      needs the private gulmezlab checkout next to this folder
import { writeFileSync, existsSync } from 'node:fs'
import { APPS, urlOf, hostOf } from '../gulmezlab/apps.mjs'
import * as I from '../gulmezlab/i18n.mjs'
const DICT = I.DICT ?? I.default
const FILES = { en: 'README.md', tr: 'README.tr.md', es: 'README.es.md', pt: 'README.pt-BR.md', de: 'README.de.md', ru: 'README.ru.md' }
const NAMES = { en: 'English', tr: 'Türkçe', es: 'Español', pt: 'Português (BR)', de: 'Deutsch', ru: 'Русский' }
const COLOR = { finans: '1F6F4A', ilan: 'B4441B', bench: '4B3FC4', tools: '0F6E8C', sudoku: '8A5A12', kpss: '1E4FB8', belge: '8E2F62', quiz: '515D17', retro: 'C23B22', tunnel: '0A5F57' }
const T = {
  en: { langs: 'Languages', apps: 'The apps', about: 'Good to know', open: 'Open', points: ['**Free and ad-free.** No paywalls, no banners.', '**Most apps work without an account.** One optional account signs you in to all of them.', '**Your files stay with you.** Tools and Belge process files in your browser; only the video downloader runs on the server.', '**Two addresses, one app.** Except for Retro Arcade, every app also runs at `*.unseensenpai.com`.'], status: 'Live service status', issue: 'Found a bug or have an idea? Open an [issue](../../issues).', code: 'This repository introduces the sites; their source code is not here.', by: 'Built by' },
  tr: { langs: 'Diller', apps: 'Uygulamalar', about: 'Bilmende fayda var', open: 'Aç', points: ['**Ücretsiz ve reklamsız.** Ödeme duvarı yok, banner yok.', '**Çoğu uygulama hesap açmadan çalışır.** İsteğe bağlı tek hesapla hepsine girersin.', '**Dosyaların sende kalır.** Tools ve Belge dosyaları tarayıcında işler; yalnızca video indirici sunucuda çalışır.', '**İki adres, tek uygulama.** Retro Arcade dışındaki her uygulama `*.unseensenpai.com` adresinde de açılır.'], status: 'Canlı servis durumu', issue: 'Hata bulduysan ya da önerin varsa [issue](../../issues) açabilirsin.', code: 'Bu repo siteleri tanıtır; kaynak kodları burada değil.', by: 'Geliştiren:' },
  es: { langs: 'Idiomas', apps: 'Las aplicaciones', about: 'Conviene saber', open: 'Abrir', points: ['**Gratis y sin anuncios.** Sin muros de pago ni banners.', '**La mayoría funciona sin cuenta.** Una sola cuenta opcional sirve para todas.', '**Tus archivos se quedan contigo.** Tools y Belge los procesan en tu navegador; solo el descargador de vídeo funciona en el servidor.', '**Dos direcciones, una aplicación.** Salvo Retro Arcade, todas funcionan también en `*.unseensenpai.com`.'], status: 'Estado de los servicios en directo', issue: '¿Has encontrado un error o tienes una idea? Abre un [issue](../../issues).', code: 'Este repositorio presenta los sitios; su código fuente no está aquí.', by: 'Creado por' },
  pt: { langs: 'Idiomas', apps: 'Os aplicativos', about: 'Bom saber', open: 'Abrir', points: ['**Grátis e sem anúncios.** Sem paywall, sem banners.', '**A maioria funciona sem conta.** Uma única conta opcional vale para todos.', '**Seus arquivos ficam com você.** Tools e Belge processam os arquivos no navegador; só o baixador de vídeo roda no servidor.', '**Dois endereços, um app.** Exceto o Retro Arcade, todos também funcionam em `*.unseensenpai.com`.'], status: 'Status dos serviços ao vivo', issue: 'Encontrou um erro ou tem uma ideia? Abra uma [issue](../../issues).', code: 'Este repositório apresenta os sites; o código-fonte não está aqui.', by: 'Criado por' },
  de: { langs: 'Sprachen', apps: 'Die Apps', about: 'Gut zu wissen', open: 'Öffnen', points: ['**Kostenlos und werbefrei.** Keine Bezahlschranken, keine Banner.', '**Die meisten Apps laufen ohne Konto.** Ein optionales Konto gilt für alle.', '**Deine Dateien bleiben bei dir.** Tools und Belge verarbeiten sie im Browser; nur der Video-Downloader läuft auf dem Server.', '**Zwei Adressen, eine App.** Außer Retro Arcade läuft jede App auch unter `*.unseensenpai.com`.'], status: 'Aktueller Dienststatus', issue: 'Fehler gefunden oder eine Idee? Öffne ein [Issue](../../issues).', code: 'Dieses Repository stellt die Seiten vor; ihr Quellcode liegt nicht hier.', by: 'Entwickelt von' },
  ru: { langs: 'Языки', apps: 'Приложения', about: 'Полезно знать', open: 'Открыть', points: ['**Бесплатно и без рекламы.** Никаких платных ограничений и баннеров.', '**Большинство приложений работает без аккаунта.** Один необязательный аккаунт подходит ко всем.', '**Файлы остаются у вас.** Tools и Belge обрабатывают их в браузере; на сервере работает только загрузчик видео.', '**Два адреса, одно приложение.** Все, кроме Retro Arcade, открываются и на `*.unseensenpai.com`.'], status: 'Состояние сервисов', issue: 'Нашли ошибку или есть идея? Откройте [issue](../../issues).', code: 'Этот репозиторий знакомит с сайтами; исходного кода здесь нет.', by: 'Автор:' },
}
const shot = (id, l, v) => { const f = `screenshots/${id}-${l === 'tr' || !existsSync(`screenshots/${id}-en-${v}.png`) ? 'tr' : 'en'}-${v}.png`; if (!existsSync(f)) throw new Error(f); return f }
for (const [l, file] of Object.entries(FILES)) {
  const d = DICT[l], t = T[l]
  const badge = (a) => `[![${a.name}](https://img.shields.io/badge/${encodeURIComponent(a.name)}-${COLOR[a.id]}?style=for-the-badge)](${urlOf(a.id, l)})`
  const app = (a) => `### ${a.name} · [${hostOf(a.id)}](${urlOf(a.id, l)})

${d[a.desc]}

${t.langs}: ${a.langs.map((x) => x.toUpperCase()).join(' · ')}

<img src="${shot(a.id, l, 'desktop')}" alt="${a.name}" height="330" />&nbsp;&nbsp;<img src="${shot(a.id, l, 'mobile')}" alt="${a.name} (mobile)" height="330" />
`
  writeFileSync(file, `<div align="center">

<a href="https://gulmezlab.com/${l === 'tr' ? '' : `${l}/`}"><picture><source media="(prefers-color-scheme: dark)" srcset="logo-dark.svg"><img src="logo-light.svg" alt="gülmez lab" width="420" /></picture></a>

**${d.heroTitle}**

${d.heroLead}

**[gulmezlab.com](https://gulmezlab.com/${l === 'tr' ? '' : `${l}/`})**

${APPS.map(badge).join('\n')}

${Object.keys(FILES).map((x) => (x === l ? `**${NAMES[x]}**` : `[${NAMES[x]}](${FILES[x]})`)).join(' · ')}

<img src="${shot('hub', l, 'desktop')}" alt="gulmezlab.com" width="820" />

</div>

## ${t.about}

${t.points.map((p) => `- ${p}`).join('\n')}

## ${t.apps}

${APPS.map(app).join('\n')}
---

[${t.status}](${urlOf('status', l)}) · ${t.issue}

${t.code}

${t.by} [Said Gülmez](https://github.com/unseensenpai) · [gulmezlab.com](https://gulmezlab.com/${l === 'tr' ? '' : `${l}/`})
`)
}
