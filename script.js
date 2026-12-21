let bookings = [];

// Behandlingarnas längd i minuter
const durations = {
    "Klippning": 30,
    "Färgning": 60,
    "Permanent": 90,
    "Skäggtrimning": 15
};

document.getElementById("bookingForm").addEventListener("submit", function(event) {

    event.preventDefault();

    let customer = document.getElementById("customer").value;
    let hairdresser = document.getElementById("hairdresser").value;
    let treatment = document.getElementById("treatment").value;
    let date = document.getElementById("date").value;
    let time = document.getElementById("time").value;
    let message = document.getElementById("message");

    let start = new Date(date + "T" + time);
    let end = new Date(start.getTime() + durations[treatment] * 60000);

    // Kontrollera dubbelbokning
    for (let booking of bookings) {

        if (booking.hairdresser === hairdresser &&
            start < booking.end &&
            end > booking.start) {

            message.textContent = "Frisören är redan bokad under denna tid!";
            message.className = "error";

            return;
        }
    }

    // Spara bokningen
    bookings.push({
        customer: customer,
        hairdresser: hairdresser,
        treatment: treatment,
        start: start,
        end: end
    });

    // Visa bokningen i bokningslistan
    let li = document.createElement("li");

    let endTime = end.toLocaleTimeString("sv-SE", {
        hour: "2-digit",
        minute: "2-digit"
    });

    li.textContent = customer + " | " +
                     hairdresser + " | " +
                     treatment + " | " +
                     date + " | " +
                     time + "-" + endTime + " | Upptagen";

    document.getElementById("bookingList").appendChild(li);

    message.textContent = "Bokningen har sparats!";
    message.className = "success";
});