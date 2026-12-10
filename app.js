
const sampleEnv = `# Основные настройки сервера
NODE_ENV=production
PORT=3000
appName=MyService
BACKUP_PORT=70000

# Сеть и контакты
API_URL=https://api.myapp.ru
WRONG_URL=ftp://files.local
ADMIN_EMAIL=dev@company.ru
SUPPORT_EMAIL=broken-mail@site

# Секреты и ключи
JWT_SECRET=Str0ng!Pass99
DB_PASSWORD=qwerty
STRIPE_API_KEY="Sk_Live_987654321"
NODE_ENV=staging
BROKEN LINE WITHOUT EQUALS`;


const envInput = document.getElementById("envInput");
const sampleBtn = document.getElementById("sampleBtn");
const checkBtn = document.getElementById("checkBtn");
const generateBtn = document.getElementById("generateBtn");

const filterSelect = document.getElementById("filterSelect");
const resultsBody = document.getElementById("resultsBody");

const totalCount = document.getElementById("totalCount");
const validCount = document.getElementById("validCount");
const errorCount = document.getElementById("errorCount");
const syntaxCount = document.getElementById("syntaxCount");

const exampleOutput = document.getElementById("exampleOutput");
const copyBtn = document.getElementById("copyBtn");
const downloadBtn = document.getElementById("downloadBtn");

const appStatus = document.getElementById("appStatus");
const copyStatus = document.getElementById("copyStatus");

const keyValueRegex = /^\s*(?<key>[^=\s]+)\s*=(?<value>.*)$/;

const keyRegex = /^[A-Z][A-Z0-9_]*$/;

const portRegex = /^\d+$/;

const urlRegex = /^https?:\/\/(?:(?:localhost)(?::\d{1,5})?(?:\/[^\s]*)?|(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}(?::\d{1,5})?(?:\/[^\s]*)?)$/i;

const emailRegex = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z]{2,})+$/;

const secretRegex = /^(?=.{10,}$)(?=.*[a-z])(?=.*[A-Z])(?=.*\d)\S+$/;


let validationResults = [];
let generatedExample = "";


function validateConfig(text) {
    const lines = text.split(/\r?\n/);
    const results = [];
    const seenKeys = new Set();

    lines.forEach((line, index) => {
        const lineNumber = index + 1;
        const trimmedLine = line.trim();

        
        if (trimmedLine === "") {
            return;
        }

        
        if (/^\s*#/.test(line)) {
            return;
        }

        
        const match = line.match(keyValueRegex);

        
        if (!match || !match.groups) {
            results.push({
                line: lineNumber,
                key: "—",
                value: trimmedLine,
                errors: [
                    "Синтаксическая ошибка: отсутствует знак ="
                ],
                syntaxError: true
            });

            return;
        }

        const key = match.groups.key.trim();

        let value = match.groups.value.trim();

        
        value = value.replace(/^["']|["']$/g, "").trim();

        const errors = [];

        
        if (seenKeys.has(key)) {
            errors.push("Дубликат ключа");
        } else {
            seenKeys.add(key);
        }

        
        if (!keyRegex.test(key)) {
            errors.push(
                "Неверный формат ключа: используйте UPPER_SNAKE_CASE"
            );
        }

        
        if (value === "") {
            errors.push("Значение не должно быть пустым");
        }

        
        if (/PORT$/.test(key)) {
            if (
                !portRegex.test(value) ||
                Number(value) < 1 ||
                Number(value) > 65535
            ) {
                errors.push(
                    "Порт должен быть числом от 1 до 65535"
                );
            }
        }

       
        if (/URL$/.test(key)) {
            if (!urlRegex.test(value)) {
                errors.push("Некорректный URL");
            }
        }

       
        if (/EMAIL/.test(key)) {
            if (!emailRegex.test(value)) {
                errors.push("Некорректный адрес электронной почты");
            }
        }

       
        if (/(SECRET|PASSWORD|TOKEN|KEY)$/.test(key)) {
            if (!secretRegex.test(value)) {
                errors.push(
                    "Слабый секрет: минимум 10 символов, строчная и заглавная буквы, цифра, без пробелов"
                );
            }
        }

        results.push({
            line: lineNumber,
            key: key,
            value: value || "(пусто)",
            errors: errors,
            syntaxError: false
        });
    });

    return results;
}


function renderStats(results) {
    const total = results.length;

    const errors = results.filter(
        item => item.errors.length > 0
    );

    const syntaxErrors = results.filter(
        item => item.syntaxError
    );

    totalCount.textContent = total;
    validCount.textContent = total - errors.length;
    errorCount.textContent = errors.length;
    syntaxCount.textContent = syntaxErrors.length;
}


function renderResults() {
    resultsBody.replaceChildren();

    const onlyErrors = filterSelect.value === "errors";

    const visibleResults = validationResults.filter(item => {
        return !onlyErrors || item.errors.length > 0;
    });

    if (visibleResults.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 4;
        cell.className = "empty";
        cell.textContent = "Нет строк для отображения";

        row.append(cell);
        resultsBody.append(row);

        return;
    }

    visibleResults.forEach(item => {
        const row = document.createElement("tr");

        const values = [
            item.line,
            item.key,
            item.value,
            item.errors.length > 0
                ? item.errors.join("; ")
                : "Валидно"
        ];

        values.forEach((value, index) => {
            const cell = document.createElement("td");

            
            cell.textContent = value;

            if (index === 3) {
                cell.className = item.errors.length > 0
                    ? "status-error"
                    : "status-ok";
            }

            row.append(cell);
        });

        resultsBody.append(row);
    });
}

checkBtn.addEventListener("click", () => {
    validationResults = validateConfig(envInput.value);

    renderStats(validationResults);
    renderResults();

    const errors = validationResults.filter(
        item => item.errors.length > 0
    ).length;

    appStatus.textContent =
        `Проверка завершена. Найдено ошибок: ${errors}.`;
});

sampleBtn.addEventListener("click", () => {
    envInput.value = sampleEnv;

    appStatus.textContent = "Тестовый .env успешно вставлен.";
    copyStatus.textContent = "";
});

filterSelect.addEventListener("change", () => {
    renderResults();
});

function createExample(text) {
    return text
        .replace(
            /^(\s*[A-Za-z0-9_]*(?:SECRET|PASSWORD|TOKEN|KEY)\s*=).*$/gm,
            "$1CHANGE_ME"
        )

        .replace(
            /^(\s*[A-Za-z0-9_]*EMAIL[A-Za-z0-9_]*\s*=).*$/gm,
            "$1admin@example.com"
        );
}

generateBtn.addEventListener("click", () => {
    generatedExample = createExample(envInput.value);

    exampleOutput.textContent = generatedExample;

    copyBtn.disabled = false;
    downloadBtn.disabled = false;

    copyStatus.textContent =
        ".env.example успешно сформирован.";
});

copyBtn.addEventListener("click", async () => {
    if (!generatedExample) {
        return;
    }

    try {
        await navigator.clipboard.writeText(generatedExample);

        copyStatus.textContent =
            "Содержимое успешно скопировано!";
    } catch (error) {
        copyStatus.textContent =
            "Не удалось скопировать. Откройте страницу через HTTPS или localhost.";
    }
});

downloadBtn.addEventListener("click", () => {
    if (!generatedExample) {
        return;
    }

    const blob = new Blob(
        [generatedExample],
        { type: "text/plain;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = ".env.example";

    document.body.append(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

    copyStatus.textContent =
        "Файл .env.example подготовлен к скачиванию.";
});
