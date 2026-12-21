// --- DATA (Startvärden för salongen) ---
let treatments = [
    { id: 1, name: "Klippning", price: 450, duration: 30 },
    { id: 2, name: "Färgning", price: 1200, duration: 90 },
    { id: 3, name: "Slingor", price: 1400, duration: 120 },
    { id: 4, name: "Permanent", price: 1100, duration: 90 },
    { id: 5, name: "Skäggtrimning", price: 250, duration: 15 }
];

let bookings = [];

// --- HJÄLPFUNKTION FÖR MEDDELANDEN ---
function showMessage(elementId, text, type) {
    const el = document.getElementById(elementId);
    el.textContent = text;
    el.className = `msg ${type}`;
}

// ==========================================
// MVP 2: HANTERA BEHANDLINGAR
// ==========================================
function renderTreatments() {
    const list = document.getElementById("treatment-list");
    const select = document.getElementById("booking-treatment");

    list.innerHTML = "";
    select.innerHTML = "";

    if (treatments.length === 0) {
        list.innerHTML = '<p class="empty">Inga behandlingar inlagda.</p>';
        return;
    }

    treatments.forEach(t => {
        // 1. Lägg till i listan under behandlingar
        const div = document.createElement("div");
        div.className = "item";
        div.innerHTML = `
            <div>
                <strong>${t.name}</strong>
                <div class="item-meta">${t.price} kr &bull; ${t.duration} min</div>
            </div>
            <div class="row">
                <button type="button" class="btn-secondary btn-sm" onclick="editTreatment(${t.id})">Ändra</button>
                <button type="button" class="btn-danger btn-sm" onclick="deleteTreatment(${t.id})">Ta bort</button>
            </div>
        `;
        list.appendChild(div);

        // 2. Koppla till dropdown-menyn i bokningsformuläret (MVP 1)
        const option = document.createElement("option");
        option.value = t.id;
        option.textContent = `${t.name} (${t.duration} min - ${t.price} kr)`;
        select.appendChild(option);
    });
}

document.getElementById("treatment-form").addEventListener("submit", function(e) {
    e.preventDefault();

    const idInput = document.getElementById("treatment-id").value;
    const name = document.getElementById("treatment-name").value.trim();
    const price = Number(document.getElementById("treatment-price").value);
    const duration = Number(document.getElementById("treatment-duration").value);

    if (idInput) {
        // Uppdatera befintlig
        const treatment = treatments.find(t => t.id === Number(idInput));
        treatment.name = name;
        treatment.price = price;
        treatment.duration = duration;
        showMessage("treatment-msg", "Behandlingen har uppdaterats!", "success");
    } else {
        // Skapa ny
        treatments.push({ id: Date.now(), name, price, duration });
        showMessage("treatment-msg", "Ny behandling sparad!", "success");
    }

    resetTreatmentForm();
    renderTreatments();
});

function editTreatment(id) {
    const t = treatments.find(t => t.id === id);
    document.getElementById("treatment-id").value = t.id;
    document.getElementById("treatment-name").value = t.name;
    document.getElementById("treatment-price").value = t.price;
    document.getElementById("treatment-duration").value = t.duration;

    document.getElementById("treatment-form-title").textContent = "Redigera behandling";
    document.getElementById("treatment-submit-btn").textContent = "Uppdatera";
    document.getElementById("treatment-cancel-btn").hidden = false;
}

function deleteTreatment(id) {
    treatments = treatments.filter(t => t.id !== id);
    renderTreatments();
}

function resetTreatmentForm() {
    document.getElementById("treatment-form").reset();
    document.getElementById("treatment-id").value = "";
    document.getElementById("treatment-form-title").textContent = "Lägg till behandling";
    document.getElementById("treatment-submit-btn").textContent = "Spara behandling";
    document.getElementById("treatment-cancel-btn").hidden = true;
}

document.getElementById("treatment-cancel-btn").addEventListener("click", resetTreatmentForm);

// ==========================================
// MVP 1: HANTERA BOKNINGAR
// ==========================================
function renderBookings() {
    const list = document.getElementById("booking-list");
    list.innerHTML = "";

    if (bookings.length === 0) {
        list.innerHTML = '<p class="empty">Inga bokningar ännu.</p>';
        return;
    }

    bookings.forEach(b => {
        const startStr = b.start.toLocaleTimeString("sv-SE", { hour: "2-digit", minute: "2-digit" });
        const endStr = b.end.toLocaleTimeString("sv-SE", { hour: "2-digit", minute: "2-digit" });

        const div = document.createElement("div");
        div.className = "item";
        div.innerHTML = `
            <div>
                <strong>${b.customer}</strong> &ndash; ${b.treatmentName}
                <div class="item-meta">Frisör: ${b.hairdresser} &bull; ${b.date} kl. ${startStr}–${endStr}</div>
            </div>
            <span class="item-meta"><strong>Upptagen</strong></span>
        `;
        list.appendChild(div);
    });
}

document.getElementById("booking-form").addEventListener("submit", function(e) {
    e.preventDefault();

    const customer = document.getElementById("booking-customer").value.trim();
    const hairdresser = document.getElementById("booking-hairdresser").value;
    const treatmentId = Number(document.getElementById("booking-treatment").value);
    const date = document.getElementById("booking-date").value;
    const time = document.getElementById("booking-time").value;

    const treatment = treatments.find(t => t.id === treatmentId);
    if (!treatment) {
        showMessage("booking-msg", "Välj en giltig behandling.", "error");
        return;
    }

    const start = new Date(`${date}T${time}`);
    const end = new Date(start.getTime() + treatment.duration * 60000);

    // Kontrollera dubbelbokning hos vald frisör
    const conflict = bookings.some(b =>
        b.hairdresser === hairdresser && start < b.end && end > b.start
    );

    if (conflict) {
        showMessage("booking-msg", `${hairdresser} är redan bokad under denna tid!`, "error");
        return;
    }

    bookings.push({
        id: Date.now(),
        customer,
        hairdresser,
        treatmentName: treatment.name,
        date,
        start,
        end
    });

    showMessage("booking-msg", "Bokningen har sparats!", "success");
    document.getElementById("booking-customer").value = "";
    renderBookings();
});

// Initiera sidan
renderTreatments();
renderBookings();
