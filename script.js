const fileInput = document.getElementById('csvFileInput');
const printBtn = document.getElementById('printBtn');
const sampleBtn = document.getElementById('sampleBtn');
const codeColSelect = document.getElementById('codeColSelect');
const nameColSelect = document.getElementById('nameColSelect');
const showBordersCheckbox = document.getElementById('showBorders');
const labelsContainer = document.getElementById('labelsContainer');
const statusText = document.getElementById('status');

let parsedRows = [];
let headers = [];

fileInput.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        loadCSVText(e.target.result);
    };
    reader.readAsText(file, 'UTF-8');
});

sampleBtn.addEventListener('click', () => {
    const sampleCSV = [
        'Employee Code,Employee Name',
        '4852,ALI MOHAMMAD',
        '4851,JAWAHAR ALI',
        '4850,MOHAMMED ELIAS',
        '4849,SHEIKH SHAJAHAN',
        '4848,SATWINDER SINGH',
        '4847,KOMALPREET SINGH',
        '4832,ABHIJITH PARIYAPURATH',
        '4926,THILANKARATHNA MUDIYANSELAGE'
    ].join('\n');
    loadCSVText(sampleCSV);
});

codeColSelect.addEventListener('change', renderFromSelection);
nameColSelect.addEventListener('change', renderFromSelection);

showBordersCheckbox.addEventListener('change', () => {
    labelsContainer.classList.toggle('no-borders', !showBordersCheckbox.checked);
});

printBtn.addEventListener('click', () => {
    window.print();
});

function loadCSVText(rawText) {
    const text = rawText.replace(/^\uFEFF/, ''); // Strip UTF-8 BOM
    const table = parseCSVTable(text).filter(row => row.some(cell => cell.trim() !== ''));

    if (table.length === 0) {
        parsedRows = [];
        headers = [];
        labelsContainer.innerHTML = '';
        statusText.textContent = 'CSV file is empty.';
        printBtn.disabled = true;
        return;
    }

    const firstRow = table[0].map(c => c.trim());
    const hasHeader = firstRow.some(cell =>
        /^(code|emp.?code|employee.?code|id|emp.?no|name|employee.?name|full.?name)$/i.test(cell)
    );

    const colCount = Math.max(...table.map(r => r.length));
    headers = Array.from({ length: colCount }, (_, idx) =>
        hasHeader && firstRow[idx] ? firstRow[idx] : `Column ${idx + 1}`
    );

    parsedRows = hasHeader ? table.slice(1) : table;

    populateColumnSelectors(headers);
    renderFromSelection();
}

function populateColumnSelectors(cols) {
    codeColSelect.innerHTML = '';
    nameColSelect.innerHTML = '';

    cols.forEach((col, idx) => {
        const optCode = document.createElement('option');
        optCode.value = idx;
        optCode.textContent = col;
        codeColSelect.appendChild(optCode);

        const optName = document.createElement('option');
        optName.value = idx;
        optName.textContent = col;
        nameColSelect.appendChild(optName);
    });

    const codeIdx = cols.findIndex(c => /code|id|no/i.test(c));
    const nameIdx = cols.findIndex(c => /name/i.test(c));

    codeColSelect.value = codeIdx >= 0 ? String(codeIdx) : '0';
    nameColSelect.value = nameIdx >= 0 ? String(nameIdx) : String(Math.min(1, cols.length - 1));

    codeColSelect.disabled = false;
    nameColSelect.disabled = false;
}

function renderFromSelection() {
    const codeIdx = Number(codeColSelect.value) || 0;
    const nameIdx = Number(nameColSelect.value) || 1;

    const employees = parsedRows
        .map(row => ({
            code: (row[codeIdx] || '').trim(),
            name: (row[nameIdx] || '').replace(/\s+/g, ' ').trim()
        }))
        .filter(emp => emp.code || emp.name);

    renderLabels(employees);
}

// RFC-4180 compliant CSV parser (handles quotes, escaped quotes, newlines in quotes)
function parseCSVTable(text) {
    const rows = [];
    let row = [];
    let cell = '';
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        const next = text[i + 1];

        if (inQuotes) {
            if (char === '"' && next === '"') {
                cell += '"';
                i++;
            } else if (char === '"') {
                inQuotes = false;
            } else {
                cell += char;
            }
        } else {
            if (char === '"') {
                inQuotes = true;
            } else if (char === ',') {
                row.push(cell);
                cell = '';
            } else if (char === '\r' && next === '\n') {
                row.push(cell);
                rows.push(row);
                row = [];
                cell = '';
                i++;
            } else if (char === '\n' || char === '\r') {
                row.push(cell);
                rows.push(row);
                row = [];
                cell = '';
            } else {
                cell += char;
            }
        }
    }

    if (cell.length > 0 || row.length > 0) {
        row.push(cell);
        rows.push(row);
    }

    return rows;
}

function renderLabels(employees) {
    labelsContainer.innerHTML = '';

    if (employees.length === 0) {
        statusText.textContent = 'No valid employee rows found.';
        printBtn.disabled = true;
        return;
    }

    const fragment = document.createDocumentFragment();

    employees.forEach(emp => {
        const labelDiv = document.createElement('div');
        labelDiv.className = 'label';

        const codeDiv = document.createElement('div');
        codeDiv.className = 'emp-code';
        codeDiv.textContent = emp.code;

        const nameDiv = document.createElement('div');
        nameDiv.className = 'emp-name';
        if (emp.name.length > 26) {
            nameDiv.classList.add('long-name');
        }
        nameDiv.textContent = emp.name;
        nameDiv.title = `${emp.code} - ${emp.name}`;

        labelDiv.appendChild(codeDiv);
        labelDiv.appendChild(nameDiv);
        fragment.appendChild(labelDiv);
    });

    labelsContainer.appendChild(fragment);
    statusText.textContent = `Rendered ${employees.length} labels (5.2 cm × 1.1 cm).`;
    printBtn.disabled = false;
}
