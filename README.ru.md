<div align="center">

# NexusLink `v1.0.0`

**Многопротокольная платформа защиты от DPI, DNS-туннель Zeron и P2P Mesh**

[![Release](https://img.shields.io/badge/Release-v1.0.0-10B981?style=for-the-badge&logo=github)](https://github.com/sami001230/nexus/releases/tag/v1.0.0)
[![License](https://img.shields.io/badge/License-Closed--Source%20Proprietary-EF4444?style=for-the-badge)](LICENSE)
[![Platforms](https://img.shields.io/badge/Platforms-Windows%20%7C%20Android%20%7C%20Linux-3B82F6?style=for-the-badge)](https://github.com/sami001230/nexus/releases)
[![Changelog](https://img.shields.io/badge/Changelog-v1.0.0-6366F1?style=for-the-badge)](CHANGELOG.md)

**Языки:** [English](README.md) | [فارسی (Персидский)](README.fa.md) | **Русский**

</div>

---

## Загрузки (`v1.0.0`)

> Все скомпилированные файлы размещены в разделе **[GitHub Releases](https://github.com/sami001230/nexus/releases/tag/v1.0.0)**. Репозиторий распространяется в формате **Closed-Source** (без исходного кода).

| Платформа | Пакет | Скачать |
| :--- | :--- | :--- |
| **Windows x64 (GUI + Core)** | Портативное приложение + `nexuslink-client.exe` | [![Download Windows](https://img.shields.io/badge/Download-Windows_x64_.zip-0078D6?style=flat-square&logo=windows)](https://github.com/sami001230/nexus/releases/download/v1.0.0/NexusLink-Windows-x64-v1.0.0.zip) |
| **Android (Signed Release)** | Универсальный APK (`arm64-v8a`, `armeabi-v7a`, `x86_64`) | [![Download Android](https://img.shields.io/badge/Download-Android_.apk-3DDC84?style=flat-square&logo=android&logoColor=white)](https://github.com/sami001230/nexus/releases/download/v1.0.0/NexusLink-Android-v1.0.0.apk) |
| **Windows CLI** | Автономный консольный клиент (`amd64`) | [![Download Windows CLI](https://img.shields.io/badge/Download-CLI_.exe-4B5563?style=flat-square)](https://github.com/sami001230/nexus/releases/download/v1.0.0/nexuslink-client-windows-amd64.exe) |
| **Linux Server** | Сервер + встроенная веб-панель (`amd64`) | [![Download Linux Server](https://img.shields.io/badge/Download-Linux_Server-F59E0B?style=flat-square&logo=linux&logoColor=white)](https://github.com/sami001230/nexus/releases/download/v1.0.0/nexuslink-server-linux-amd64) |
| **Контрольные суммы** | Хэши SHA-256 для проверки целостности | [![SHA256](https://img.shields.io/badge/Verify-SHA256SUMS.txt-111827?style=flat-square)](https://github.com/sami001230/nexus/releases/download/v1.0.0/SHA256SUMS.txt) |

Полный список изменений доступен в **[CHANGELOG.md](CHANGELOG.md)** и в разделе **[GitHub Releases](https://github.com/sami001230/nexus/releases)**.

---

## Быстрая установка сервера (одной командой)

Выполните от имени `root` на сервере Ubuntu / Debian (`x86_64` / `amd64`):

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh)
```

### Возможности мастера установки (`install.sh`)
1. **Загрузка и проверка SHA-256**: Автоматически скачивает `nexuslink-server-linux-amd64` из GitHub Releases и проверяет контрольную сумму.
2. **Мастер настройки веб-панели (интерфейс управления по умолчанию)**:
   - Настройка **порта панели** (по умолчанию `8443`)
   - Настройка **URL-пути (`Path`)** (например `/` или `/panel/`)
   - Логин и пароль администратора (при пустом вводе генерируется надёжный пароль)
   - **Домен и реальный SSL-сертификат (Let's Encrypt)**: Проверка DNS-записи `A` и автоматический выпуск действующего TLS-сертификата через `certbot`.
3. **Служба `systemd` и проверка состояния**: Запуск `nexuslink.service`, проверка открытых сокетов, срока действия SSL и доступности веб-панели.
4. **Установка глобальной команды `nexus`**: Полное управление ядром из любого места в терминале.

---

## Управление сервером командой `nexus`

Введите `nexus` в терминале для вызова интерактивного меню управления:

```bash
nexus
```

Либо используйте прямые подкоманды:

| Команда | Назначение |
| :--- | :--- |
| `nexus status` | Статус службы, URL веб-панели, срок действия SSL и порты |
| `nexus restart` | Перезапуск ядра NexusLink |
| `nexus logs` | Просмотр логов в реальном времени (`journalctl`) |
| `nexus panel` | Изменение порта, пути (`Path`) или пароля веб-панели |
| `nexus ssl` | Выпуск или продление SSL-сертификата Let's Encrypt |
| `nexus update` | Обновление бинарного файла сервера до последнего релиза |

> **Основной режим работы:** Управление пользователями, протоколами и ссылками подписки по умолчанию осуществляется через **веб-панель** (`https://your-domain:port/path/`).

---

## Установка клиента (Windows и Android)

- **Windows**: Распакуйте `NexusLink-Windows-x64-v1.0.0.zip` и запустите `nexuslink.exe` (для режима TUN рекомендуется запуск от имени администратора).
- **Android**: Установите подписанный файл `NexusLink-Android-v1.0.0.apk`, импортируйте ссылку подписки или профиля и нажмите кнопку подключения.

---

## Лицензия и авторские права

**Copyright (c) 2026 NexusLink. Все права защищены.**  
Программное обеспечение распространяется исключительно в виде **закрытых (Closed-Source) скомпилированных бинарных файлов**. Декомпиляция, реверс-инжиниринг, модификация или несанкционированное распространение запрещены. Подробности указаны в файле **[LICENSE](LICENSE)**.
