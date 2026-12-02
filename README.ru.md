<p align="center">
  <img src="assets/banner.jpg" alt="NexusLink Banner" width="100%" />
</p>

<div align="center">

# NexusLink `v1.0.0`

**Единая платформа нового поколения для быстрой, стабильной и защищённой связи**

[![Release](https://img.shields.io/badge/Release-v1.0.0-10B981?style=flat-square)](https://github.com/sami001230/nexus/releases/tag/v1.0.0)
[![License](https://img.shields.io/badge/License-EULA%20%7C%20All%20Rights%20Reserved-1E293B?style=flat-square)](LICENSE)
[![Platforms](https://img.shields.io/badge/Platforms-Windows%20%7C%20Android%20%7C%20Linux-0EA5E9?style=flat-square)](https://github.com/sami001230/nexus/releases)
[![Changelog](https://img.shields.io/badge/Changelog-v1.0.0-6366F1?style=flat-square)](CHANGELOG.md)

**Языки:** [فارسی (Персидский)](README.md) · [English](README.en.md) · **Русский**

</div>

---

## ✨ О проекте NexusLink

**NexusLink** — это единая экосистема связи, в которой серверное ядро, встроенная веб-панель и клиентские приложения изначально спроектированы для совместной работы в сложных сетевых условиях.

В отличие от разрозненных решений, требующих ручной настройки JSON-конфигов и сторонних панелей, NexusLink предлагает готовый продукт:

- **Стабильная скорость и низкий пинг**: оптимизировано для ровной отдачи и загрузки без резких просадок.
- **Адаптивная маршрутизация**: автоматическая подстройка под сеть без сложной ручной конфигурации.
- **Встроенная веб-панель (по умолчанию)**: управление пользователями, лимитами и подписками прямо из браузера.
- **Официальные приложения**: нативные клиенты для Windows и Android с подключением в один клик.

---

## 📥 Загрузки (`v1.0.0`)

Все официальные сборки доступны на странице **[GitHub Releases](https://github.com/sami001230/nexus/releases/tag/v1.0.0)**:

| Платформа | Пакет | Скачать |
| :--- | :--- | :--- |
| **Windows x64 (GUI)** | Портативное приложение + ядро | [Скачать ZIP](https://github.com/sami001230/nexus/releases/download/v1.0.0/NexusLink-Windows-x64-v1.0.0.zip) |
| **Android** | Подписанный универсальный APK | [Скачать APK](https://github.com/sami001230/nexus/releases/download/v1.0.0/NexusLink-Android-v1.0.0.apk) |
| **Windows CLI** | Автономный консольный клиент | [Скачать EXE](https://github.com/sami001230/nexus/releases/download/v1.0.0/nexuslink-client-windows-amd64.exe) |
| **Linux Server** | Сервер + встроенная веб-панель | [Скачать Linux](https://github.com/sami001230/nexus/releases/download/v1.0.0/nexuslink-server-linux-amd64) |
| **Проверка SHA-256** | Контрольные суммы файлов | [SHA256SUMS](https://github.com/sami001230/nexus/releases/download/v1.0.0/SHA256SUMS.txt) |

> 📋 Подробный список изменений доступен в **[CHANGELOG.md](CHANGELOG.md)** и на странице **[Releases](https://github.com/sami001230/nexus/releases)**.

---

## ⚡ Сравнение NexusLink, Xray и Sing-box

| Возможность | NexusLink | Xray | Sing-box |
| :--- | :---: | :---: | :---: |
| **Встроенная веб-панель** | ✅ Встроена | ❌ Сторонняя | ❌ Сторонняя |
| **Установка в 1 строку + SSL** | ✅ Мастер настройки | ❌ Вручную | ❌ Вручную |
| **CLI управления (`nexus`)** | ✅ Встроена | ❌ Нет | ❌ Нет |
| **Официальные клиенты Win/Android** | ✅ Нативные | ❌ Сторонние | ⚠️ Базовые |
| **Автооптимизация трафика** | ✅ Автоматически | ⚠️ Вручную | ⚠️ Вручную |
| **Простота для пользователя** | ✅ В один клик | ❌ Сложно | ❌ Сложно |

---

## 🚀 Быстрая установка сервера

Выполните от имени `root` на Ubuntu / Debian (`x86_64`):

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh)
```

Мастер установки настроит **порт панели**, **URL-путь (`Path`)**, **логин и пароль**, **домен и SSL-сертификат Let's Encrypt**, запустит `nexuslink.service`, проверит состояние и установит команду `nexus` (`nexus status`, `nexus restart`, `nexus logs`, `nexus panel`, `nexus ssl`, `nexus update`).

---

## 📄 Лицензия

**Copyright (c) 2026 NexusLink. Все права защищены.**  
Использование скомпилированных сборок регулируется официальным **[лицензионным соглашением (EULA)](LICENSE)**.
