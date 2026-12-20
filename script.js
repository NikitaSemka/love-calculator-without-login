
const form = document.getElementById('loveForm');
const namesInput = document.getElementById('names');
const resultBox = document.getElementById('result');
const percentageElement = document.getElementById('percentage');
const messageElement = document.getElementById('message');
const errorElement = document.getElementById('error');
const historyList = document.getElementById('historyList');
const emptyHistory = document.getElementById('emptyHistory');
const clearHistoryButton = document.getElementById('clearHistory');

const HISTORY_KEY = 'loveCalculatorHistory';
const MAX_HISTORY = 10;

if (!form || !namesInput || !resultBox || !percentageElement ||
    !messageElement || !errorElement || !historyList ||
    !emptyHistory || !clearHistoryButton) {
    throw new Error('Проверь ID элементов в index.html');
}

function normalizeNames(rawNames) {
    return rawNames
        .trim()
        .split(/\s+/)
        .map(name => name.toLocaleLowerCase('ru-RU'))
        .sort((a, b) => a.localeCompare(b, 'ru'))
        .join('|');
}

function calculatePercentage(normalizedNames) {
    const specialResults = {
        'милана|никита': 'Не скажу',
        'милана|захар': '-42%',
        'арсений|захар|никита': '121%',
        'никита|захар': '99%',
        'арсений|захар': '98%',
        'никита|терен': '100%',
        'инна|никита': '100%',
        'инна|никита|терен': 'Зашкаливающий уровень',
        'эллина|максим': '100%',
        'эллина|никита': 'не скажу',
      
    };

    if (Object.prototype.hasOwnProperty.call(specialResults, normalizedNames)) {
        return specialResults[normalizedNames];
    }

    const bytes = new TextEncoder().encode(normalizedNames);
    let hash = 2166136261;

    for (const byte of bytes) {
        hash ^= byte;
        hash = Math.imul(hash, 16777619);
    }

    return `${(hash >>> 0) % 101}%`;
}

function getHistory() {
    try {
        const saved = localStorage.getItem(HISTORY_KEY);
        const parsed = saved ? JSON.parse(saved) : [];

        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function saveHistory(history) {
    try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch (error) {
        console.warn('Ошибка сохранения истории:', error);
    }
}

function renderHistory() {
    const history = getHistory();

    historyList.replaceChildren();
    emptyHistory.hidden = history.length > 0;

    history.forEach(item => {
        const row = document.createElement('li');
        row.className = 'history-item';

        const names = document.createElement('span');
        names.className = 'history-names';
        names.textContent = item.names;

        const value = document.createElement('span');
        value.className = 'history-value';
        value.textContent = item.result;

        row.append(names, value);
        historyList.append(row);
    });
}

form.addEventListener('submit', event => {
    event.preventDefault();

    errorElement.textContent = '';

    const names = namesInput.value
        .trim()
        .split(/\s+/)
        .filter(Boolean);

    if (names.length !== 2 && names.length !== 3) {
        errorElement.textContent = 'Введите ровно два или три имени.';
        resultBox.hidden = true;
        return;
    }

    if (names.some(name => !/^[\p{L}-]+$/u.test(name))) {
        errorElement.textContent = 'Используйте только буквы и дефис.';
        resultBox.hidden = true;
        return;
    }

    const normalized = normalizeNames(names.join(' '));
    const result = calculatePercentage(normalized);

    percentageElement.textContent = result;

    messageElement.textContent =
        result === 'Хуй знает' || result === 'не скажу'
            ? 'Кажется, формула не хочет отвечать 😉'
            : 'Вот что получилось по нашей формуле!';

    resultBox.hidden = false;

    const history = getHistory();

    history.unshift({
        names: names.join(' + '),
        result: result
    });

    saveHistory(history.slice(0, MAX_HISTORY));

    renderHistory();
});

clearHistoryButton.addEventListener('click', () => {
    saveHistory([]);
    renderHistory();
});

renderHistory();
