const fileInput = document.getElementById('csvFileInput');
const printBtn = document.getElementById('printBtn');
const sampleBtn = document.getElementById('sampleBtn');
const labelsContainer = document.getElementById('labelsContainer');
const statusText = document.getElementById('status');

fileInput.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        const text = e.target.result;
        const rows = parseCSV(text);
        renderLabels(rows);
    };
    reader.readAsText(file);
});

printBtn.addEventListener('click', () => {
    window.print();
});

// Sample data matching Doc1.pdf so you can test immediately
sampleBtn.addEventListener('click', () => {
    const sampleCSV = `Code,Name
4852,ALI MOHAMMAD
4851,JAWAHAR ALI
4850,MOHAMMED ELIAS
4849,SHEIKH SHAJAHAN
4848,SATWINDER SINGH
4847,KOMALPREET SINGH
4846,AJAY KUMAR
4845,PANKAJ ROUSHAN
4844,ATHIF ABDUL`;
    const rows = parseCSV(sampleCSV);
    renderLabels(rows);
});

function parseCSV(text) {
    const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
    const employees = [];

    for (let i = 0; i < lines.length; i++) {
        // Basic CSV split handling quoted commas
        const cols = lines[i].match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || lines[i].split(',');
        const cleanCols = cols.map(c => c.replace(/^"|"$/g, '').trim());

        const code = cleanCols[0] || '';
        const name = cleanCols[1] || '';

        // Skip header row if it looks like column titles
        if (i === 0 && (code.toLowerCase().includes('code') || code.toLowerCase().includes('emp') || code.toLowerCase().includes('id'))) {
            continue;
        }

        if (code || name) {
            employees.push({ code, name });
        }
    }
    return employees;
}

function renderLabels(employees) {
    labelsContainer.innerHTML = '';

    if (employees.length === 0) {
        statusText.textContent = 'No valid employee rows found in the CSV.';
        printBtn.disabled = true;
        return;
    }

    employees.forEach(emp => {
        const labelDiv = document.createElement('div');
        labelDiv.className = 'label';

        const codeDiv = document.createElement('div');
        codeDiv.className = 'emp-code';
        codeDiv.textContent = emp.code;

        const nameDiv = document.createElement('div');
        nameDiv.className = 'emp-name';
        nameDiv.textContent = emp.name;

        labelDiv.appendChild(codeDiv);
        labelDiv.appendChild(nameDiv);
        labelsContainer.appendChild(labelDiv);
    });

    statusText.textContent = `Loaded ${employees.length} labels (5.2 cm × 1.1 cm each).`;
    printBtn.disabled = false;
}
